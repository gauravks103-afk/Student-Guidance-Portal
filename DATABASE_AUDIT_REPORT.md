# Complete Database Implementation Audit Report — Student Guidance Portal

**Audit Timestamp:** 2026-12-04 00:52 IST
**Database Engine:** MySQL `8.4.13` (`student_guidance`, charset `utf8mb4`, collation `utf8mb4_unicode_ci`)
**Backend Stack:** Java 21 (source/target) on JVM `26.0.1`, Spring Boot `3.4.2`, Hibernate ORM `6.6.5.Final`, Spring Security 6 + JWT (`jjwt 0.12.6`), BCrypt
**Frontend Stack:** React `19.3.1` + Vite `8.3.8`

---

## Executive Summary & Overall Status Matrix

| Audit Area | Status | Notes |
| --- | --- | --- |
| 1. MySQL Database `student_guidance` Connection & Charset | **PASSED** | MySQL `8.4.13`, `utf8mb4` / `utf8mb4_unicode_ci` verified via CLI & HikariCP |
| 2. All 12 Expected Tables Present (`SHOW TABLES`) | **PASSED** | All 12 normalized tables verified |
| 3. Columns, PKs, FKs, Unique Constraints & Indexes | **PASSED** | Verified via `SHOW CREATE TABLE` and `information_schema` |
| 4. Existing Student & Portal Data Preservation | **PASSED** | All 4 users (`id=1,2,14,17`), 2 profiles, 18 resources, 1 quiz result preserved |
| 5. Backup File Verification (`student_guidance_backup.sql`) | **PASSED** | 23,774 bytes containing pre-migration `CREATE TABLE` + `INSERT INTO` dumps |
| 6. Migration Application (`migrate_existing_schema.sql`) | **PASSED** | Schema matches target 3NF state; legacy duplicated columns removed |
| 7. Java Entity-to-Table & Hibernate `ddl-auto=validate` | **PASSED** | Passed strictly under `spring.jpa.hibernate.ddl-auto=validate` |
| 8. JPA Relationships (`1:1`, `M:1`, `1:N`, `M:N`) | **PASSED** | All `@EntityGraph`, `@JoinColumn`, `@JoinTable` mappings validated |
| 9. Repositories, Services & Controllers Alignment | **PASSED** | 10 repositories, 7 domain services + `StudentMapper`, 7 REST controllers |
| 10. Backend Maven Clean vs Incremental Build | **PARTIAL / ISSUE** | `mvn compile test package` **PASSED**; `mvn clean` **FAILED** on OneDrive lock inside `target/` |
| 11. Registration, Login & Profile Update APIs | **PASSED** | Verified via both `MockMvc` and live HTTP server (`localhost:8080`) |
| 12. JWT Auth & Role-Based Authorization (`ROLE_ADMIN`/`ROLE_STUDENT`) | **PASSED** | `401 Unauthorized` & `403 Forbidden` verified cleanly |
| 13. Admin Dashboard & Student Directory APIs | **PASSED** | `/api/admin/dashboard/stats` & `/api/admin/students` verified (`200 OK`) |
| 14. Password Hash Protection in API Responses | **PASSED** | `passwordHash` absent from all tested HTTP & MockMvc JSON responses |
| 15. React API Contract Compatibility & Frontend Build | **PASSED** | Frontend ESLint (`0` errors) + `vite build` **PASSED**; payload contracts verified |
| 16. Duplicate, Orphan & Broken Foreign Key Checks | **PASSED** | 17 integrity queries executed against MySQL — all returned `0` issues |
| Live Browser UI E2E Session & Live Google OIDC Token | **NOT TESTED** | Not executed in a live browser UI or against Google OIDC public keys |

---

## 1. MySQL Database & All 12 Table Structures

Observed directly via `SHOW DATABASES`, `SHOW TABLES`, and `SHOW CREATE TABLE` on `student_guidance`:

| # | Table | Primary Key | Key Columns | Unique Constraints | Indexes |
| --- | --- | --- | --- | --- | --- |
| 1 | `courses` | `id` (`bigint`) | `code` (`varchar(30) NOT NULL`), `name` (`varchar(150) NOT NULL`), `degree_level`, `duration_years`, `total_semesters`, `description`, `is_active`, `created_at`, `updated_at` | `uk_courses_code` (`code`) | `idx_courses_degree_level` |
| 2 | `branches` | `id` (`bigint`) | `code` (`varchar(30)`), `name` (`varchar(150) NOT NULL`), `description`, `is_active`, `created_at`, `updated_at` | `uk_branches_name` (`name`), `uk_branches_code` (`code`) | PK + unique indexes |
| 3 | `course_branches` | `id` (`bigint`) | `course_id` (`bigint NOT NULL`), `branch_id` (`bigint NOT NULL`) | `uk_course_branches_pair` (`course_id`, `branch_id`) | `idx_course_branches_course_id`, `idx_course_branches_branch_id` |
| 4 | `career_paths` | `id` (`bigint`) | `slug` (`varchar(80) NOT NULL`), `title` (`varchar(150) NOT NULL`), `category`, `icon`, `description`, `salary_outlook`, `roadmap`, timestamps | `uk_career_paths_slug` (`slug`), `uk_career_paths_title` (`title`) | `idx_career_paths_category` |
| 5 | `skills` | `id` (`bigint`) | `name` (`varchar(100) NOT NULL`), `category`, `description`, timestamps | `uk_skills_name` (`name`) | `idx_skills_category` |
| 6 | `career_path_skills` | `id` (`bigint`) | `career_path_id` (`bigint NOT NULL`), `skill_id` (`bigint NOT NULL`), `importance` (`varchar(30) NOT NULL`) | `uk_career_path_skills_pair` (`career_path_id`, `skill_id`) | `idx_career_path_skills_career_id`, `idx_career_path_skills_skill_id` |
| 7 | `students` | `id` (`bigint`) | `name` (`NOT NULL`), `email` (`NOT NULL`), `phone`, `usn`, `password_hash` (`NOT NULL`), `role` (`NOT NULL`), `course_id`, `branch_id`, `semester`, `target_career_id`, `career_goal`, `created_at`, `updated_at` | `uk_students_email` (`email`), `uk_students_usn` (`usn`) | `idx_students_role`, `idx_students_course_id`, `idx_students_branch_id`, `idx_students_target_career_id`, `idx_students_created_at` |
| 8 | `student_profiles` | `id` (`bigint`) | `student_id` (`bigint NOT NULL`), `location`, `bio`, `college`, `roll_number`, `gpa`, `avatar` (`NOT NULL`), `hobbies`, `linkedin_url`, `github_url`, timestamps | `uk_student_profiles_student_id` (`student_id`) | Unique FK index on `student_id` |
| 9 | `student_skills` | `id` (`bigint`) | `student_id` (`bigint NOT NULL`), `skill_id` (`bigint NOT NULL`), `proficiency_level` (`NOT NULL`), timestamps | `uk_student_skills_student_skill` (`student_id`, `skill_id`) | `idx_student_skills_student_id`, `idx_student_skills_skill_id` |
| 10 | `resource_categories` | `id` (`bigint`) | `name` (`varchar(100) NOT NULL`), `slug` (`varchar(100) NOT NULL`), `description`, `created_at` | `uk_resource_categories_name` (`name`), `uk_resource_categories_slug` (`slug`) | PK + unique indexes |
| 11 | `resources` | `id` (`bigint`) | `title`, `description`, `url` (`varchar(512) NOT NULL`), `category_id` (`bigint NOT NULL`), `course_id`, `career_path_id`, `resource_type`, `difficulty_level`, timestamps | PK | `idx_resources_title`, `idx_resources_category_id`, `idx_resources_course_id`, `idx_resources_career_path_id` |
| 12 | `quiz_results` | `id` (`bigint`) | `student_id` (`bigint NOT NULL`), `career_path_id`, `primary_career_match`, `match_percentage`, `secondary_matches`, `taken_at` | PK | `idx_quiz_results_student_id`, `idx_quiz_results_career_path_id`, `idx_quiz_results_taken_at` |

---

## 2. Database Foreign Key Relationships

Verified via `information_schema.REFERENTIAL_CONSTRAINTS` (all 15 foreign keys):

| Table | Constraint Name | Column | Referenced Table (`id`) | `ON DELETE` Rule |
| --- | --- | --- | --- | --- |
| `students` | `fk_students_course` | `course_id` | `courses` | `SET NULL` |
| `students` | `fk_students_branch` | `branch_id` | `branches` | `SET NULL` |
| `students` | `fk_students_target_career` | `target_career_id` | `career_paths` | `SET NULL` |
| `student_profiles` | `fk_student_profiles_student` | `student_id` | `students` | `CASCADE` |
| `student_skills` | `fk_student_skills_student` | `student_id` | `students` | `CASCADE` |
| `student_skills` | `fk_student_skills_skill` | `skill_id` | `skills` | `RESTRICT` |
| `quiz_results` | `fk_quiz_results_student` | `student_id` | `students` | `CASCADE` |
| `quiz_results` | `fk_quiz_results_career_path` | `career_path_id` | `career_paths` | `SET NULL` |
| `course_branches` | `fk_course_branches_course` | `course_id` | `courses` | `CASCADE` |
| `course_branches` | `fk_course_branches_branch` | `branch_id` | `branches` | `CASCADE` |
| `career_path_skills` | `fk_career_path_skills_career` | `career_path_id` | `career_paths` | `CASCADE` |
| `career_path_skills` | `fk_career_path_skills_skill` | `skill_id` | `skills` | `CASCADE` |
| `resources` | `fk_resources_category` | `category_id` | `resource_categories` | `RESTRICT` |
| `resources` | `fk_resources_course` | `course_id` | `courses` | `SET NULL` |
| `resources` | `fk_resources_career_path` | `career_path_id` | `career_paths` | `SET NULL` |

---

## 3. Backup, Migration & Data Preservation Audit

- **Backup Status (`PASSED`)**: A pre-migration SQL backup (`student_guidance_backup.sql`, `23,774` bytes, archived locally outside the Git repository) contains complete `CREATE TABLE` definitions and `INSERT INTO` row dumps for the pre-migration `quiz_results`, `resources`, `student_profiles`, `student_skills`, and `students` tables.
- **Migration Status (`PASSED`)**: [migrate_existing_schema.sql](java-backend/src/main/resources/db/migrate_existing_schema.sql) was verified applied against `student_guidance`:
  - Legacy `INT` primary/foreign keys migrated to `BIGINT`.
  - Redundant text columns removed (`students.full_name`, `students.course`, `students.branch`, `students.skills`; `student_skills.skill_name`, `student_skills.category`; `resources.category`; duplicated columns on `student_profiles`).
  - Normalized lookup catalogs seeded (`7` courses, `10` branches, `26` skills, `8` career paths, `8` resource categories).
- **Existing Data Preservation (`PASSED`)**:
  - `students` (`4` rows preserved at audit time): ID `1` (`test.student@example.com`, `B.Tech` / `Computer Science`), ID `2` (`priya.sharma@college.edu`, `B.E.` / `Computer Science & Engineering`), ID `14` (`admin@college.edu`, `ROLE_ADMIN`), ID `17` (registered student account, personal email redacted, `B.Tech` / `Computer Science`). All password hashes begin with valid BCrypt prefix `$2a$10$`.
  - `student_profiles` (`2` rows preserved for student IDs `1` and `2`, emoji avatars cleaned to UTF-8).
  - `student_skills` (`4` valid normalized rows: ID `1` has `Java Programming`; ID `17` has `Java`, `React`, `Spring Boot`; 2 orphaned rows referencing nonexistent students `7` and `11` were removed during normalization).
  - `resources` (`18` rows preserved and linked to `resource_categories`).
  - `quiz_results` (`1` row preserved for student `1`, linked to `career_path_id=4`).
- **Integrity SQL Audit (`PASSED`)**: Executed 17 SQL checks across duplicate keys (`dup_emails`, `dup_usn`, `dup_courses`, `dup_branches`, `dup_skills`, `dup_student_skills`) and orphan/broken FKs (`orphan_student_profiles`, `orphan_student_skills_student`, `orphan_student_skills_skill`, `orphan_quiz_student`, `orphan_quiz_career`, `broken_student_course_fk`, `broken_student_branch_fk`, `broken_student_career_fk`, `orphan_resource_category`, `broken_course_branches`, `broken_career_path_skills`). Every check returned `0` issues.

---

## 4. Backend Build, JPA Mappings & Automated Test Results

### JPA Entities, Repositories & Services Audit (`PASSED`)
- All 11 JPA entities map cleanly to the 12 MySQL tables (including M:N join table `course_branches` via `Course.branches`).
- Strict Hibernate schema validation (`spring.jpa.hibernate.ddl-auto=validate`) passed without schema errors in both `DatabaseIntegrationTest` and `PortalApiSecurityAndDatabaseTest`.
- All 10 `@Repository` interfaces and 8 `@Service` / mapper classes (`AcademicCatalogService`, `StudentMapper`, `AuthService`, `StudentService`, `StudentSkillService`, `AdminService`, `ResourceService`, `CareerGuidanceService`) use the normalized entities cleanly inside `@Transactional` boundaries (`spring.jpa.open-in-view=false`).

### Backend Build & JUnit / MockMvc Execution
- `mvn clean test -f java-backend/pom.xml`: **FAILED** (`maven-clean-plugin:3.4.0` failed deleting locked directory `java-backend/target/test-classes/com/studentportal/service` under OneDrive on Windows).
- `mvn compile test package -f java-backend/pom.xml`: **PASSED** (0 compilation errors across main & test sources; produced `java-backend/target/java-backend-0.0.1-SNAPSHOT.jar`):
  - `DatabaseIntegrationTest`: **2/2 PASSED** (`testNormalizedCatalogsSeeded`, `testRelationalStudentLifecycle`)
  - `PortalApiSecurityAndDatabaseTest`: **2/2 PASSED** (`testPublicCatalogEndpoints`, `testStudentAuthLifecycleAndAdminRbac`)
  - `AuthServiceGoogleTest`: **3/3 PASSED** (mocked/stubbed unit tests)
  - Total: **7 tests run, 0 failures, 0 errors, 0 skipped**.

---

## 5. Live HTTP API, Security & Frontend Contract Verification

### Live Spring Boot HTTP Probes (`localhost:8080`, `PASSED`)
Started packaged Spring Boot JAR against `student_guidance` and verified live HTTP responses:
- `GET /api/courses` → `200 OK`, returned `7` courses (`B.E.` first alphabetically).
- `GET /api/resources` → `200 OK`, returned `18` resources with `category` field intact.
- `POST /api/auth/register` → `201 Created`, role assigned strictly `ROLE_STUDENT`, JWT returned, `passwordHash` absent from response JSON.
- `POST /api/auth/login` → `200 OK`, BCrypt login succeeded, `passwordHash` absent from response JSON.
- `GET /api/students/me` & `PUT /api/students/me` → `200 OK`, updated `course="M.Tech"`, `branch="Data Science"`, `gpa="9.5 / 10.0"`.
- Security / RBAC:
  - Unauthenticated `GET /api/students/me` → `401 Unauthorized`.
  - Student JWT calling `GET /api/admin/dashboard/stats` → `403 Forbidden`.
  - Student JWT calling `GET /api/students` → `403 Forbidden`.
- Admin Endpoints (`admin@college.edu`):
  - `GET /api/admin/dashboard/stats` → `200 OK` (`totalStudents=4` during probe, `totalAdmins=1`).
  - `GET /api/admin/students` → `200 OK`, `passwordHash` absent from array JSON.
  - `DELETE /api/admin/students/26` (cleanup of live probe student) → `200 OK`, confirmed `students` returned cleanly to 4 rows.

### React Frontend Verification & API Contracts (`PASSED` static/build; Browser E2E `NOT TESTED`)
- Verified `frontend/src/services/authService.js`, `studentService.js`, `skillService.js`, `resourceService.js`, and `adminService.js` endpoints & response shapes align with Spring Boot DTOs (`StudentResponse`, `StudentSkillResponse`, `ResourceResponse`, `AdminDashboardStats`).
- `npm.cmd --prefix frontend run lint` → **PASSED** (`0` ESLint errors).
- `npm.cmd --prefix frontend run build` → **PASSED** (Vite production bundle built cleanly in `1.27s`).

---

## 6. Failed Tests, Not Tested Scope & Remaining Issues

### Failed Items
1. **`mvn clean` directory deletion lock (`FAILED`)**: `maven-clean-plugin` could not delete `target/test-classes/com/studentportal/service` due to Windows/OneDrive file locking during cleanup. Incremental build/test/package (`mvn compile test package`) succeeded.

### Explicitly `NOT TESTED` Items
1. **Interactive Browser E2E UI Flows (`NOT TESTED`)**: React UI components were verified via ESLint, Vite build, and static payload inspection, not via live Playwright/Selenium browser click-through connected to localhost:5173 → 8080.
2. **Resource & Admin Mutation Live HTTP (`POST/PUT/DELETE /api/resources`, `POST /api/students`, `PUT /api/admin/students/{id}`) (`NOT TESTED` in live HTTP probe)**: Service-level reads and student/skill/quiz MockMvc writes passed; live HTTP mutation calls for resources/admin create were not executed directly against `localhost:8080`.
3. **Real Google OIDC Sign-In (`POST /api/auth/google` with live Google token & React Google button) (`NOT TESTED`)**: Unit tests (`AuthServiceGoogleTest`) passed using stubs; live token verification against `accounts.google.com` and React login UI wiring have not been completed/tested.

### Security & Operational Observations (Recommendations)
1. **Mock Google Token Backdoor in `GoogleTokenVerifierService.java`**: Currently accepts strings prefixed with `"mock-google-token:"`. **Remove or gate behind a non-production Spring `@Profile("dev")`** before deploying beyond local testing.
2. **Resource Write Endpoints Authorization**: `POST /api/resources`, `PUT /api/resources/{id}`, and `DELETE /api/resources/{id}` currently allow any authenticated student (to support the UI's "Contribute Resource" modal). Consider restricting `PUT`/`DELETE` to `ROLE_ADMIN` if student edits should not be permitted.
3. **Environment Secrets**: Sensitive configuration values (`DB_PASSWORD`, `JWT_SECRET`, `GOOGLE_CLIENT_SECRET`, and optional `ADMIN_DEFAULT_PASSWORD`) are loaded exclusively via environment variables in [application.properties](java-backend/src/main/resources/application.properties) with no hardcoded secret fallbacks (`DB_USERNAME` defaults locally to `root` when unset); supply explicit environment variables or an untracked `.env` file in all environments.
4. **Legacy Node Folder**: An unused legacy `backend/` Node/Express directory from early project phases still exists locally (excluded from Git via `.gitignore`) and should remain stopped (do not run against the refactored MySQL schema, whose column list has changed).
