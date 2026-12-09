package com.studentportal.service;

import com.studentportal.dto.BranchResponse;
import com.studentportal.dto.CourseResponse;
import com.studentportal.entity.*;
import com.studentportal.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

@Service
public class AcademicCatalogService {

    private static final Pattern PARENTHETICAL_CODE = Pattern.compile("\\(([^)]+)\\)");

    private final CourseRepository courseRepository;
    private final BranchRepository branchRepository;
    private final SkillRepository skillRepository;
    private final StudentSkillRepository studentSkillRepository;
    private final CareerPathRepository careerPathRepository;

    @Autowired
    public AcademicCatalogService(
            CourseRepository courseRepository,
            BranchRepository branchRepository,
            SkillRepository skillRepository,
            StudentSkillRepository studentSkillRepository,
            CareerPathRepository careerPathRepository) {
        this.courseRepository = courseRepository;
        this.branchRepository = branchRepository;
        this.skillRepository = skillRepository;
        this.studentSkillRepository = studentSkillRepository;
        this.careerPathRepository = careerPathRepository;
    }

    @Transactional(readOnly = true)
    public List<CourseResponse> getAllCourses() {
        return courseRepository.findAllByOrderByCodeAsc().stream()
                .filter(c -> Boolean.TRUE.equals(c.getIsActive()))
                .map(this::toCourseResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public Optional<CourseResponse> getCourseById(Long id) {
        return courseRepository.findById(id).map(this::toCourseResponse);
    }

    @Transactional(readOnly = true)
    public List<BranchResponse> getAllBranches() {
        return branchRepository.findByIsActiveTrueOrderByNameAsc().stream()
                .map(b -> new BranchResponse(b.getId(), b.getCode(), b.getName(), b.getDescription()))
                .collect(Collectors.toList());
    }

    /**
     * Resolve an existing Course by code or name, or create a catalog entry cleanly.
     * Returns null when input is blank or corresponds to non-student staff roles ("Administration").
     */
    @Transactional
    public Course resolveOrCreateCourse(String rawCourse) {
        if (rawCourse == null || rawCourse.trim().isEmpty()) {
            return null;
        }
        String trimmed = rawCourse.trim();
        if ("Administration".equalsIgnoreCase(trimmed) || "Unspecified".equalsIgnoreCase(trimmed)) {
            return null;
        }

        // Check direct code or name match first
        Optional<Course> byCode = courseRepository.findByCodeIgnoreCase(trimmed);
        if (byCode.isPresent()) {
            return byCode.get();
        }
        Optional<Course> byName = courseRepository.findByNameIgnoreCase(trimmed);
        if (byName.isPresent()) {
            return byName.get();
        }

        // Handle UI strings like "Bachelor of Technology (B.Tech)"
        Matcher matcher = PARENTHETICAL_CODE.matcher(trimmed);
        if (matcher.find()) {
            String extractedCode = matcher.group(1).trim();
            Optional<Course> extractedMatch = courseRepository.findByCodeIgnoreCase(extractedCode);
            if (extractedMatch.isPresent()) {
                return extractedMatch.get();
            }
        }

        String code = trimmed.length() > 30 ? trimmed.substring(0, 30) : trimmed;
        Course created = new Course(code, trimmed, "Undergraduate", 4, 8, null);
        return courseRepository.save(created);
    }

    /**
     * Resolve an existing Branch by name or code, or create it cleanly and associate with Course.
     */
    @Transactional
    public Branch resolveOrCreateBranch(String rawBranch, Course associatedCourse) {
        if (rawBranch == null || rawBranch.trim().isEmpty()) {
            return null;
        }
        String trimmed = rawBranch.trim();
        if ("Executive Support".equalsIgnoreCase(trimmed) || "Unspecified".equalsIgnoreCase(trimmed)) {
            return null;
        }

        Branch branch = branchRepository.findByNameIgnoreCase(trimmed)
                .or(() -> branchRepository.findByCodeIgnoreCase(trimmed))
                .orElseGet(() -> {
                    String titleCased = toReadableTitle(trimmed);
                    Branch b = new Branch(null, titleCased, null);
                    return branchRepository.save(b);
                });

        if (associatedCourse != null && branch != null) {
            boolean linked = associatedCourse.getBranches().stream()
                    .anyMatch(existing -> existing.getId().equals(branch.getId()));
            if (!linked) {
                associatedCourse.getBranches().add(branch);
                courseRepository.save(associatedCourse);
            }
        }
        return branch;
    }

    /**
     * Resolve or create a Skill entry in master `skills` table.
     */
    @Transactional
    public Skill resolveOrCreateSkill(String rawSkillName, String category) {
        String trimmed = rawSkillName.trim();
        return skillRepository.findByNameIgnoreCase(trimmed)
                .orElseGet(() -> {
                    String resolvedCategory = (category != null && !category.trim().isEmpty())
                            ? category.trim()
                            : inferSkillCategory(trimmed);
                    return skillRepository.save(new Skill(trimmed, resolvedCategory));
                });
    }

    /**
     * Synchronize comma-separated skill names into `student_skills` join rows
     * while preserving proficiency levels of unchanged skills.
     */
    @Transactional
    public void syncStudentSkillsFromSummary(Student student, String skillsSummary) {
        if (student == null || student.getId() == null || skillsSummary == null) {
            return;
        }

        List<String> requestedNames = Arrays.stream(skillsSummary.split(","))
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .distinct()
                .collect(Collectors.toList());

        List<StudentSkill> existing = studentSkillRepository.findByStudentIdOrderByIdDesc(student.getId());
        Set<String> requestedLower = requestedNames.stream()
                .map(String::toLowerCase)
                .collect(Collectors.toSet());

        // Remove skills dropped in comma-separated edit
        for (StudentSkill ss : existing) {
            String existingName = ss.getSkill().getName().toLowerCase();
            if (!requestedLower.contains(existingName)) {
                studentSkillRepository.delete(ss);
            }
        }

        Set<String> existingLower = existing.stream()
                .map(ss -> ss.getSkill().getName().toLowerCase())
                .collect(Collectors.toSet());

        // Add newly added skills
        for (String skillName : requestedNames) {
            if (!existingLower.contains(skillName.toLowerCase())) {
                Skill skill = resolveOrCreateSkill(skillName, null);
                if (!studentSkillRepository.existsByStudentIdAndSkillId(student.getId(), skill.getId())) {
                    studentSkillRepository.save(new StudentSkill(student, skill, "Intermediate"));
                }
            }
        }
    }

    /**
     * Resolve a target CareerPath matching a goal string if present in `career_paths`.
     */
    @Transactional(readOnly = true)
    public CareerPath resolveCareerPath(String careerGoal) {
        if (careerGoal == null || careerGoal.trim().isEmpty()) {
            return null;
        }
        String trimmed = careerGoal.trim();
        Optional<CareerPath> exact = careerPathRepository.findByTitleIgnoreCase(trimmed);
        if (exact.isPresent()) {
            return exact.get();
        }
        String lower = trimmed.toLowerCase();
        return careerPathRepository.findAll().stream()
                .filter(cp -> lower.contains(cp.getTitle().toLowerCase())
                        || cp.getTitle().toLowerCase().contains(lower)
                        || (lower.contains("machine learning") && "ai-ml".equals(cp.getSlug()))
                        || (lower.contains("software") && "software-dev".equals(cp.getSlug()))
                        || (lower.contains("web") && "web-dev".equals(cp.getSlug()))
                        || (lower.contains("cloud") && "cloud-computing".equals(cp.getSlug()))
                        || (lower.contains("cyber") && "cyber-security".equals(cp.getSlug()))
                        || (lower.contains("data") && "data-analytics".equals(cp.getSlug())))
                .findFirst()
                .orElse(null);
    }

    private CourseResponse toCourseResponse(Course course) {
        List<BranchResponse> branchDtos = course.getBranches().stream()
                .filter(b -> Boolean.TRUE.equals(b.getIsActive()))
                .sorted(Comparator.comparing(Branch::getName, String.CASE_INSENSITIVE_ORDER))
                .map(b -> new BranchResponse(b.getId(), b.getCode(), b.getName(), b.getDescription()))
                .collect(Collectors.toList());

        return new CourseResponse(
                course.getId(),
                course.getCode(),
                course.getName(),
                course.getDegreeLevel(),
                course.getDurationYears(),
                course.getTotalSemesters(),
                course.getDescription(),
                branchDtos
        );
    }

    private String toReadableTitle(String text) {
        if (text.length() <= 1) return text.toUpperCase();
        String[] parts = text.split("\\s+");
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < parts.length; i++) {
            String w = parts[i];
            if (w.isEmpty()) continue;
            if (i > 0) sb.append(' ');
            if (w.equals("&") || w.equalsIgnoreCase("and") || w.equalsIgnoreCase("of")) {
                sb.append(w.toLowerCase());
            } else if (w.length() <= 3 && w.equals(w.toUpperCase())) {
                sb.append(w);
            } else {
                sb.append(Character.toUpperCase(w.charAt(0))).append(w.substring(1));
            }
        }
        return sb.toString();
    }

    private String inferSkillCategory(String skillName) {
        String lower = skillName.toLowerCase();
        if (lower.contains("java") && !lower.contains("script")) return "Programming";
        if (lower.contains("python") || lower.contains("c++")) return "Programming";
        if (lower.contains("react") || lower.contains("html") || lower.contains("css") || lower.contains("javascript") || lower.contains("web")) return "Web Development";
        if (lower.contains("spring") || lower.contains("node")) return "Backend";
        if (lower.contains("sql") || lower.contains("database") || lower.contains("mongo")) return "Database";
        if (lower.contains("aws") || lower.contains("cloud") || lower.contains("docker") || lower.contains("kubernetes")) return "Cloud & DevOps";
        if (lower.contains("ai") || lower.contains("ml") || lower.contains("pytorch") || lower.contains("tensorflow")) return "AI / ML";
        return "Technical";
    }
}
