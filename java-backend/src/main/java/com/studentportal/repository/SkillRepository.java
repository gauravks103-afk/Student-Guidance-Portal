package com.studentportal.repository;

import com.studentportal.entity.Skill;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface SkillRepository extends JpaRepository<Skill, Long> {
    Optional<Skill> findByNameIgnoreCase(String name);
    List<Skill> findByCategoryIgnoreCaseOrderByNameAsc(String category);
    List<Skill> findAllByOrderByNameAsc();
}
