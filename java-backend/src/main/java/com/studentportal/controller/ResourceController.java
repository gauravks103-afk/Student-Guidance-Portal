package com.studentportal.controller;

import com.studentportal.dto.ResourceRequest;
import com.studentportal.dto.ResourceResponse;
import com.studentportal.service.ResourceService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/resources")
public class ResourceController {

    private final ResourceService resourceService;

    @Autowired
    public ResourceController(ResourceService resourceService) {
        this.resourceService = resourceService;
    }

    @GetMapping
    public ResponseEntity<List<ResourceResponse>> getAllResources(@RequestParam(required = false) String category) {
        if (category != null && !category.trim().isEmpty()) {
            return ResponseEntity.ok(resourceService.getResourcesByCategory(category.trim()));
        }
        return ResponseEntity.ok(resourceService.getAllResources());
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getResourceById(@PathVariable Long id) {
        return resourceService.getResourceById(id)
                .map(resource -> ResponseEntity.ok((Object) resource))
                .orElseGet(() -> {
                    Map<String, String> error = new HashMap<>();
                    error.put("message", "Resource not found with ID " + id);
                    return ResponseEntity.status(HttpStatus.NOT_FOUND).body(error);
                });
    }

    @GetMapping("/category/{category}")
    public ResponseEntity<List<ResourceResponse>> getByCategory(@PathVariable String category) {
        return ResponseEntity.ok(resourceService.getResourcesByCategory(category));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ResourceResponse> createResource(@Valid @RequestBody ResourceRequest resource) {
        ResourceResponse created = resourceService.createResource(resource);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> updateResource(@PathVariable Long id, @Valid @RequestBody ResourceRequest resourceDetails) {
        return resourceService.updateResource(id, resourceDetails)
                .map(updated -> ResponseEntity.ok((Object) updated))
                .orElseGet(() -> {
                    Map<String, String> error = new HashMap<>();
                    error.put("message", "Resource not found with ID " + id);
                    return ResponseEntity.status(HttpStatus.NOT_FOUND).body(error);
                });
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> deleteResource(@PathVariable Long id) {
        boolean deleted = resourceService.deleteResource(id);
        if (deleted) {
            Map<String, String> response = new HashMap<>();
            response.put("message", "Resource deleted successfully with ID " + id);
            return ResponseEntity.ok(response);
        } else {
            Map<String, String> error = new HashMap<>();
            error.put("message", "Resource not found with ID " + id);
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(error);
        }
    }
}
