package com.studentportal.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import org.hibernate.annotations.CreationTimestamp;

import java.time.Instant;

@Entity
@Table(
    name = "quiz_results",
    indexes = {
        @Index(name = "idx_quiz_results_student_id", columnList = "student_id"),
        @Index(name = "idx_quiz_results_career_path_id", columnList = "career_path_id"),
        @Index(name = "idx_quiz_results_taken_at", columnList = "taken_at")
    }
)
public class QuizResult {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "student_id", nullable = false, foreignKey = @ForeignKey(name = "fk_quiz_results_student"))
    private Student student;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "career_path_id", foreignKey = @ForeignKey(name = "fk_quiz_results_career_path"))
    private CareerPath careerPath;

    @NotBlank(message = "Primary career match is required")
    @Column(name = "primary_career_match", nullable = false, length = 150)
    private String primaryCareerMatch;

    @NotNull(message = "Match percentage is required")
    @Column(name = "match_percentage", nullable = false)
    private Integer matchPercentage;

    @Column(name = "secondary_matches", columnDefinition = "TEXT")
    private String secondaryMatches;

    @CreationTimestamp
    @Column(name = "taken_at", nullable = false, updatable = false, columnDefinition = "TIMESTAMP")
    private Instant takenAt;

    public QuizResult() {
    }

    @PrePersist
    protected void onCreate() {
        if (this.takenAt == null) {
            this.takenAt = Instant.now();
        }
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Student getStudent() {
        return student;
    }

    public void setStudent(Student student) {
        this.student = student;
    }

    public CareerPath getCareerPath() {
        return careerPath;
    }

    public void setCareerPath(CareerPath careerPath) {
        this.careerPath = careerPath;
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
