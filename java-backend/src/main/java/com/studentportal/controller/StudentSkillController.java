package com.studentportal.controller;

import com.studentportal.dto.StudentSkillRequest;
import com.studentportal.dto.StudentSkillResponse;
import com.studentportal.security.StudentPrincipal;
import com.studentportal.service.StudentSkillService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/students/{studentId}/skills")
public class StudentSkillController {

    private final StudentSkillService skillService;

    @Autowired
    public StudentSkillController(StudentSkillService skillService) {
        this.skillService = skillService;
    }

    @GetMapping
    public ResponseEntity<?> getSkills(
            @PathVariable Long studentId,
            @AuthenticationPrincipal StudentPrincipal principal) {
        ResponseEntity<?> accessError = checkAccess(principal, studentId, "view another student's skills");
        if (accessError != null) return accessError;

        List<StudentSkillResponse> skills = skillService.getSkillsByStudent(studentId);
        return ResponseEntity.ok(skills);
    }

    @PostMapping
    public ResponseEntity<?> addSkill(
            @PathVariable Long studentId,
            @Valid @RequestBody StudentSkillRequest skill,
            @AuthenticationPrincipal StudentPrincipal principal) {
        ResponseEntity<?> accessError = checkAccess(principal, studentId, "add skills to another student's profile");
        if (accessError != null) return accessError;

        try {
            StudentSkillResponse created = skillService.addSkill(studentId, skill);
            return ResponseEntity.status(HttpStatus.CREATED).body(created);
        } catch (IllegalArgumentException e) {
            Map<String, String> error = new HashMap<>();
            error.put("message", e.getMessage());
            return ResponseEntity.status(HttpStatus.CONFLICT).body(error);
        }
    }

    @PutMapping("/{skillId}")
    public ResponseEntity<?> updateSkill(
            @PathVariable Long studentId,
            @PathVariable Long skillId,
            @RequestBody StudentSkillRequest skillRequest,
            @AuthenticationPrincipal StudentPrincipal principal) {
        ResponseEntity<?> accessError = checkAccess(principal, studentId, "update another student's skills");
        if (accessError != null) return accessError;

        try {
            return skillService.updateSkill(studentId, skillId, skillRequest)
                    .map(updated -> ResponseEntity.ok((Object) updated))
                    .orElseGet(() -> {
                        Map<String, String> error = new HashMap<>();
                        error.put("message", "Skill not found with ID " + skillId + " for student ID " + studentId);
                        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(error);
                    });
        } catch (IllegalArgumentException e) {
            Map<String, String> error = new HashMap<>();
            error.put("message", e.getMessage());
            return ResponseEntity.status(HttpStatus.CONFLICT).body(error);
        }
    }

    @DeleteMapping("/{skillId}")
    public ResponseEntity<?> removeSkill(
            @PathVariable Long studentId,
            @PathVariable Long skillId,
            @AuthenticationPrincipal StudentPrincipal principal) {
        ResponseEntity<?> accessError = checkAccess(principal, studentId, "remove another student's skills");
        if (accessError != null) return accessError;

        boolean removed = skillService.removeSkill(studentId, skillId);
        if (removed) {
            Map<String, String> res = new HashMap<>();
            res.put("message", "Skill removed successfully");
            return ResponseEntity.ok(res);
        } else {
            Map<String, String> error = new HashMap<>();
            error.put("message", "Skill not found with ID " + skillId + " for student ID " + studentId);
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(error);
        }
    }

    private ResponseEntity<?> checkAccess(StudentPrincipal principal, Long studentId, String actionDescription) {
        if (principal == null) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Unauthorized");
            error.put("message", "Full authentication is required.");
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(error);
        }
        if (!principal.isAdmin() && !principal.getId().equals(studentId)) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Forbidden");
            error.put("message", "Access denied: You cannot " + actionDescription + ".");
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(error);
        }
        return null;
    }
}
