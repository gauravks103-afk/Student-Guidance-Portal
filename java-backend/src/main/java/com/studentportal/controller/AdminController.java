package com.studentportal.controller;

import com.studentportal.dto.AdminDashboardStats;
import com.studentportal.dto.StudentResponse;
import com.studentportal.dto.StudentUpdateRequest;
import com.studentportal.security.StudentPrincipal;
import com.studentportal.service.AdminService;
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
@RequestMapping("/api/admin")
public class AdminController {

    private final AdminService adminService;

    @Autowired
    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    private ResponseEntity<?> checkAdminPermission(StudentPrincipal principal) {
        if (principal == null) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Unauthorized");
            error.put("message", "Full authentication is required to access administrator endpoints.");
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(error);
        }
        if (!principal.isAdmin()) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Forbidden");
            error.put("message", "Access denied: Administrator privileges required.");
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(error);
        }
        return null;
    }

    @GetMapping("/dashboard/stats")
    public ResponseEntity<?> getDashboardStats(@AuthenticationPrincipal StudentPrincipal principal) {
        ResponseEntity<?> authCheck = checkAdminPermission(principal);
        if (authCheck != null) return authCheck;

        AdminDashboardStats stats = adminService.getDashboardStats();
        return ResponseEntity.ok(stats);
    }

    @GetMapping("/students")
    public ResponseEntity<?> getStudents(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String course,
            @RequestParam(required = false) String branch,
            @AuthenticationPrincipal StudentPrincipal principal) {
        ResponseEntity<?> authCheck = checkAdminPermission(principal);
        if (authCheck != null) return authCheck;

        List<StudentResponse> students = adminService.getStudents(search, course, branch);
        return ResponseEntity.ok(students);
    }

    @GetMapping("/students/{id}")
    public ResponseEntity<?> getStudentById(
            @PathVariable Long id,
            @AuthenticationPrincipal StudentPrincipal principal) {
        ResponseEntity<?> authCheck = checkAdminPermission(principal);
        if (authCheck != null) return authCheck;

        return adminService.getStudentById(id)
                .map(student -> ResponseEntity.ok((Object) student))
                .orElseGet(() -> {
                    Map<String, String> error = new HashMap<>();
                    error.put("error", "Not Found");
                    error.put("message", "Student not found with id " + id);
                    return ResponseEntity.status(HttpStatus.NOT_FOUND).body(error);
                });
    }

    @PutMapping("/students/{id}")
    public ResponseEntity<?> updateStudent(
            @PathVariable Long id,
            @Valid @RequestBody StudentUpdateRequest studentDetails,
            @AuthenticationPrincipal StudentPrincipal principal) {
        ResponseEntity<?> authCheck = checkAdminPermission(principal);
        if (authCheck != null) return authCheck;

        try {
            return adminService.updateStudent(id, studentDetails)
                    .map(updated -> ResponseEntity.ok((Object) updated))
                    .orElseGet(() -> {
                        Map<String, String> error = new HashMap<>();
                        error.put("error", "Not Found");
                        error.put("message", "Student not found with id " + id);
                        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(error);
                    });
        } catch (IllegalArgumentException e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Conflict");
            error.put("message", e.getMessage());
            return ResponseEntity.status(HttpStatus.CONFLICT).body(error);
        }
    }

    @DeleteMapping("/students/{id}")
    public ResponseEntity<?> deleteStudent(
            @PathVariable Long id,
            @AuthenticationPrincipal StudentPrincipal principal) {
        ResponseEntity<?> authCheck = checkAdminPermission(principal);
        if (authCheck != null) return authCheck;

        boolean deleted = adminService.deleteStudent(id);
        if (deleted) {
            Map<String, String> response = new HashMap<>();
            response.put("message", "Student deleted successfully with id " + id);
            return ResponseEntity.ok(response);
        } else {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Not Found");
            error.put("message", "Student not found with id " + id);
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(error);
        }
    }
}
