package com.studentportal.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public class QuizResultRequest {

    @NotBlank(message = "Primary career match is required")
    private String primaryCareerMatch;

    @NotNull(message = "Match percentage is required")
    @Min(value = 0, message = "Match percentage cannot be negative")
    @Max(value = 100, message = "Match percentage cannot exceed 100")
    private Integer matchPercentage;

    private String secondaryMatches;

    public QuizResultRequest() {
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
}
