package com.studentportal.repository;

import com.studentportal.entity.CareerPath;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CareerPathRepository extends JpaRepository<CareerPath, Long> {
    Optional<CareerPath> findBySlugIgnoreCase(String slug);
    Optional<CareerPath> findByTitleIgnoreCase(String title);

    @EntityGraph(attributePaths = {"requiredSkills", "requiredSkills.skill"})
    List<CareerPath> findAllByOrderByTitleAsc();
}
