package com.studentportal.service;

import com.studentportal.dto.StudentResponse;
import com.studentportal.entity.Branch;
import com.studentportal.entity.Course;
import com.studentportal.entity.Student;
import com.studentportal.repository.StudentRepository;
import com.studentportal.repository.StudentSkillRepository;
import com.studentportal.security.GoogleTokenVerifierService;
import com.studentportal.security.JwtUtils;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.Collections;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class AuthServiceGoogleTest {

    @Mock
    private StudentRepository studentRepository;

    @Mock
    private StudentSkillRepository studentSkillRepository;

    private PasswordEncoder passwordEncoder;
    private JwtUtils jwtUtils;
    private AuthService authService;
    private GoogleTokenVerifierService stubGoogleVerifier;
    private AcademicCatalogService stubCatalogService;

    @BeforeEach
    void setUp() {
        passwordEncoder = new BCryptPasswordEncoder();
        jwtUtils = new JwtUtils();
        byte[] keyBytes = new byte[64];
        new java.security.SecureRandom().nextBytes(keyBytes);
        String ephemeralTestKey = java.util.Base64.getEncoder().encodeToString(keyBytes);
        ReflectionTestUtils.setField(jwtUtils, "jwtSecret", ephemeralTestKey);
        ReflectionTestUtils.setField(jwtUtils, "jwtExpirationMs", 86400000L);

        stubGoogleVerifier = new GoogleTokenVerifierService() {
            @Override
            public GoogleUserInfo verifyToken(String idTokenString) {
                if ("invalid-token".equals(idTokenString)) {
                    throw new SecurityException("Invalid Google token");
                }
                if ("existing-token".equals(idTokenString)) {
                    return new GoogleUserInfo("google-456", "existing@college.edu", "Existing User", null);
                }
                return new GoogleUserInfo("google-123", "alex@college.edu", "Alex Rivera", null);
            }
        };

        Course btech = new Course("B.Tech", "Bachelor of Technology", "Undergraduate", 4, 8, null);
        btech.setId(1L);
        Branch cs = new Branch("CSE", "Computer Science", null);
        cs.setId(1L);

        stubCatalogService = new AcademicCatalogService(null, null, null, null, null) {
            @Override
            public Course resolveOrCreateCourse(String rawCourse) {
                return btech;
            }

            @Override
            public Branch resolveOrCreateBranch(String rawBranch, Course associatedCourse) {
                return cs;
            }

            @Override
            public void syncStudentSkillsFromSummary(Student student, String skillsSummary) {
                // No-op in isolated unit test
            }

            @Override
            public com.studentportal.entity.CareerPath resolveCareerPath(String careerGoal) {
                return null;
            }
        };

        StudentMapper studentMapper = new StudentMapper(studentSkillRepository);
        authService = new AuthService(
                studentRepository,
                passwordEncoder,
                jwtUtils,
                stubGoogleVerifier,
                stubCatalogService,
                studentMapper
        );
    }

    @Test
    @DisplayName("Should create new student with ROLE_STUDENT when signing in with Google for the first time")
    void testGoogleLoginNewStudent() {
        when(studentRepository.findByEmail("alex@college.edu")).thenReturn(Optional.empty());
        when(studentRepository.save(any(Student.class))).thenAnswer(inv -> {
            Student s = inv.getArgument(0);
            s.setId(101L);
            return s;
        });
        when(studentSkillRepository.findByStudentIdOrderByIdDesc(101L)).thenReturn(Collections.emptyList());

        AuthService.AuthResult result = authService.loginWithGoogle("valid-google-id-token");

        assertNotNull(result);
        assertTrue(jwtUtils.validateToken(result.getToken()));
        StudentResponse res = result.getStudent();
        assertEquals("alex@college.edu", res.getEmail());
        assertEquals("Alex Rivera", res.getName());
        assertEquals("ROLE_STUDENT", res.getRole());
        assertEquals("B.Tech", res.getCourse());
        assertEquals("Computer Science", res.getBranch());

        verify(studentRepository, times(1)).save(argThat(s ->
                s.getEmail().equals("alex@college.edu") &&
                s.getRole().equals("ROLE_STUDENT")
        ));
    }

    @Test
    @DisplayName("Should authenticate existing student and retain their existing role")
    void testGoogleLoginExistingStudent() {
        Student existingStudent = new Student();
        existingStudent.setId(50L);
        existingStudent.setName("Existing User");
        existingStudent.setEmail("existing@college.edu");
        existingStudent.setRole("ROLE_STUDENT");

        when(studentRepository.findByEmail("existing@college.edu")).thenReturn(Optional.of(existingStudent));
        when(studentSkillRepository.findByStudentIdOrderByIdDesc(50L)).thenReturn(Collections.emptyList());

        AuthService.AuthResult result = authService.loginWithGoogle("existing-token");

        assertNotNull(result);
        assertTrue(jwtUtils.validateToken(result.getToken()));
        assertEquals(50L, result.getStudent().getId());
        verify(studentRepository, never()).save(any(Student.class));
    }

    @Test
    @DisplayName("Should throw SecurityException when Google token verification fails")
    void testGoogleLoginInvalidToken() {
        assertThrows(SecurityException.class, () -> authService.loginWithGoogle("invalid-token"));
        verify(studentRepository, never()).findByEmail(anyString());
    }
}
