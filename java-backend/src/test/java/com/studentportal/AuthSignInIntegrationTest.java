package com.studentportal;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.studentportal.entity.Student;
import com.studentportal.entity.StudentProfile;
import com.studentportal.repository.StudentRepository;
import com.studentportal.security.JwtUtils;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.transaction.annotation.Transactional;

import java.util.Map;
import java.util.UUID;

import static org.hamcrest.Matchers.*;
import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@TestPropertySource(properties = {
        "spring.jpa.hibernate.ddl-auto=validate"
})
@Transactional
public class AuthSignInIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private JwtUtils jwtUtils;

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Value("${app.jwt.secret}")
    private String jwtSecret;

    private Student saveIsolatedTestUser(String email, String role, String rawSecretInput) {
        Student user = new Student();
        user.setName("ROLE_ADMIN".equals(role) ? "Isolated Test Admin" : "Isolated Test Student");
        user.setEmail(email);
        user.setRole(role);
        user.setSemester("ROLE_ADMIN".equals(role) ? "Staff" : "4th");
        user.setPasswordHash(passwordEncoder.encode(rawSecretInput));
        user.setProfile(new StudentProfile(user));
        return studentRepository.save(user);
    }

    @Test
    @DisplayName("Sign-in succeeds with BCrypt verification, case-insensitive email, JWT claims, and /me access")
    void testValidStudentLoginAndJwtProtectedAccess() throws Exception {
        String registerPayload = """
                {
                  "fullName": "SignIn Verify Student",
                  "email": "SignIn.Verify@College.EDU",
                  "password": "ValidPass@2026",
                  "confirmPassword": "ValidPass@2026",
                  "phone": "9876543210",
                  "course": "B.Tech",
                  "branch": "Computer Science",
                  "semester": "5th"
                }
                """;

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(registerPayload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.student.email").value("signin.verify@college.edu"))
                .andExpect(jsonPath("$.student.role").value("ROLE_STUDENT"));

        String loginPayload = """
                {
                  "email": "  SIGNIN.VERIFY@college.edu  ",
                  "password": "ValidPass@2026"
                }
                """;

        MvcResult loginResult = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(loginPayload))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.message").value("Login successful!"))
                .andExpect(jsonPath("$.tokenType").value("Bearer"))
                .andExpect(jsonPath("$.token", not(emptyString())))
                .andExpect(jsonPath("$.student.name").value("SignIn Verify Student"))
                .andExpect(jsonPath("$.student.email").value("signin.verify@college.edu"))
                .andExpect(jsonPath("$.student.role").value("ROLE_STUDENT"))
                .andExpect(jsonPath("$.student.passwordHash").doesNotExist())
                .andReturn();

        JsonNode json = objectMapper.readTree(loginResult.getResponse().getContentAsString());
        String token = json.get("token").asText();
        long studentId = json.get("student").get("id").asLong();

        assertTrue(jwtUtils.validateToken(token));
        assertEquals("signin.verify@college.edu", jwtUtils.getEmailFromToken(token));
        assertEquals(studentId, jwtUtils.getStudentIdFromToken(token));
        assertEquals("ROLE_STUDENT", jwtUtils.getRoleFromToken(token));

        mockMvc.perform(get("/api/students/me")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(studentId))
                .andExpect(jsonPath("$.email").value("signin.verify@college.edu"))
                .andExpect(jsonPath("$.role").value("ROLE_STUDENT"))
                .andExpect(jsonPath("$.passwordHash").doesNotExist());

        // Student cannot access admin routes
        mockMvc.perform(get("/api/admin/dashboard/stats")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("Sign-in rejects wrong password and unregistered email with 401")
    void testInvalidCredentialsRejected() throws Exception {
        String existingEmail = "wrongpass.check@college.edu";
        saveIsolatedTestUser(existingEmail, "ROLE_STUDENT", UUID.randomUUID().toString());

        String wrongCredentialPayload = objectMapper.writeValueAsString(Map.of(
                "email", existingEmail,
                "password", UUID.randomUUID().toString()
        ));
        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(wrongCredentialPayload))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.message").value("Invalid email or password"));

        String unknownUserPayload = objectMapper.writeValueAsString(Map.of(
                "email", "unregistered.user@college.edu",
                "password", UUID.randomUUID().toString()
        ));
        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(unknownUserPayload))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.message").value("Invalid email or password"));
    }

    @Test
    @DisplayName("Sign-in validation returns clear 400 Bad Request messages for empty or invalid inputs")
    void testValidationErrorsReturn400WithMessage() throws Exception {
        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"\",\"password\":\"\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.message", not(emptyString())));

        String invalidEmailPayload = objectMapper.writeValueAsString(Map.of(
                "email", "invalid-email",
                "password", UUID.randomUUID().toString()
        ));
        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(invalidEmailPayload))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.message", containsString("valid email")));

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{invalid json"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.message", not(emptyString())));
    }

    @Test
    @DisplayName("Isolated test admin signs in with ROLE_ADMIN and accesses Admin APIs while invalid/expired tokens are rejected")
    void testAdminSignInAndExpiredOrInvalidTokenRejection() throws Exception {
        String testAdminEmail = "isolated.test.admin@college.edu";
        String testAdminInput = UUID.randomUUID().toString();
        Student testAdmin = saveIsolatedTestUser(testAdminEmail, "ROLE_ADMIN", testAdminInput);

        String adminLoginBody = objectMapper.writeValueAsString(Map.of(
                "email", testAdminEmail,
                "password", testAdminInput
        ));

        MvcResult adminLogin = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(adminLoginBody))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.student.role").value("ROLE_ADMIN"))
                .andExpect(jsonPath("$.token", not(emptyString())))
                .andReturn();

        String adminToken = objectMapper.readTree(adminLogin.getResponse().getContentAsString())
                .get("token").asText();

        mockMvc.perform(get("/api/admin/dashboard/stats")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalAdmins", greaterThanOrEqualTo(1)));

        // Expired token rejected with 401
        JwtUtils expiredTokenGenerator = new JwtUtils();
        ReflectionTestUtils.setField(expiredTokenGenerator, "jwtSecret", jwtSecret);
        ReflectionTestUtils.setField(expiredTokenGenerator, "jwtExpirationMs", -5000L);
        String expiredToken = expiredTokenGenerator.generateToken(testAdminEmail, testAdmin.getId(), "ROLE_ADMIN");

        mockMvc.perform(get("/api/students/me")
                        .header("Authorization", "Bearer " + expiredToken))
                .andExpect(status().isUnauthorized());

        // Malformed / tampered token rejected with 401
        mockMvc.perform(get("/api/students/me")
                        .header("Authorization", "Bearer invalid.jwt.token"))
                .andExpect(status().isUnauthorized());

        mockMvc.perform(get("/api/students/me")
                        .header("Authorization", "Bearer " + adminToken + "tampered"))
                .andExpect(status().isUnauthorized());
    }
}
