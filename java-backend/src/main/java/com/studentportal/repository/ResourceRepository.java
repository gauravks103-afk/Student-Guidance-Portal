package com.studentportal.repository;

import com.studentportal.entity.Resource;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ResourceRepository extends JpaRepository<Resource, Long> {

    @EntityGraph(attributePaths = {"category", "course", "careerPath"})
    List<Resource> findAllByOrderByIdAsc();

    @EntityGraph(attributePaths = {"category", "course", "careerPath"})
    Optional<Resource> findDetailedById(Long id);

    @EntityGraph(attributePaths = {"category", "course", "careerPath"})
    List<Resource> findByCategory_NameIgnoreCase(String categoryName);
}
