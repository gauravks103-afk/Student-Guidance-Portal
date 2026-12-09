package com.studentportal.service;

import com.studentportal.dto.StudentResponse;
import com.studentportal.dto.StudentUpdateRequest;
import com.studentportal.entity.Branch;
import com.studentportal.entity.Course;
import com.studentportal.entity.Student;
import com.studentportal.entity.StudentProfile;
import com.studentportal.repository.StudentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
public class StudentService {

    private final StudentRepository studentRepository;
    private final AcademicCatalogService academicCatalogService;
    private final StudentMapper studentMapper;
    private final PasswordEncoder passwordEncoder;

    @Autowired
    public StudentService(
            StudentRepository studentRepository,
            AcademicCatalogService academicCatalogService,
            StudentMapper studentMapper,
            PasswordEncoder passwordEncoder) {
        this.studentRepository = studentRepository;
        this.academicCatalogService = academicCatalogService;
        this.studentMapper = studentMapper;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional(readOnly = true)
    public List<StudentResponse> getAllStudents() {
        List<Student> students = studentRepository.findAllByOrderByIdAsc();
        return studentMapper.toResponseList(students);
    }

    @Transactional(readOnly = true)
    public Optional<StudentResponse> getStudentById(Long id) {
        return studentRepository.findDetailedById(id).map(studentMapper::toResponse);
    }

    @Transactional
    public StudentResponse createStudent(StudentUpdateRequest request) {
        if (request.getEmail() == null || request.getEmail().trim().isEmpty()) {
            throw new IllegalArgumentException("Email address is required.");
        }
        String normalizedEmail = request.getEmail().trim().toLowerCase();
        if (studentRepository.existsByEmail(normalizedEmail)) {
            throw new IllegalArgumentException("Student with email '" + normalizedEmail + "' already exists.");
        }

        String resolvedName = request.getResolvedName();
        if (resolvedName == null) {
            throw new IllegalArgumentException("Student name is required.");
        }

        Course course = academicCatalogService.resolveOrCreateCourse(request.getCourse());
        Branch branch = academicCatalogService.resolveOrCreateBranch(request.getBranch(), course);

        Student student = new Student();
        student.setName(resolvedName);
        student.setEmail(normalizedEmail);
        student.setPhone(request.getPhone() != null ? request.getPhone().trim() : null);
        student.setUsn(request.getUsn() != null && !request.getUsn().trim().isEmpty() ? request.getUsn().trim().toUpperCase() : null);
        student.setCourse(course);
        student.setBranch(branch);
        student.setSemester(request.getSemester() != null ? request.getSemester().trim() : null);
        student.setCareerGoal(request.getCareerGoal() != null ? request.getCareerGoal().trim() : "Full-Stack Software Engineer");
        student.setTargetCareer(academicCatalogService.resolveCareerPath(student.getCareerGoal()));

        String rawPassword = (request.getPassword() != null && !request.getPassword().isEmpty())
                ? request.getPassword()
                : UUID.randomUUID().toString();
        student.setPasswordHash(passwordEncoder.encode(rawPassword));

        String role = (request.getRole() != null && !request.getRole().trim().isEmpty())
                ? request.getRole().trim()
                : "ROLE_STUDENT";
        student.setRole(role);

        StudentProfile profile = new StudentProfile(student);
        applyExtendedProfileFields(profile, request);
        student.setProfile(profile);

        Student saved = studentRepository.save(student);
        if (request.getSkills() != null && !request.getSkills().trim().isEmpty()) {
            academicCatalogService.syncStudentSkillsFromSummary(saved, request.getSkills());
        }

        return studentMapper.toResponse(saved);
    }

    @Transactional
    public Optional<StudentResponse> updateStudentProfile(Long id, StudentUpdateRequest request, boolean isAdmin) {
        return studentRepository.findDetailedById(id).map(existingStudent -> {
            String resolvedName = request.getResolvedName();
            if (resolvedName != null) {
                existingStudent.setName(resolvedName);
            }
            if (request.getPhone() != null) {
                existingStudent.setPhone(request.getPhone().trim());
            }
            if (request.getSemester() != null) {
                existingStudent.setSemester(request.getSemester().trim());
            }

            Course updatedCourse = existingStudent.getCourse();
            if (request.getCourse() != null) {
                updatedCourse = academicCatalogService.resolveOrCreateCourse(request.getCourse());
                existingStudent.setCourse(updatedCourse);
            }
            if (request.getBranch() != null) {
                Branch updatedBranch = academicCatalogService.resolveOrCreateBranch(request.getBranch(), updatedCourse);
                existingStudent.setBranch(updatedBranch);
            }
            if (request.getCareerGoal() != null) {
                String goal = request.getCareerGoal().trim();
                existingStudent.setCareerGoal(goal);
                existingStudent.setTargetCareer(academicCatalogService.resolveCareerPath(goal));
            }
            if (request.getUsn() != null && !request.getUsn().trim().isEmpty()) {
                existingStudent.setUsn(request.getUsn().trim().toUpperCase());
            }

            // Students CANNOT change their email or role; only Admin can
            if (isAdmin) {
                if (request.getEmail() != null && !request.getEmail().trim().isEmpty()) {
                    String nextEmail = request.getEmail().trim().toLowerCase();
                    if (!nextEmail.equalsIgnoreCase(existingStudent.getEmail()) && studentRepository.existsByEmail(nextEmail)) {
                        throw new IllegalArgumentException("Student with email '" + nextEmail + "' already exists.");
                    }
                    existingStudent.setEmail(nextEmail);
                }
                if (request.getRole() != null && !request.getRole().trim().isEmpty()) {
                    existingStudent.setRole(request.getRole().trim());
                }
            }

            StudentProfile profile = existingStudent.getProfile();
            if (profile == null) {
                profile = new StudentProfile(existingStudent);
                existingStudent.setProfile(profile);
            }
            applyExtendedProfileFields(profile, request);

            Student updated = studentRepository.save(existingStudent);
            if (request.getSkills() != null) {
                academicCatalogService.syncStudentSkillsFromSummary(updated, request.getSkills());
            }

            return studentMapper.toResponse(updated);
        });
    }

    @Transactional
    public boolean deleteStudent(Long id) {
        if (studentRepository.existsById(id)) {
            studentRepository.deleteById(id);
            return true;
        }
        return false;
    }

    public StudentResponse mapToResponse(Student student) {
        return studentMapper.toResponse(student);
    }

    private void applyExtendedProfileFields(StudentProfile profile, StudentUpdateRequest request) {
        if (request.getLocation() != null) profile.setLocation(request.getLocation().trim());
        if (request.getBio() != null) profile.setBio(request.getBio().trim());
        if (request.getCollege() != null) profile.setCollege(request.getCollege().trim());
        if (request.getRollNumber() != null) profile.setRollNumber(request.getRollNumber().trim());
        if (request.getGpa() != null) profile.setGpa(request.getGpa().trim());
        if (request.getAvatar() != null && !request.getAvatar().trim().isEmpty()) {
            profile.setAvatar(request.getAvatar().trim());
        }
        if (request.getHobbies() != null) profile.setHobbies(request.getHobbies().trim());
        if (request.getLinkedinUrl() != null) profile.setLinkedinUrl(request.getLinkedinUrl().trim());
        if (request.getGithubUrl() != null) profile.setGithubUrl(request.getGithubUrl().trim());
    }
}
