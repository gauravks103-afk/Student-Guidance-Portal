package com.studentportal.dto;

import java.time.Instant;

public class QuizResultResponse {
    private Long id;
    private Long studentId;
    private Long careerPathId;
    private String primaryCareerMatch;
    private Integer matchPercentage;
    private String secondaryMatches;
    private Instant takenAt;

    public QuizResultResponse() {
    }

    public QuizResultResponse(Long id, Long studentId, Long careerPathId, String primaryCareerMatch,
                              Integer matchPercentage, String secondaryMatches, Instant takenAt) {
        this.id = id;
        this.studentId = studentId;
        this.careerPathId = careerPathId;
        this.primaryCareerMatch = primaryCareerMatch;
        this.matchPercentage = matchPercentage;
        this.secondaryMatches = secondaryMatches;
        this.takenAt = takenAt;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getStudentId() {
        return studentId;
    }

    public void setStudentId(Long studentId) {
        this.studentId = studentId;
    }

    public Long getCareerPathId() {
        return careerPathId;
    }

    public void setCareerPathId(Long careerPathId) {
        this.careerPathId = careerPathId;
    }

    public String getPrimaryCareerMatch() {
        return primaryCareerMatch;
    }

    public void setPrimaryCareerMatch(String primaryCareerMatch) {
        this.primaryCareerMatch = primaryCareerMatch;
    }

    public Integer getMatchPercentage() {
        return matchPercentage;
    }

    public void setMatchPercentage(Integer matchPercentage) {
        this.matchPercentage = matchPercentage;
    }

    public String getSecondaryMatches() {
        return secondaryMatches;
    }

    public void setSecondaryMatches(String secondaryMatches) {
        this.secondaryMatches = secondaryMatches;
    }

    public Instant getTakenAt() {
        return takenAt;
    }

    public void setTakenAt(Instant takenAt) {
        this.takenAt = takenAt;
    }
}
