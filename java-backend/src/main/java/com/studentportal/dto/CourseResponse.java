package com.studentportal.dto;

import java.util.List;

public class CourseResponse {
    private Long id;
    private String code;
    private String name;
    private String degreeLevel;
    private Integer durationYears;
    private Integer totalSemesters;
    private String description;
    private List<BranchResponse> branches;

    public CourseResponse() {
    }

    public CourseResponse(Long id, String code, String name, String degreeLevel, Integer durationYears,
                          Integer totalSemesters, String description, List<BranchResponse> branches) {
        this.id = id;
        this.code = code;
        this.name = name;
        this.degreeLevel = degreeLevel;
        this.durationYears = durationYears;
        this.totalSemesters = totalSemesters;
        this.description = description;
        this.branches = branches;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getCode() {
        return code;
    }

    public void setCode(String code) {
        this.code = code;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getDegreeLevel() {
        return degreeLevel;
    }

    public void setDegreeLevel(String degreeLevel) {
        this.degreeLevel = degreeLevel;
    }

    public Integer getDurationYears() {
        return durationYears;
    }

    public void setDurationYears(Integer durationYears) {
        this.durationYears = durationYears;
    }

    public Integer getTotalSemesters() {
        return totalSemesters;
    }

    public void setTotalSemesters(Integer totalSemesters) {
        this.totalSemesters = totalSemesters;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public List<BranchResponse> getBranches() {
        return branches;
    }

    public void setBranches(List<BranchResponse> branches) {
        this.branches = branches;
    }
}
