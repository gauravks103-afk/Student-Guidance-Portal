package com.studentportal.controller;

import com.studentportal.dto.CareerPathResponse;
import com.studentportal.dto.QuizResultRequest;
import com.studentportal.dto.QuizResultResponse;
import com.studentportal.security.StudentPrincipal;
import com.studentportal.service.CareerGuidanceService;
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
@RequestMapping("/api/careers")
public class CareerController {

    private final CareerGuidanceService careerGuidanceService;

    @Autowired
    public CareerController(CareerGuidanceService careerGuidanceService) {
        this.careerGuidanceService = careerGuidanceService;
    }

    @GetMapping
    public ResponseEntity<List<CareerPathResponse>> getAllCareerPaths() {
        return ResponseEntity.ok(careerGuidanceService.getAllCareerPaths());
    }

    @GetMapping("/recommendations")
    public ResponseEntity<?> getRecommendations(@AuthenticationPrincipal StudentPrincipal principal) {
        if (principal == null) {
            return unauthorizedResponse();
        }
        return ResponseEntity.ok(careerGuidanceService.getRecommendationsForStudent(principal.getId()));
    }

    @PostMapping("/quiz-results")
    public ResponseEntity<?> saveQuizResult(
            @AuthenticationPrincipal StudentPrincipal principal,
            @Valid @RequestBody QuizResultRequest request) {
        if (principal == null) {
            return unauthorizedResponse();
        }
        QuizResultResponse saved = careerGuidanceService.saveQuizResult(principal.getId(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    @GetMapping("/quiz-results/me")
    public ResponseEntity<?> getMyQuizHistory(@AuthenticationPrincipal StudentPrincipal principal) {
        if (principal == null) {
            return unauthorizedResponse();
        }
        return ResponseEntity.ok(careerGuidanceService.getQuizHistory(principal.getId()));
    }

    private ResponseEntity<Map<String, String>> unauthorizedResponse() {
        Map<String, String> error = new HashMap<>();
        error.put("error", "Unauthorized");
        error.put("message", "Full authentication is required.");
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(error);
    }
}
