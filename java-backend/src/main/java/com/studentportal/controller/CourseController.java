package com.studentportal.controller;

import com.studentportal.dto.BranchResponse;
import com.studentportal.dto.CourseResponse;
import com.studentportal.service.AcademicCatalogService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/courses")
public class CourseController {

    private final AcademicCatalogService catalogService;

    @Autowired
    public CourseController(AcademicCatalogService catalogService) {
        this.catalogService = catalogService;
    }

    @GetMapping
    public ResponseEntity<List<CourseResponse>> getAllCourses() {
        return ResponseEntity.ok(catalogService.getAllCourses());
    }

    @GetMapping("/branches")
    public ResponseEntity<List<BranchResponse>> getAllBranches() {
        return ResponseEntity.ok(catalogService.getAllBranches());
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getCourseById(@PathVariable Long id) {
        return catalogService.getCourseById(id)
                .map(course -> ResponseEntity.ok((Object) course))
                .orElseGet(() -> {
                    Map<String, String> error = new HashMap<>();
                    error.put("message", "Course not found with ID " + id);
                    return ResponseEntity.status(HttpStatus.NOT_FOUND).body(error);
                });
    }
}
