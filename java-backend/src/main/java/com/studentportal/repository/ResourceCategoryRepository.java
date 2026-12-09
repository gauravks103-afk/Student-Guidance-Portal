package com.studentportal.repository;

import com.studentportal.entity.ResourceCategory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ResourceCategoryRepository extends JpaRepository<ResourceCategory, Long> {
    Optional<ResourceCategory> findByNameIgnoreCase(String name);
    Optional<ResourceCategory> findBySlugIgnoreCase(String slug);
    List<ResourceCategory> findAllByOrderByNameAsc();
}
