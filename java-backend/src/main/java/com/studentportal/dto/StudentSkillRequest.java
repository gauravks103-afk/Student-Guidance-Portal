package com.studentportal.dto;

import jakarta.validation.constraints.NotBlank;

public class StudentSkillRequest {

    @NotBlank(message = "Skill name is required")
    private String skillName;

    private String proficiencyLevel;
    private String category;

    public StudentSkillRequest() {
    }

    public String getSkillName() {
        return skillName;
    }

    public void setSkillName(String skillName) {
        this.skillName = skillName;
    }

    public String getProficiencyLevel() {
        return proficiencyLevel;
    }

    public void setProficiencyLevel(String proficiencyLevel) {
        this.proficiencyLevel = proficiencyLevel;
    }

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }
}
