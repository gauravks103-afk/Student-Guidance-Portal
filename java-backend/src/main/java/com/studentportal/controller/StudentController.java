package com.studentportal.controller;

import com.studentportal.dto.StudentResponse;
import com.studentportal.dto.StudentUpdateRequest;
import com.studentportal.security.StudentPrincipal;
import com.studentportal.service.StudentService;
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
@RequestMapping("/api/students")
public class StudentController {

    private final StudentService studentService;

    @Autowired
    public StudentController(StudentService studentService) {
        this.studentService = studentService;
    }

    @GetMapping("/me")
    public ResponseEntity<?> getCurrentStudentProfile(@AuthenticationPrincipal StudentPrincipal principal) {
        if (principal == null) {
            return errorResponse(HttpStatus.UNAUTHORIZED, "Unauthorized", "Full authentication is required to access profile.");
        }

        return studentService.getStudentById(principal.getId())
                .map(student -> ResponseEntity.ok((Object) student))
                .orElseGet(() -> errorResponse(HttpStatus.NOT_FOUND, "Not Found", "Student profile not found."));
    }

    @PutMapping("/me")
    public ResponseEntity<?> updateCurrentStudentProfile(
            @AuthenticationPrincipal StudentPrincipal principal,
            @Valid @RequestBody StudentUpdateRequest studentDetails) {
        if (principal == null) {
            return errorResponse(HttpStatus.UNAUTHORIZED, "Unauthorized", "Full authentication is required to update profile.");
        }

        try {
            return studentService.updateStudentProfile(principal.getId(), studentDetails, principal.isAdmin())
                    .map(updated -> ResponseEntity.ok((Object) updated))
                    .orElseGet(() -> errorResponse(HttpStatus.NOT_FOUND, "Not Found", "Student profile not found."));
        } catch (IllegalArgumentException e) {
            return errorResponse(HttpStatus.CONFLICT, "Conflict", e.getMessage());
        }
    }

    @GetMapping
    public ResponseEntity<?> getAllStudents(@AuthenticationPrincipal StudentPrincipal principal) {
        if (principal == null) {
            return errorResponse(HttpStatus.UNAUTHORIZED, "Unauthorized", "Full authentication is required to list students.");
        }
        if (!principal.isAdmin()) {
            return errorResponse(HttpStatus.FORBIDDEN, "Forbidden", "Access denied: Only administrators can view the complete student directory.");
        }

        List<StudentResponse> students = studentService.getAllStudents();
        return ResponseEntity.ok(students);
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getStudentById(
            @PathVariable Long id,
            @AuthenticationPrincipal StudentPrincipal principal) {
        if (principal == null) {
            return errorResponse(HttpStatus.UNAUTHORIZED, "Unauthorized", "Full authentication is required to access student details.");
        }
        if (!principal.isAdmin() && !principal.getId().equals(id)) {
            return errorResponse(HttpStatus.FORBIDDEN, "Forbidden", "Access denied: You do not have permission to view another student's profile.");
        }

        return studentService.getStudentById(id)
                .map(student -> ResponseEntity.ok((Object) student))
                .orElseGet(() -> errorResponse(HttpStatus.NOT_FOUND, "Not Found", "Student not found with id " + id));
    }

    @PostMapping
    public ResponseEntity<?> createStudent(
            @Valid @RequestBody StudentUpdateRequest studentRequest,
            @AuthenticationPrincipal StudentPrincipal principal) {
        if (principal == null) {
            return errorResponse(HttpStatus.UNAUTHORIZED, "Unauthorized", "Full authentication is required.");
        }
        if (!principal.isAdmin()) {
            return errorResponse(HttpStatus.FORBIDDEN, "Forbidden", "Access denied: Only administrators can create students directly.");
        }

        try {
            StudentResponse created = studentService.createStudent(studentRequest);
            return ResponseEntity.status(HttpStatus.CREATED).body(created);
        } catch (IllegalArgumentException e) {
            return errorResponse(HttpStatus.CONFLICT, "Conflict", e.getMessage());
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateStudent(
            @PathVariable Long id,
            @Valid @RequestBody StudentUpdateRequest studentDetails,
            @AuthenticationPrincipal StudentPrincipal principal) {
        if (principal == null) {
            return errorResponse(HttpStatus.UNAUTHORIZED, "Unauthorized", "Full authentication is required.");
        }
        if (!principal.isAdmin() && !principal.getId().equals(id)) {
            return errorResponse(HttpStatus.FORBIDDEN, "Forbidden", "Access denied: You do not have permission to modify another student's profile.");
        }

        try {
            return studentService.updateStudentProfile(id, studentDetails, principal.isAdmin())
                    .map(updated -> ResponseEntity.ok((Object) updated))
                    .orElseGet(() -> errorResponse(HttpStatus.NOT_FOUND, "Not Found", "Student not found with id " + id));
        } catch (IllegalArgumentException e) {
            return errorResponse(HttpStatus.CONFLICT, "Conflict", e.getMessage());
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteStudent(
            @PathVariable Long id,
            @AuthenticationPrincipal StudentPrincipal principal) {
        if (principal == null) {
            return errorResponse(HttpStatus.UNAUTHORIZED, "Unauthorized", "Full authentication is required.");
        }
        if (!principal.isAdmin()) {
            return errorResponse(HttpStatus.FORBIDDEN, "Forbidden", "Access denied: Only administrators can delete student records.");
        }

        boolean deleted = studentService.deleteStudent(id);
        if (deleted) {
            Map<String, String> response = new HashMap<>();
            response.put("message", "Student deleted successfully with id " + id);
            return ResponseEntity.ok(response);
        }
        return errorResponse(HttpStatus.NOT_FOUND, "Not Found", "Student not found with id " + id);
    }

    private ResponseEntity<Object> errorResponse(HttpStatus status, String error, String message) {
        Map<String, String> body = new HashMap<>();
        body.put("error", error);
        body.put("message", message);
        return ResponseEntity.status(status).body(body);
    }
}
