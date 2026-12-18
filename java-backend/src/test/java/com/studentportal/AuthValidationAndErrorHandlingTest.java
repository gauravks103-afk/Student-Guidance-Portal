package com.studentportal;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.studentportal.exception.GlobalExceptionHandler;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import java.util.Map;

import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.not;
import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@TestPropertySource(properties = {
        "spring.jpa.hibernate.ddl-auto=validate"
})
@Transactional
public class AuthValidationAndErrorHandlingTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private GlobalExceptionHandler globalExceptionHandler;

    @Test
    @DisplayName("Duplicate email returns 409 Conflict while password mismatch returns 400 Bad Request")
    void testDuplicateEmail409AndPasswordMismatch400() throws Exception {
        String validBody = objectMapper.writeValueAsString(Map.of(
                "fullName", "QA Validation Student",
                "email", "qa.validation.unique@college.edu",
                "password", "ValidPass@123",
                "confirmPassword", "ValidPass@123",
                "phone", "+91 98765 43210",
                "course", "B.Tech",
                "branch", "Computer Science",
                "semester", "4th"
        ));

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(validBody))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true));

        // Duplicate email -> 409 Conflict
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(validBody))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message", containsString("already exists")));

        // Password mismatch -> 400 Bad Request (NOT 409)
        String mismatchBody = objectMapper.writeValueAsString(Map.of(
                "fullName", "Mismatch Student",
                "email", "qa.mismatch.unique@college.edu",
                "password", "ValidPass@123",
                "confirmPassword", "DifferentPass@123",
                "phone", "+1 (555) 123-4567",
                "course", "B.Tech",
                "branch", "Computer Science",
                "semester", "4th"
        ));
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(mismatchBody))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message", containsString("Passwords do not match")));
    }

    @Test
    @DisplayName("Aligned phone, email, and DB length validation rejects invalid payloads with 400")
    void testAlignedPhoneEmailAndLengthValidation() throws Exception {
        // Invalid phone with dashes only
        String dashPhone = objectMapper.writeValueAsString(Map.of(
                "fullName", "Bad Phone",
                "email", "bad.phone@college.edu",
                "password", "ValidPass@123",
                "confirmPassword", "ValidPass@123",
                "phone", "12345-----",
                "course", "B.Tech",
                "branch", "Computer Science",
                "semester", "2nd"
        ));
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(dashPhone))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.phone", containsString("10 to 15 digits")));

        // Email missing TLD dot
        String noDotEmail = objectMapper.writeValueAsString(Map.of(
                "fullName", "Bad Email",
                "email", "student@localhost",
                "password", "ValidPass@123",
                "confirmPassword", "ValidPass@123",
                "phone", "9876543210",
                "course", "B.Tech",
                "branch", "Computer Science",
                "semester", "2nd"
        ));
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(noDotEmail))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.email", containsString("valid email")));

        // Oversized fullName (>150 chars) and password (>72 chars)
        String oversized = objectMapper.writeValueAsString(Map.of(
                "fullName", "A".repeat(151),
                "email", "oversized@college.edu",
                "password", "P".repeat(73),
                "confirmPassword", "P".repeat(73),
                "phone", "9876543210",
                "course", "B.Tech",
                "branch", "Computer Science",
                "semester", "2nd"
        ));
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(oversized))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.fullName", containsString("150")))
                .andExpect(jsonPath("$.errors.password", containsString("72")));

        // Valid international phone format succeeds
        String intlPhone = objectMapper.writeValueAsString(Map.of(
                "fullName", "Intl Phone Student",
                "email", "intl.phone@college.edu",
                "password", "ValidPass@123",
                "confirmPassword", "ValidPass@123",
                "phone", "+1 (555) 123-4567",
                "course", "B.Tech",
                "branch", "Computer Science",
                "semester", "3rd"
        ));
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(intlPhone))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.student.passwordHash").doesNotExist())
                .andExpect(jsonPath("$.message", not(containsString("password"))));
    }

    @Test
    @DisplayName("GlobalExceptionHandler sanitizes database constraint and unexpected errors while rethrowing security errors")
    void testGlobalExceptionHandlerSanitization() {
        DataIntegrityViolationException duplicateEmailEx = new DataIntegrityViolationException(
                "SQL", new RuntimeException("Duplicate entry 'secret@x.com' for key 'students.uk_students_email'")
        );
        ResponseEntity<Map<String, Object>> dupResp = globalExceptionHandler.handleDataIntegrityViolation(duplicateEmailEx);
        assertEquals(HttpStatus.CONFLICT, dupResp.getStatusCode());
        assertFalse(dupResp.getBody().get("message").toString().contains("uk_students_email"));
        assertFalse(dupResp.getBody().get("message").toString().contains("secret@x.com"));

        DataIntegrityViolationException otherConstraintEx = new DataIntegrityViolationException(
                "SQL", new RuntimeException("Data truncation: Column 'branch' too long in SQL statement")
        );
        ResponseEntity<Map<String, Object>> otherResp = globalExceptionHandler.handleDataIntegrityViolation(otherConstraintEx);
        assertEquals(HttpStatus.BAD_REQUEST, otherResp.getStatusCode());
        assertFalse(otherResp.getBody().get("message").toString().contains("SQL"));

        ResponseEntity<Map<String, Object>> unexpectedResp = globalExceptionHandler.handleUnexpectedException(
                new RuntimeException("INTERNAL_SECRET_DO_NOT_LEAK")
        );
        assertEquals(HttpStatus.INTERNAL_SERVER_ERROR, unexpectedResp.getStatusCode());
        assertFalse(unexpectedResp.getBody().get("message").toString().contains("INTERNAL_SECRET_DO_NOT_LEAK"));

        assertThrows(AccessDeniedException.class, () ->
                globalExceptionHandler.handleUnexpectedException(new AccessDeniedException("Forbidden"))
        );
    }
}
