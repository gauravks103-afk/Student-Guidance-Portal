package com.studentportal.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.Instant;
import java.util.HashSet;
import java.util.Set;

@Entity
@Table(
    name = "courses",
    uniqueConstraints = {
        @UniqueConstraint(name = "uk_courses_code", columnNames = "code")
    },
    indexes = {
        @Index(name = "idx_courses_degree_level", columnList = "degree_level")
    }
)
public class Course {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "Course code is required")
    @Column(name = "code", nullable = false, length = 30)
    private String code;

    @NotBlank(message = "Course name is required")
    @Column(name = "name", nullable = false, length = 150)
    private String name;

    @NotBlank(message = "Degree level is required")
    @Column(name = "degree_level", nullable = false, length = 50)
    private String degreeLevel = "Undergraduate";

    @NotNull
    @Column(name = "duration_years", nullable = false)
    private Integer durationYears = 4;

    @NotNull
    @Column(name = "total_semesters", nullable = false)
    private Integer totalSemesters = 8;

    @Column(name = "description", columnDefinition = "TEXT")
    private String description;

    @NotNull
    @Column(name = "is_active", nullable = false, columnDefinition = "TINYINT(1)")
    private Boolean isActive = true;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false, columnDefinition = "TIMESTAMP")
    private Instant createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false, columnDefinition = "TIMESTAMP")
    private Instant updatedAt;

    @JsonIgnore
    @ManyToMany(fetch = FetchType.LAZY)
    @JoinTable(
        name = "course_branches",
        joinColumns = @JoinColumn(name = "course_id", foreignKey = @ForeignKey(name = "fk_course_branches_course")),
        inverseJoinColumns = @JoinColumn(name = "branch_id", foreignKey = @ForeignKey(name = "fk_course_branches_branch"))
    )
    private Set<Branch> branches = new HashSet<>();

    public Course() {
    }

    public Course(String code, String name, String degreeLevel, Integer durationYears, Integer totalSemesters, String description) {
        this.code = code;
        this.name = name;
        this.degreeLevel = degreeLevel != null ? degreeLevel : "Undergraduate";
        this.durationYears = durationYears != null ? durationYears : 4;
        this.totalSemesters = totalSemesters != null ? totalSemesters : 8;
        this.description = description;
        this.isActive = true;
    }

    @PrePersist
    protected void onCreate() {
        Instant now = Instant.now();
        if (this.createdAt == null) this.createdAt = now;
        if (this.updatedAt == null) this.updatedAt = now;
        if (this.isActive == null) this.isActive = true;
        if (this.degreeLevel == null) this.degreeLevel = "Undergraduate";
        if (this.durationYears == null) this.durationYears = 4;
        if (this.totalSemesters == null) this.totalSemesters = 8;
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = Instant.now();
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

    public Boolean getIsActive() {
        return isActive;
    }

    public void setIsActive(Boolean isActive) {
        this.isActive = isActive;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(Instant createdAt) {
        this.createdAt = createdAt;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(Instant updatedAt) {
        this.updatedAt = updatedAt;
    }

    public Set<Branch> getBranches() {
        return branches;
    }

    public void setBranches(Set<Branch> branches) {
        this.branches = branches;
    }
}
