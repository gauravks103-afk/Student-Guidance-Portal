package com.studentportal.service;

import com.studentportal.dto.StudentResponse;
import com.studentportal.entity.Student;
import com.studentportal.entity.StudentProfile;
import com.studentportal.entity.StudentSkill;
import com.studentportal.repository.StudentSkillRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Component
public class StudentMapper {

    private final StudentSkillRepository studentSkillRepository;

    @Autowired
    public StudentMapper(StudentSkillRepository studentSkillRepository) {
        this.studentSkillRepository = studentSkillRepository;
    }

    public StudentResponse toResponse(Student student) {
        List<StudentSkill> skills = student.getId() != null
                ? studentSkillRepository.findByStudentIdOrderByIdDesc(student.getId())
                : Collections.emptyList();
        return toResponse(student, skills);
    }

    public List<StudentResponse> toResponseList(List<Student> students) {
        if (students == null || students.isEmpty()) {
            return Collections.emptyList();
        }
        List<Long> ids = students.stream()
                .map(Student::getId)
                .filter(id -> id != null)
                .collect(Collectors.toList());

        Map<Long, List<StudentSkill>> skillsByStudentId = ids.isEmpty()
                ? Collections.emptyMap()
                : studentSkillRepository.findByStudentIdInOrderByIdDesc(ids).stream()
                        .collect(Collectors.groupingBy(ss -> ss.getStudent().getId()));

        return students.stream()
                .map(student -> toResponse(student, skillsByStudentId.getOrDefault(student.getId(), Collections.emptyList())))
                .collect(Collectors.toList());
    }

    public StudentResponse toResponse(Student student, List<StudentSkill> skillsList) {
        String courseLabel = student.getCourse() != null
                ? student.getCourse().getCode()
                : ("ROLE_ADMIN".equalsIgnoreCase(student.getRole()) ? "Administration" : null);

        String branchLabel = student.getBranch() != null
                ? student.getBranch().getName()
                : ("ROLE_ADMIN".equalsIgnoreCase(student.getRole()) ? "Executive Support" : null);

        String skillsSummary = (skillsList != null && !skillsList.isEmpty())
                ? skillsList.stream()
                        .map(ss -> ss.getSkill().getName())
                        .collect(Collectors.joining(", "))
                : "";

        StudentResponse response = new StudentResponse(
                student.getId(),
                student.getName(),
                student.getEmail(),
                student.getPhone(),
                courseLabel,
                student.getSemester(),
                branchLabel,
                skillsSummary,
                student.getCareerGoal(),
                student.getRole()
        );

        response.setUsn(student.getUsn());
        response.setCourseId(student.getCourse() != null ? student.getCourse().getId() : null);
        response.setBranchId(student.getBranch() != null ? student.getBranch().getId() : null);
        response.setTargetCareerId(student.getTargetCareer() != null ? student.getTargetCareer().getId() : null);
        response.setCreatedAt(student.getCreatedAt());
        response.setUpdatedAt(student.getUpdatedAt());

        StudentProfile profile = student.getProfile();
        if (profile != null) {
            response.setLocation(profile.getLocation());
            response.setBio(profile.getBio());
            response.setCollege(profile.getCollege());
            response.setRollNumber(profile.getRollNumber());
            response.setGpa(profile.getGpa());
            response.setAvatar(profile.getAvatar());
            response.setHobbies(profile.getHobbies());
            response.setLinkedinUrl(profile.getLinkedinUrl());
            response.setGithubUrl(profile.getGithubUrl());
        } else {
            response.setAvatar("🎓");
        }

        return response;
    }
}
