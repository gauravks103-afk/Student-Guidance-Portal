package com.studentportal.service;

import com.studentportal.dto.CareerPathResponse;
import com.studentportal.dto.QuizResultRequest;
import com.studentportal.dto.QuizResultResponse;
import com.studentportal.entity.*;
import com.studentportal.repository.CareerPathRepository;
import com.studentportal.repository.QuizResultRepository;
import com.studentportal.repository.StudentRepository;
import com.studentportal.repository.StudentSkillRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class CareerGuidanceService {

    private final CareerPathRepository careerPathRepository;
    private final StudentRepository studentRepository;
    private final StudentSkillRepository studentSkillRepository;
    private final QuizResultRepository quizResultRepository;
    private final AcademicCatalogService academicCatalogService;

    @Autowired
    public CareerGuidanceService(
            CareerPathRepository careerPathRepository,
            StudentRepository studentRepository,
            StudentSkillRepository studentSkillRepository,
            QuizResultRepository quizResultRepository,
            AcademicCatalogService academicCatalogService) {
        this.careerPathRepository = careerPathRepository;
        this.studentRepository = studentRepository;
        this.studentSkillRepository = studentSkillRepository;
        this.quizResultRepository = quizResultRepository;
        this.academicCatalogService = academicCatalogService;
    }

    @Transactional(readOnly = true)
    public List<CareerPathResponse> getAllCareerPaths() {
        return careerPathRepository.findAllByOrderByTitleAsc().stream()
                .map(cp -> toCareerResponse(cp, List.of(), null))
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<CareerPathResponse> getRecommendationsForStudent(Long studentId) {
        Student student = studentRepository.findDetailedById(studentId).orElse(null);
        List<String> studentSkillNames = studentSkillRepository.findByStudentIdOrderByIdDesc(studentId).stream()
                .map(ss -> ss.getSkill().getName())
                .collect(Collectors.toList());
        String branchName = (student != null && student.getBranch() != null) ? student.getBranch().getName() : "";

        return careerPathRepository.findAllByOrderByTitleAsc().stream()
                .map(cp -> toCareerResponse(cp, studentSkillNames, branchName))
                .sorted(Comparator.comparing(CareerPathResponse::getMatchPercentage, Comparator.nullsLast(Comparator.reverseOrder())))
                .collect(Collectors.toList());
    }

    @Transactional
    public QuizResultResponse saveQuizResult(Long studentId, QuizResultRequest request) {
        Student student = studentRepository.findDetailedById(studentId)
                .orElseThrow(() -> new IllegalArgumentException("Student not found with ID " + studentId));

        CareerPath matchedCareer = academicCatalogService.resolveCareerPath(request.getPrimaryCareerMatch());

        QuizResult result = new QuizResult();
        result.setStudent(student);
        result.setCareerPath(matchedCareer);
        result.setPrimaryCareerMatch(request.getPrimaryCareerMatch().trim());
        result.setMatchPercentage(request.getMatchPercentage());
        result.setSecondaryMatches(request.getSecondaryMatches());

        QuizResult saved = quizResultRepository.save(result);

        // Keep target career goal synchronized on the student record
        student.setCareerGoal(request.getPrimaryCareerMatch().trim());
        if (matchedCareer != null) {
            student.setTargetCareer(matchedCareer);
        }
        studentRepository.save(student);

        return toQuizResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<QuizResultResponse> getQuizHistory(Long studentId) {
        return quizResultRepository.findByStudentIdOrderByTakenAtDesc(studentId).stream()
                .map(this::toQuizResponse)
                .collect(Collectors.toList());
    }

    private CareerPathResponse toCareerResponse(CareerPath cp, List<String> studentSkills, String branchName) {
        List<String> required = cp.getRequiredSkills().stream()
                .map(cps -> cps.getSkill().getName())
                .collect(Collectors.toList());

        List<String> matched = new ArrayList<>();
        List<String> missing = new ArrayList<>();
        for (String req : required) {
            boolean hasSkill = studentSkills.stream()
                    .anyMatch(st -> st.toLowerCase().contains(req.toLowerCase()) || req.toLowerCase().contains(st.toLowerCase()));
            if (hasSkill) {
                matched.add(req);
            } else {
                missing.add(req);
            }
        }

        int score = 45 + (matched.size() * 12);
        if (branchName != null) {
            String lowerBranch = branchName.toLowerCase();
            if ((lowerBranch.contains("ai") || lowerBranch.contains("data"))
                    && ("ai-ml".equals(cp.getSlug()) || "data-analytics".equals(cp.getSlug()))) {
                score += 10;
            } else if (lowerBranch.contains("computer") || lowerBranch.contains("information") || lowerBranch.contains("it")) {
                score += 8;
            }
        }
        int matchPercent = Math.min(Math.max(score, 50), 98);

        CareerPathResponse dto = new CareerPathResponse();
        dto.setId(cp.getId());
        dto.setSlug(cp.getSlug());
        dto.setTitle(cp.getTitle());
        dto.setCategory(cp.getCategory());
        dto.setIcon(cp.getIcon());
        dto.setDescription(cp.getDescription());
        dto.setSalaryOutlook(cp.getSalaryOutlook());
        dto.setRoadmap(cp.getRoadmap());
        dto.setRequiredSkills(required);
        dto.setMatchedSkills(matched);
        dto.setMissingSkills(missing);
        dto.setMatchPercentage(matchPercent);
        return dto;
    }

    private QuizResultResponse toQuizResponse(QuizResult result) {
        return new QuizResultResponse(
                result.getId(),
                result.getStudent().getId(),
                result.getCareerPath() != null ? result.getCareerPath().getId() : null,
                result.getPrimaryCareerMatch(),
                result.getMatchPercentage(),
                result.getSecondaryMatches(),
                result.getTakenAt()
        );
    }
}
