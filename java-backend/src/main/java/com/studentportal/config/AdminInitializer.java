package com.studentportal.config;

import com.studentportal.entity.Student;
import com.studentportal.entity.StudentProfile;
import com.studentportal.repository.StudentRepository;
import com.studentportal.service.AcademicCatalogService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

@Component
@Order(2)
public class AdminInitializer implements CommandLineRunner {

    private static final Logger logger = LoggerFactory.getLogger(AdminInitializer.class);
    private static final String DEFAULT_ADMIN_EMAIL = "admin@college.edu";

    private final StudentRepository studentRepository;
    private final PasswordEncoder passwordEncoder;
    private final AcademicCatalogService academicCatalogService;

    @Value("${app.admin.default-password:}")
    private String defaultAdminPassword;

    @Autowired
    public AdminInitializer(
            StudentRepository studentRepository,
            PasswordEncoder passwordEncoder,
            AcademicCatalogService academicCatalogService) {
        this.studentRepository = studentRepository;
        this.passwordEncoder = passwordEncoder;
        this.academicCatalogService = academicCatalogService;
    }

    @Override
    @Transactional
    public void run(String... args) {
        Optional<Student> existingAdmin = studentRepository.findByEmail(DEFAULT_ADMIN_EMAIL);
        if (existingAdmin.isPresent()) {
            logger.debug("Default administrator account already exists for {}; preserving existing record.", DEFAULT_ADMIN_EMAIL);
            return;
        }

        if (defaultAdminPassword == null || defaultAdminPassword.trim().isEmpty()) {
            logger.info("Skipping default administrator initialization because ADMIN_DEFAULT_PASSWORD is not configured.");
            return;
        }

        Student admin = new Student();
        admin.setName("System Administrator");
        admin.setEmail(DEFAULT_ADMIN_EMAIL);
        admin.setPasswordHash(passwordEncoder.encode(defaultAdminPassword));
        admin.setRole("ROLE_ADMIN");
        admin.setSemester("Staff");
        admin.setPhone("+91 99999 00000");
        admin.setCareerGoal("Student Portal Management");

        StudentProfile profile = new StudentProfile(admin);
        profile.setAvatar("🛡️");
        profile.setCollege("Portal Governance");
        admin.setProfile(profile);

        Student saved = studentRepository.save(admin);
        academicCatalogService.syncStudentSkillsFromSummary(
                saved,
                "Portal Governance, User Security, Academic Administration"
        );
        logger.info("Default trusted Administrator initialized for {}", DEFAULT_ADMIN_EMAIL);
    }
}
