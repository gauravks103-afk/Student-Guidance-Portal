package com.studentportal.repository;

import com.studentportal.entity.Course;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CourseRepository extends JpaRepository<Course, Long> {
    Optional<Course> findByCodeIgnoreCase(String code);
    Optional<Course> findByNameIgnoreCase(String name);
    List<Course> findByIsActiveTrueOrderByCodeAsc();

    @EntityGraph(attributePaths = {"branches"})
    List<Course> findAllByOrderByCodeAsc();
}
