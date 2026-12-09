package com.studentportal.repository;

import com.studentportal.entity.StudentSkill;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface StudentSkillRepository extends JpaRepository<StudentSkill, Long> {

    @EntityGraph(attributePaths = {"skill"})
    List<StudentSkill> findByStudentIdOrderByIdDesc(Long studentId);

    @EntityGraph(attributePaths = {"skill"})
    List<StudentSkill> findByStudentIdInOrderByIdDesc(List<Long> studentIds);

    boolean existsByStudentIdAndSkillId(Long studentId, Long skillId);

    boolean existsByStudentIdAndSkill_NameIgnoreCase(Long studentId, String skillName);

    Optional<StudentSkill> findByIdAndStudentId(Long id, Long studentId);

    void deleteByStudentIdAndId(Long studentId, Long id);
}
