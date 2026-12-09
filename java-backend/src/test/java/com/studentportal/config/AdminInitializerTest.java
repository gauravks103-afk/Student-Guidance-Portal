package com.studentportal.config;

import com.studentportal.entity.Student;
import com.studentportal.repository.StudentRepository;
import com.studentportal.service.AcademicCatalogService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.argThat;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class AdminInitializerTest {

    @Mock
    private StudentRepository studentRepository;

    private PasswordEncoder passwordEncoder;
    private AcademicCatalogService stubCatalogService;
    private AdminInitializer adminInitializer;

    @BeforeEach
    void setUp() {
        passwordEncoder = new BCryptPasswordEncoder();
        stubCatalogService = new AcademicCatalogService(null, null, null, null, null) {
            @Override
            public void syncStudentSkillsFromSummary(Student student, String skillsSummary) {
                // No-op in isolated unit test
            }
        };
        adminInitializer = new AdminInitializer(studentRepository, passwordEncoder, stubCatalogService);
    }

    @Test
    @DisplayName("Skips admin creation when ADMIN_DEFAULT_PASSWORD is not configured")
    void skipsWhenDefaultPasswordNotConfigured() {
        when(studentRepository.findByEmail("admin@college.edu")).thenReturn(Optional.empty());
        ReflectionTestUtils.setField(adminInitializer, "defaultAdminPassword", "");

        adminInitializer.run();

        verify(studentRepository, never()).save(any(Student.class));
    }

    @Test
    @DisplayName("Preserves existing administrator record without overwriting")
    void preservesExistingAdministrator() {
        Student existing = new Student();
        existing.setId(14L);
        existing.setEmail("admin@college.edu");
        existing.setRole("ROLE_ADMIN");
        existing.setPasswordHash("existing-hash");

        when(studentRepository.findByEmail("admin@college.edu")).thenReturn(Optional.of(existing));
        ReflectionTestUtils.setField(adminInitializer, "defaultAdminPassword", UUID.randomUUID().toString());

        adminInitializer.run();

        verify(studentRepository, never()).save(any(Student.class));
        assertEquals("existing-hash", existing.getPasswordHash());
    }

    @Test
    @DisplayName("Creates default administrator with encoded env password when missing and configured")
    void createsAdminWhenConfiguredAndMissing() {
        String configuredSecret = UUID.randomUUID().toString();
        when(studentRepository.findByEmail("admin@college.edu")).thenReturn(Optional.empty());
        when(studentRepository.save(any(Student.class))).thenAnswer(inv -> {
            Student s = inv.getArgument(0);
            s.setId(99L);
            return s;
        });
        ReflectionTestUtils.setField(adminInitializer, "defaultAdminPassword", configuredSecret);

        adminInitializer.run();

        verify(studentRepository, times(1)).save(argThat(admin ->
                "admin@college.edu".equals(admin.getEmail()) &&
                "ROLE_ADMIN".equals(admin.getRole()) &&
                passwordEncoder.matches(configuredSecret, admin.getPasswordHash())
        ));
    }
}
