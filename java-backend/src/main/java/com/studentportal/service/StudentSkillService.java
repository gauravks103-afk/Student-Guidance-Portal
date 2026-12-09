package com.studentportal.service;

import com.studentportal.dto.StudentSkillRequest;
import com.studentportal.dto.StudentSkillResponse;
import com.studentportal.entity.Skill;
import com.studentportal.entity.Student;
import com.studentportal.entity.StudentSkill;
import com.studentportal.repository.StudentRepository;
import com.studentportal.repository.StudentSkillRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class StudentSkillService {

    private final StudentSkillRepository skillRepository;
    private final StudentRepository studentRepository;
    private final AcademicCatalogService academicCatalogService;

    @Autowired
    public StudentSkillService(
            StudentSkillRepository skillRepository,
            StudentRepository studentRepository,
            AcademicCatalogService academicCatalogService) {
        this.skillRepository = skillRepository;
        this.studentRepository = studentRepository;
        this.academicCatalogService = academicCatalogService;
    }

    @Transactional(readOnly = true)
    public List<StudentSkillResponse> getSkillsByStudent(Long studentId) {
        return skillRepository.findByStudentIdOrderByIdDesc(studentId).stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public StudentSkillResponse addSkill(Long studentId, StudentSkillRequest request) {
        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new IllegalArgumentException("Student not found with ID " + studentId));

        String trimmedName = request.getSkillName().trim();
        if (skillRepository.existsByStudentIdAndSkill_NameIgnoreCase(studentId, trimmedName)) {
            throw new IllegalArgumentException("Skill '" + trimmedName + "' is already added for this student.");
        }

        Skill skill = academicCatalogService.resolveOrCreateSkill(trimmedName, request.getCategory());
        String proficiency = (request.getProficiencyLevel() != null && !request.getProficiencyLevel().trim().isEmpty())
                ? request.getProficiencyLevel().trim()
                : "Intermediate";

        StudentSkill studentSkill = new StudentSkill(student, skill, proficiency);
        StudentSkill saved = skillRepository.save(studentSkill);

        return toResponse(saved);
    }

    @Transactional
    public java.util.Optional<StudentSkillResponse> updateSkill(Long studentId, Long skillId, StudentSkillRequest request) {
        return skillRepository.findByIdAndStudentId(skillId, studentId).map(existing -> {
            if (request.getSkillName() != null && !request.getSkillName().trim().isEmpty()) {
                String trimmedName = request.getSkillName().trim();
                String currentName = existing.getSkill().getName();
                if (!trimmedName.equalsIgnoreCase(currentName)) {
                    if (skillRepository.existsByStudentIdAndSkill_NameIgnoreCase(studentId, trimmedName)) {
                        throw new IllegalArgumentException("Skill '" + trimmedName + "' is already added for this student.");
                    }
                    Skill resolved = academicCatalogService.resolveOrCreateSkill(trimmedName, request.getCategory());
                    existing.setSkill(resolved);
                }
            }
            if (request.getProficiencyLevel() != null && !request.getProficiencyLevel().trim().isEmpty()) {
                existing.setProficiencyLevel(request.getProficiencyLevel().trim());
            }
            StudentSkill saved = skillRepository.save(existing);
            return toResponse(saved);
        });
    }

    @Transactional
    public boolean removeSkill(Long studentId, Long skillId) {
        return skillRepository.findByIdAndStudentId(skillId, studentId)
                .map(existing -> {
                    skillRepository.delete(existing);
                    return true;
                })
                .orElse(false);
    }

    private StudentSkillResponse toResponse(StudentSkill studentSkill) {
        Skill skill = studentSkill.getSkill();
        return new StudentSkillResponse(
                studentSkill.getId(),
                studentSkill.getStudent().getId(),
                skill.getId(),
                skill.getName(),
                studentSkill.getProficiencyLevel(),
                skill.getCategory(),
                studentSkill.getCreatedAt(),
                studentSkill.getUpdatedAt()
        );
    }
}
