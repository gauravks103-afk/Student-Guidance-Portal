package com.studentportal.repository;

import com.studentportal.entity.Student;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface StudentRepository extends JpaRepository<Student, Long> {
    Optional<Student> findByEmail(String email);

    @EntityGraph(attributePaths = {"course", "branch", "targetCareer", "profile"})
    Optional<Student> findDetailedById(Long id);

    @EntityGraph(attributePaths = {"course", "branch", "targetCareer", "profile"})
    List<Student> findAllByOrderByIdAsc();

    boolean existsByEmail(String email);
    boolean existsByUsn(String usn);
    long countByRole(String role);

    List<Student> findTop10ByOrderByIdDesc();

    @EntityGraph(attributePaths = {"course", "branch", "targetCareer", "profile"})
    List<Student> findTop10ByRoleNotOrderByIdDesc(String role);

    List<Student> findByRole(String role);

    @Query("SELECT COALESCE(c.code, 'Unspecified'), COUNT(s) FROM Student s LEFT JOIN s.course c WHERE UPPER(s.role) <> 'ROLE_ADMIN' GROUP BY COALESCE(c.code, 'Unspecified') ORDER BY COUNT(s) DESC")
    List<Object[]> countStudentsByCourse();

    @Query("SELECT COALESCE(b.name, 'Unspecified'), COUNT(s) FROM Student s LEFT JOIN s.branch b WHERE UPPER(s.role) <> 'ROLE_ADMIN' GROUP BY COALESCE(b.name, 'Unspecified') ORDER BY COUNT(s) DESC")
    List<Object[]> countStudentsByBranch();
}
