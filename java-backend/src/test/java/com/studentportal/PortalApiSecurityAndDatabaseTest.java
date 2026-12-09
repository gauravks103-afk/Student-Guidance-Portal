package com.studentportal;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.studentportal.entity.Student;
import com.studentportal.entity.StudentProfile;
import com.studentportal.repository.StudentRepository;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.transaction.annotation.Transactional;

import java.util.Map;
import java.util.UUID;

import static org.hamcrest.Matchers.*;
import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@TestPropertySource(properties = {
        "spring.jpa.hibernate.ddl-auto=validate"
})
@Transactional
public class PortalApiSecurityAndDatabaseTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Test
    @DisplayName("Public catalog and resource endpoints should return normalized database records")
    void testPublicCatalogEndpoints() throws Exception {
        mockMvc.perform(get("/api/courses"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", not(empty())))
                .andExpect(jsonPath("$[*].code", hasItem("B.Tech")));

        mockMvc.perform(get("/api/courses/branches"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", not(empty())))
                .andExpect(jsonPath("$[*].name", hasItem("Computer Science")));

        mockMvc.perform(get("/api/careers"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", not(empty())));

        mockMvc.perform(get("/api/resources"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", not(empty())))
                .andExpect(jsonPath("$[0].category", not(emptyString())));
    }

    @Test
    @DisplayName("Protected endpoints should enforce JWT authentication and RBAC while hiding passwordHash")
    void testStudentAuthLifecycleAndAdminRbac() throws Exception {
        // 1. Unauthenticated requests blocked with 401
        mockMvc.perform(get("/api/students/me")).andExpect(status().isUnauthorized());
        mockMvc.perform(get("/api/admin/dashboard/stats")).andExpect(status().isUnauthorized());

        // 2. Register new student
        String registerPayload = """
                {
                  "fullName": "HTTP Test Student",
                  "email": "http.test.student@college.edu",
                  "password": "Password@123",
                  "confirmPassword": "Password@123",
                  "phone": "9876543210",
                  "course": "BCA",
                  "branch": "Computer Applications",
                  "semester": "4th"
                }
                """;

        MvcResult regResult = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(registerPayload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.token", not(emptyString())))
                .andExpect(jsonPath("$.student.role").value("ROLE_STUDENT"))
                .andExpect(jsonPath("$.student.course").value("BCA"))
                .andExpect(jsonPath("$.student.branch").value("Computer Applications"))
                .andExpect(jsonPath("$.student.passwordHash").doesNotExist())
                .andReturn();

        JsonNode regJson = objectMapper.readTree(regResult.getResponse().getContentAsString());
        String studentToken = regJson.get("token").asText();
        long studentId = regJson.get("student").get("id").asLong();

        // 3. Login with created credentials
        String loginPayload = """
                {
                  "email": "http.test.student@college.edu",
                  "password": "Password@123"
                }
                """;
        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(loginPayload))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.student.email").value("http.test.student@college.edu"))
                .andExpect(jsonPath("$.student.passwordHash").doesNotExist());

        // 4. Update own profile (/api/students/me) including normalized profile & skills
        String updateProfilePayload = """
                {
                  "name": "HTTP Test Updated",
                  "course": "MCA",
                  "branch": "Data Science",
                  "semester": "2nd",
                  "location": "Hyderabad, India",
                  "college": "IIIT Hyderabad",
                  "gpa": "9.3 / 10.0",
                  "skills": "Python, SQL",
                  "careerGoal": "Data Analytics"
                }
                """;
        mockMvc.perform(put("/api/students/me")
                        .header("Authorization", "Bearer " + studentToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(updateProfilePayload))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.course").value("MCA"))
                .andExpect(jsonPath("$.branch").value("Data Science"))
                .andExpect(jsonPath("$.location").value("Hyderabad, India"))
                .andExpect(jsonPath("$.gpa").value("9.3 / 10.0"));

        // 5. Add, update proficiency, list, and delete normalized skills
        MvcResult skillAdd = mockMvc.perform(post("/api/students/" + studentId + "/skills")
                        .header("Authorization", "Bearer " + studentToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"skillName\":\"Docker\",\"category\":\"Cloud & DevOps\",\"proficiencyLevel\":\"Intermediate\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.skillName").value("Docker"))
                .andReturn();
        long skillId = objectMapper.readTree(skillAdd.getResponse().getContentAsString()).get("id").asLong();

        mockMvc.perform(put("/api/students/" + studentId + "/skills/" + skillId)
                        .header("Authorization", "Bearer " + studentToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"skillName\":\"Docker\",\"proficiencyLevel\":\"Advanced\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.proficiencyLevel").value("Advanced"));

        mockMvc.perform(delete("/api/students/" + studentId + "/skills/" + skillId)
                        .header("Authorization", "Bearer " + studentToken))
                .andExpect(status().isOk());

        // 6. Save & retrieve quiz result and career recommendations
        mockMvc.perform(post("/api/careers/quiz-results")
                        .header("Authorization", "Bearer " + studentToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"primaryCareerMatch\":\"Data Analytics\",\"matchPercentage\":95,\"secondaryMatches\":\"[\\\"AI & ML\\\"]\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.matchPercentage").value(95));

        mockMvc.perform(get("/api/careers/quiz-results/me")
                        .header("Authorization", "Bearer " + studentToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].primaryCareerMatch").value("Data Analytics"));

        mockMvc.perform(get("/api/careers/recommendations")
                        .header("Authorization", "Bearer " + studentToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", not(empty())));

        // 7. Resource CRUD (create, update, delete) requires authentication
        mockMvc.perform(post("/api/resources")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"Unauth\",\"description\":\"Blocked\",\"category\":\"Database\",\"url\":\"https://example.com\"}"))
                .andExpect(status().isUnauthorized());

        MvcResult resAdd = mockMvc.perform(post("/api/resources")
                        .header("Authorization", "Bearer " + studentToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"Spring Data JPA Docs\",\"description\":\"Official JPA reference\",\"category\":\"Database\",\"url\":\"https://spring.io/projects/spring-data-jpa\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.category").value("Database"))
                .andReturn();
        long resourceId = objectMapper.readTree(resAdd.getResponse().getContentAsString()).get("id").asLong();

        mockMvc.perform(put("/api/resources/" + resourceId)
                        .header("Authorization", "Bearer " + studentToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"Spring Data JPA Docs Updated\",\"description\":\"Official JPA guide\",\"category\":\"Database\",\"url\":\"https://spring.io/projects/spring-data-jpa\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title").value("Spring Data JPA Docs Updated"));

        mockMvc.perform(delete("/api/resources/" + resourceId)
                        .header("Authorization", "Bearer " + studentToken))
                .andExpect(status().isOk());

        // 7. Student role strictly blocked from Admin endpoints & another student's skills
        mockMvc.perform(get("/api/admin/dashboard/stats")
                        .header("Authorization", "Bearer " + studentToken))
                .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/students")
                        .header("Authorization", "Bearer " + studentToken))
                .andExpect(status().isForbidden());

        mockMvc.perform(delete("/api/students/" + studentId)
                        .header("Authorization", "Bearer " + studentToken))
                .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/students/" + (studentId + 999) + "/skills")
                        .header("Authorization", "Bearer " + studentToken))
                .andExpect(status().isForbidden());

        // 8. Isolated test admin login & dashboard stats verification (rolled back by @Transactional)
        String testAdminEmail = "rbac.test.admin@college.edu";
        String testAdminCredential = UUID.randomUUID().toString();
        Student testAdmin = new Student();
        testAdmin.setName("RBAC Test Administrator");
        testAdmin.setEmail(testAdminEmail);
        testAdmin.setRole("ROLE_ADMIN");
        testAdmin.setSemester("Staff");
        testAdmin.setPasswordHash(passwordEncoder.encode(testAdminCredential));
        testAdmin.setProfile(new StudentProfile(testAdmin));
        studentRepository.save(testAdmin);

        String adminLoginBody = objectMapper.writeValueAsString(Map.of(
                "email", testAdminEmail,
                "password", testAdminCredential
        ));

        MvcResult adminLogin = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(adminLoginBody))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.student.role").value("ROLE_ADMIN"))
                .andReturn();
        String adminToken = objectMapper.readTree(adminLogin.getResponse().getContentAsString()).get("token").asText();
        assertNotNull(adminToken);

        mockMvc.perform(get("/api/admin/dashboard/stats")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalStudents", greaterThanOrEqualTo(1)))
                .andExpect(jsonPath("$.totalAdmins", greaterThanOrEqualTo(1)))
                .andExpect(jsonPath("$.studentsByCourse").isMap())
                .andExpect(jsonPath("$.studentsByBranch").isMap());

        mockMvc.perform(get("/api/admin/students")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[*].passwordHash").doesNotExist());
    }
}
