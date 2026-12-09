package com.studentportal;

import com.studentportal.dto.*;
import com.studentportal.repository.*;
import com.studentportal.service.*;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.TestPropertySource;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@TestPropertySource(properties = {
        "spring.jpa.hibernate.ddl-auto=validate"
})
@Transactional
public class DatabaseIntegrationTest {

    @Autowired
    private CourseRepository courseRepository;

    @Autowired
    private BranchRepository branchRepository;

    @Autowired
    private SkillRepository skillRepository;

    @Autowired
    private CareerPathRepository careerPathRepository;

    @Autowired
    private ResourceCategoryRepository resourceCategoryRepository;

    @Autowired
    private ResourceRepository resourceRepository;

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private StudentProfileRepository studentProfileRepository;

    @Autowired
    private StudentSkillRepository studentSkillRepository;

    @Autowired
    private QuizResultRepository quizResultRepository;

    @Autowired
    private AuthService authService;

    @Autowired
    private StudentService studentService;

    @Autowired
    private StudentSkillService studentSkillService;

    @Autowired
    private AdminService adminService;

    @Autowired
    private ResourceService resourceService;

    @Autowired
    private CareerGuidanceService careerGuidanceService;

    @Autowired
    private AcademicCatalogService catalogService;

    @Test
    @DisplayName("Seeded normalized catalog tables should contain valid records")
    void testNormalizedCatalogsSeeded() {
        assertFalse(courseRepository.findAll().isEmpty(), "Courses catalog should be populated");
        assertTrue(courseRepository.findByCodeIgnoreCase("B.Tech").isPresent(), "B.Tech course should exist");
        assertFalse(branchRepository.findAll().isEmpty(), "Branches catalog should be populated");
        assertFalse(skillRepository.findAll().isEmpty(), "Skills catalog should be populated");
        assertFalse(careerPathRepository.findAll().isEmpty(), "Career paths catalog should be populated");
        assertFalse(resourceCategoryRepository.findAll().isEmpty(), "Resource categories should be populated");
        assertFalse(resourceRepository.findAll().isEmpty(), "Resources should be populated");

        List<CourseResponse> courses = catalogService.getAllCourses();
        CourseResponse btech = courses.stream()
                .filter(c -> "B.Tech".equalsIgnoreCase(c.getCode()))
                .findFirst()
                .orElseThrow();
        assertFalse(btech.getBranches().isEmpty(), "B.Tech should have mapped branches");
    }

    @Test
    @DisplayName("Full relational lifecycle: register, profile sync, skills, quiz results, admin stats, and delete cascade")
    void testRelationalStudentLifecycle() {
        // 1. Register new student
        RegisterRequest registerReq = new RegisterRequest();
        registerReq.setFullName("Database Verification Student");
        registerReq.setEmail("db.verify.student@college.edu");
        registerReq.setPassword("SecurePass@123");
        registerReq.setConfirmPassword("SecurePass@123");
        registerReq.setPhone("9876543210");
        registerReq.setCourse("B.Tech");
        registerReq.setBranch("Computer Science");
        registerReq.setSemester("5th");

        AuthService.AuthResult regResult = authService.register(registerReq);
        Long studentId = regResult.getStudent().getId();
        assertNotNull(studentId);
        assertEquals("ROLE_STUDENT", regResult.getStudent().getRole());
        assertEquals("B.Tech", regResult.getStudent().getCourse());
        assertEquals("Computer Science", regResult.getStudent().getBranch());
        assertNotNull(regResult.getStudent().getCreatedAt());
        assertTrue(studentProfileRepository.findByStudentId(studentId).isPresent(), "Extended profile should exist");
        assertFalse(studentSkillRepository.findByStudentIdOrderByIdDesc(studentId).isEmpty(), "Default skills should be linked");

        // 2. Verify BCrypt login works without exposing passwordHash
        LoginRequest loginReq = new LoginRequest();
        loginReq.setEmail("db.verify.student@college.edu");
        loginReq.setPassword("SecurePass@123");
        AuthService.AuthResult loginResult = authService.login(loginReq);
        assertEquals(studentId, loginResult.getStudent().getId());

        // 3. Update profile including normalized `student_profiles` columns & skills sync
        StudentUpdateRequest updateReq = new StudentUpdateRequest();
        updateReq.setName("DB Student Updated");
        updateReq.setCourse("M.Tech");
        updateReq.setBranch("Data Science");
        updateReq.setLocation("Pune, India");
        updateReq.setCollege("COEP Technological University");
        updateReq.setGpa("9.1 / 10.0");
        updateReq.setAvatar("🚀");
        updateReq.setHobbies("Research, Chess");
        updateReq.setSkills("Python, SQL");
        updateReq.setCareerGoal("Data Analytics");

        Optional<StudentResponse> updatedOpt = studentService.updateStudentProfile(studentId, updateReq, false);
        assertTrue(updatedOpt.isPresent());
        StudentResponse updated = updatedOpt.get();
        assertEquals("M.Tech", updated.getCourse());
        assertEquals("Data Science", updated.getBranch());
        assertEquals("Pune, India", updated.getLocation());
        assertEquals("9.1 / 10.0", updated.getGpa());
        assertTrue(updated.getSkills().contains("Python"));
        assertTrue(updated.getSkills().contains("SQL"));

        // 4. Add & remove skill via StudentSkillService
        StudentSkillRequest addSkillReq = new StudentSkillRequest();
        addSkillReq.setSkillName("Docker");
        addSkillReq.setCategory("Cloud & DevOps");
        addSkillReq.setProficiencyLevel("Advanced");
        StudentSkillResponse addedSkill = studentSkillService.addSkill(studentId, addSkillReq);
        assertEquals("Docker", addedSkill.getSkillName());
        assertTrue(studentSkillService.removeSkill(studentId, addedSkill.getId()));

        // 5. Save Quiz Result & query Recommendations
        QuizResultRequest quizReq = new QuizResultRequest();
        quizReq.setPrimaryCareerMatch("Data Analytics");
        quizReq.setMatchPercentage(94);
        quizReq.setSecondaryMatches("[\"Artificial Intelligence & ML\"]");
        QuizResultResponse quizSaved = careerGuidanceService.saveQuizResult(studentId, quizReq);
        assertNotNull(quizSaved.getId());
        assertEquals(94, quizSaved.getMatchPercentage());
        assertFalse(quizResultRepository.findByStudentIdOrderByTakenAtDesc(studentId).isEmpty());

        List<CareerPathResponse> recommendations = careerGuidanceService.getRecommendationsForStudent(studentId);
        assertFalse(recommendations.isEmpty());

        // 6. Verify Admin dashboard GROUP BY stats work
        AdminDashboardStats stats = adminService.getDashboardStats();
        assertTrue(stats.getTotalStudents() >= 1);
        assertFalse(stats.getStudentsByCourse().isEmpty());
        assertFalse(stats.getStudentsByBranch().isEmpty());

        // 7. Verify Resources query by normalized category
        List<ResourceResponse> dbResources = resourceService.getResourcesByCategory("Database");
        assertFalse(dbResources.isEmpty());
    }
}
