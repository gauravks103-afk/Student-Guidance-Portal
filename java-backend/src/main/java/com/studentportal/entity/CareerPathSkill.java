package com.studentportal.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;

@Entity
@Table(
    name = "career_path_skills",
    uniqueConstraints = {
        @UniqueConstraint(name = "uk_career_path_skills_pair", columnNames = {"career_path_id", "skill_id"})
    },
    indexes = {
        @Index(name = "idx_career_path_skills_career_id", columnList = "career_path_id"),
        @Index(name = "idx_career_path_skills_skill_id", columnList = "skill_id")
    }
)
public class CareerPathSkill {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "career_path_id", nullable = false, foreignKey = @ForeignKey(name = "fk_career_path_skills_career"))
    private CareerPath careerPath;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "skill_id", nullable = false, foreignKey = @ForeignKey(name = "fk_career_path_skills_skill"))
    private Skill skill;

    @Column(name = "importance", nullable = false, length = 30)
    private String importance = "CORE";

    public CareerPathSkill() {
    }

    public CareerPathSkill(CareerPath careerPath, Skill skill, String importance) {
        this.careerPath = careerPath;
        this.skill = skill;
        this.importance = importance != null ? importance : "CORE";
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public CareerPath getCareerPath() {
        return careerPath;
    }

    public void setCareerPath(CareerPath careerPath) {
        this.careerPath = careerPath;
    }

    public Skill getSkill() {
        return skill;
    }

    public void setSkill(Skill skill) {
        this.skill = skill;
    }

    public String getImportance() {
        return importance;
    }

    public void setImportance(String importance) {
        this.importance = importance;
    }
}
