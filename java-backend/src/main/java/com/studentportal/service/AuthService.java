package com.studentportal.service;

import com.studentportal.dto.LoginRequest;
import com.studentportal.dto.RegisterRequest;
import com.studentportal.dto.StudentResponse;
import com.studentportal.entity.Branch;
import com.studentportal.entity.Course;
import com.studentportal.entity.Student;
import com.studentportal.entity.StudentProfile;
import com.studentportal.exception.DuplicateEmailException;
import com.studentportal.repository.StudentRepository;
import com.studentportal.security.GoogleTokenVerifierService;
import com.studentportal.security.JwtUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
public class AuthService {

    private static final String DEFAULT_INITIAL_SKILLS = "Java, Spring Boot, React";
    private static final String DEFAULT_CAREER_GOAL = "Full-Stack Software Engineer";

    private final StudentRepository studentRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtils jwtUtils;
    private final GoogleTokenVerifierService googleTokenVerifierService;
    private final AcademicCatalogService academicCatalogService;
    private final StudentMapper studentMapper;

    @Autowired
    public AuthService(
            StudentRepository studentRepository,
            PasswordEncoder passwordEncoder,
            JwtUtils jwtUtils,
            GoogleTokenVerifierService googleTokenVerifierService,
            AcademicCatalogService academicCatalogService,
            StudentMapper studentMapper) {
        this.studentRepository = studentRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtils = jwtUtils;
        this.googleTokenVerifierService = googleTokenVerifierService;
        this.academicCatalogService = academicCatalogService;
        this.studentMapper = studentMapper;
    }

    /**
     * Register a new student with BCrypt hashed password, normalized relationships, and JWT token
     */
    @Transactional
    public AuthResult register(RegisterRequest request) {
        String normalizedEmail = request.getEmail().trim().toLowerCase();
        if (studentRepository.existsByEmail(normalizedEmail)) {
            throw new DuplicateEmailException("An account with email '" + normalizedEmail + "' already exists. Please login instead.");
        }

        if (request.getConfirmPassword() != null && !request.getPassword().equals(request.getConfirmPassword())) {
            throw new IllegalArgumentException("Passwords do not match. Please verify your password.");
        }

        Course course = academicCatalogService.resolveOrCreateCourse(request.getCourse());
        Branch branch = academicCatalogService.resolveOrCreateBranch(request.getBranch(), course);

        Student student = new Student();
        student.setName(request.getFullName().trim());
        student.setEmail(normalizedEmail);
        student.setPhone(request.getPhone() != null ? request.getPhone().trim() : null);
        student.setCourse(course);
        student.setBranch(branch);
        student.setSemester(request.getSemester() != null ? request.getSemester().trim() : null);
        student.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        student.setRole("ROLE_STUDENT");
        student.setCareerGoal(DEFAULT_CAREER_GOAL);
        student.setTargetCareer(academicCatalogService.resolveCareerPath(DEFAULT_CAREER_GOAL));

        StudentProfile profile = new StudentProfile(student);
        student.setProfile(profile);

        Student saved = studentRepository.save(student);
        academicCatalogService.syncStudentSkillsFromSummary(saved, DEFAULT_INITIAL_SKILLS);

        String token = jwtUtils.generateToken(saved.getEmail(), saved.getId(), saved.getRole());
        return new AuthResult(studentMapper.toResponse(saved), token);
    }

    /**
     * Verify credentials, authenticate student, and return JWT token
     */
    @Transactional(readOnly = true)
    public AuthResult login(LoginRequest request) {
        String email = request.getEmail().trim().toLowerCase();

        Student student = studentRepository.findByEmail(email)
                .orElseThrow(() -> new SecurityException("Invalid email or password"));

        if (student.getPasswordHash() == null || !passwordEncoder.matches(request.getPassword(), student.getPasswordHash())) {
            throw new SecurityException("Invalid email or password");
        }

        String token = jwtUtils.generateToken(student.getEmail(), student.getId(), student.getRole());
        return new AuthResult(studentMapper.toResponse(student), token);
    }

    /**
     * Authenticate or register student via Google OAuth ID token.
     * Enforces ROLE_STUDENT for any newly registered user.
     */
    @Transactional
    public AuthResult loginWithGoogle(String idToken) {
        GoogleTokenVerifierService.GoogleUserInfo userInfo = googleTokenVerifierService.verifyToken(idToken);
        String email = userInfo.getEmail();

        Student student = studentRepository.findByEmail(email).orElseGet(() -> {
            Course defaultCourse = academicCatalogService.resolveOrCreateCourse("B.Tech");
            Branch defaultBranch = academicCatalogService.resolveOrCreateBranch("Computer Science", defaultCourse);

            Student newStudent = new Student();
            newStudent.setName(userInfo.getName());
            newStudent.setEmail(email);
            newStudent.setRole("ROLE_STUDENT");
            newStudent.setPasswordHash(passwordEncoder.encode(UUID.randomUUID().toString()));
            newStudent.setCourse(defaultCourse);
            newStudent.setBranch(defaultBranch);
            newStudent.setSemester("1st");
            newStudent.setPhone("");
            newStudent.setCareerGoal("Software Engineer");
            newStudent.setTargetCareer(academicCatalogService.resolveCareerPath("Software Development"));
            newStudent.setProfile(new StudentProfile(newStudent));

            Student saved = studentRepository.save(newStudent);
            academicCatalogService.syncStudentSkillsFromSummary(saved, DEFAULT_INITIAL_SKILLS);
            return saved;
        });

        String token = jwtUtils.generateToken(student.getEmail(), student.getId(), student.getRole());
        return new AuthResult(studentMapper.toResponse(student), token);
    }

    public StudentResponse mapToResponse(Student student) {
        return studentMapper.toResponse(student);
    }

    public static class AuthResult {
        private final StudentResponse student;
        private final String token;

        public AuthResult(StudentResponse student, String token) {
            this.student = student;
            this.token = token;
        }

        public StudentResponse getStudent() {
            return student;
        }

        public String getToken() {
            return token;
        }
    }
}
