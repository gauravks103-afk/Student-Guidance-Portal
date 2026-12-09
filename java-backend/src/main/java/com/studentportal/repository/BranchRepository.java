package com.studentportal.repository;

import com.studentportal.entity.Branch;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface BranchRepository extends JpaRepository<Branch, Long> {
    Optional<Branch> findByNameIgnoreCase(String name);
    Optional<Branch> findByCodeIgnoreCase(String code);
    List<Branch> findByIsActiveTrueOrderByNameAsc();
}
