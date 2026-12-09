-- ============================================================================
-- Student Guidance Portal — Complete Normalized MySQL 8.4 Relational Schema
-- Database: student_guidance | Charset: utf8mb4 | Engine: InnoDB
-- ============================================================================

CREATE DATABASE IF NOT EXISTS student_guidance
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE student_guidance;

-- 1. COURSES (Academic Programs / Degrees)
CREATE TABLE IF NOT EXISTS courses (
    id BIGINT NOT NULL AUTO_INCREMENT,
    code VARCHAR(30) NOT NULL,
    name VARCHAR(150) NOT NULL,
    degree_level VARCHAR(50) NOT NULL DEFAULT 'Undergraduate',
    duration_years INT NOT NULL DEFAULT 4,
    total_semesters INT NOT NULL DEFAULT 8,
    description TEXT NULL,
    is_active TINYINT(1) NOT NULL DEFAULT 1,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uk_courses_code (code),
    KEY idx_courses_degree_level (degree_level)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. BRANCHES (Academic Departments / Specializations)
CREATE TABLE IF NOT EXISTS branches (
    id BIGINT NOT NULL AUTO_INCREMENT,
    code VARCHAR(30) NULL,
    name VARCHAR(150) NOT NULL,
    description VARCHAR(255) NULL,
    is_active TINYINT(1) NOT NULL DEFAULT 1,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uk_branches_name (name),
    UNIQUE KEY uk_branches_code (code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. COURSE_BRANCHES (Associative M:N mapping between Courses and Branches)
CREATE TABLE IF NOT EXISTS course_branches (
    id BIGINT NOT NULL AUTO_INCREMENT,
    course_id BIGINT NOT NULL,
    branch_id BIGINT NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uk_course_branches_pair (course_id, branch_id),
    KEY idx_course_branches_course_id (course_id),
    KEY idx_course_branches_branch_id (branch_id),
    CONSTRAINT fk_course_branches_course FOREIGN KEY (course_id) REFERENCES courses (id) ON DELETE CASCADE,
    CONSTRAINT fk_course_branches_branch FOREIGN KEY (branch_id) REFERENCES branches (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. CAREER_PATHS (Career Guidance Tracks & Roadmaps)
CREATE TABLE IF NOT EXISTS career_paths (
    id BIGINT NOT NULL AUTO_INCREMENT,
    slug VARCHAR(80) NOT NULL,
    title VARCHAR(150) NOT NULL,
    category VARCHAR(100) NOT NULL,
    icon VARCHAR(20) NULL,
    description TEXT NOT NULL,
    salary_outlook VARCHAR(100) NULL,
    roadmap TEXT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uk_career_paths_slug (slug),
    UNIQUE KEY uk_career_paths_title (title),
    KEY idx_career_paths_category (category)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. SKILLS (Normalized Master Catalog of Technical & Soft Skills)
CREATE TABLE IF NOT EXISTS skills (
    id BIGINT NOT NULL AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    category VARCHAR(80) NOT NULL DEFAULT 'Technical',
    description VARCHAR(255) NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uk_skills_name (name),
    KEY idx_skills_category (category)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. CAREER_PATH_SKILLS (M:N required skills for each career path)
CREATE TABLE IF NOT EXISTS career_path_skills (
    id BIGINT NOT NULL AUTO_INCREMENT,
    career_path_id BIGINT NOT NULL,
    skill_id BIGINT NOT NULL,
    importance VARCHAR(30) NOT NULL DEFAULT 'CORE',
    PRIMARY KEY (id),
    UNIQUE KEY uk_career_path_skills_pair (career_path_id, skill_id),
    KEY idx_career_path_skills_career_id (career_path_id),
    KEY idx_career_path_skills_skill_id (skill_id),
    CONSTRAINT fk_career_path_skills_career FOREIGN KEY (career_path_id) REFERENCES career_paths (id) ON DELETE CASCADE,
    CONSTRAINT fk_career_path_skills_skill FOREIGN KEY (skill_id) REFERENCES skills (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. STUDENTS (Core Identity, Security Credentials & Academic Placement)
CREATE TABLE IF NOT EXISTS students (
    id BIGINT NOT NULL AUTO_INCREMENT,
    name VARCHAR(150) NOT NULL,
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(30) NULL,
    usn VARCHAR(50) NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(40) NOT NULL DEFAULT 'ROLE_STUDENT',
    course_id BIGINT NULL,
    branch_id BIGINT NULL,
    semester VARCHAR(40) NULL,
    target_career_id BIGINT NULL,
    career_goal VARCHAR(255) NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uk_students_email (email),
    UNIQUE KEY uk_students_usn (usn),
    KEY idx_students_role (role),
    KEY idx_students_course_id (course_id),
    KEY idx_students_branch_id (branch_id),
    KEY idx_students_target_career_id (target_career_id),
    KEY idx_students_created_at (created_at),
    CONSTRAINT fk_students_course FOREIGN KEY (course_id) REFERENCES courses (id) ON DELETE SET NULL,
    CONSTRAINT fk_students_branch FOREIGN KEY (branch_id) REFERENCES branches (id) ON DELETE SET NULL,
    CONSTRAINT fk_students_target_career FOREIGN KEY (target_career_id) REFERENCES career_paths (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. STUDENT_PROFILES (1:1 Extended Student Profile Details)
CREATE TABLE IF NOT EXISTS student_profiles (
    id BIGINT NOT NULL AUTO_INCREMENT,
    student_id BIGINT NOT NULL,
    location VARCHAR(120) NULL,
    bio TEXT NULL,
    college VARCHAR(180) NULL,
    roll_number VARCHAR(50) NULL,
    gpa VARCHAR(20) NULL,
    avatar VARCHAR(50) NOT NULL DEFAULT '🎓',
    hobbies TEXT NULL,
    linkedin_url VARCHAR(255) NULL,
    github_url VARCHAR(255) NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uk_student_profiles_student_id (student_id),
    CONSTRAINT fk_student_profiles_student FOREIGN KEY (student_id) REFERENCES students (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 9. STUDENT_SKILLS (M:N Student Skill Proficiency Portfolio)
CREATE TABLE IF NOT EXISTS student_skills (
    id BIGINT NOT NULL AUTO_INCREMENT,
    student_id BIGINT NOT NULL,
    skill_id BIGINT NOT NULL,
    proficiency_level VARCHAR(30) NOT NULL DEFAULT 'Intermediate',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uk_student_skills_student_skill (student_id, skill_id),
    KEY idx_student_skills_student_id (student_id),
    KEY idx_student_skills_skill_id (skill_id),
    CONSTRAINT fk_student_skills_student FOREIGN KEY (student_id) REFERENCES students (id) ON DELETE CASCADE,
    CONSTRAINT fk_student_skills_skill FOREIGN KEY (skill_id) REFERENCES skills (id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 10. RESOURCE_CATEGORIES (Normalized Learning Resource Categories)
CREATE TABLE IF NOT EXISTS resource_categories (
    id BIGINT NOT NULL AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    slug VARCHAR(100) NOT NULL,
    description VARCHAR(255) NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uk_resource_categories_name (name),
    UNIQUE KEY uk_resource_categories_slug (slug)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 11. RESOURCES (Curated Learning Resources & Study Materials)
CREATE TABLE IF NOT EXISTS resources (
    id BIGINT NOT NULL AUTO_INCREMENT,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    url VARCHAR(512) NOT NULL,
    category_id BIGINT NOT NULL,
    course_id BIGINT NULL,
    career_path_id BIGINT NULL,
    resource_type VARCHAR(50) NOT NULL DEFAULT 'Documentation',
    difficulty_level VARCHAR(30) NOT NULL DEFAULT 'All Levels',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_resources_title (title),
    KEY idx_resources_category_id (category_id),
    KEY idx_resources_course_id (course_id),
    KEY idx_resources_career_path_id (career_path_id),
    CONSTRAINT fk_resources_category FOREIGN KEY (category_id) REFERENCES resource_categories (id) ON DELETE RESTRICT,
    CONSTRAINT fk_resources_course FOREIGN KEY (course_id) REFERENCES courses (id) ON DELETE SET NULL,
    CONSTRAINT fk_resources_career_path FOREIGN KEY (career_path_id) REFERENCES career_paths (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 12. QUIZ_RESULTS (AI Career Assessment History per Student)
CREATE TABLE IF NOT EXISTS quiz_results (
    id BIGINT NOT NULL AUTO_INCREMENT,
    student_id BIGINT NOT NULL,
    career_path_id BIGINT NULL,
    primary_career_match VARCHAR(150) NOT NULL,
    match_percentage INT NOT NULL,
    secondary_matches TEXT NULL,
    taken_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_quiz_results_student_id (student_id),
    KEY idx_quiz_results_career_path_id (career_path_id),
    KEY idx_quiz_results_taken_at (taken_at),
    CONSTRAINT fk_quiz_results_student FOREIGN KEY (student_id) REFERENCES students (id) ON DELETE CASCADE,
    CONSTRAINT fk_quiz_results_career_path FOREIGN KEY (career_path_id) REFERENCES career_paths (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
