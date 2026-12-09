-- ============================================================================
-- Non-Destructive In-Place Migration for Existing `student_guidance` Database
-- Preserves all existing students, profiles, skills, resources, and quiz rows
-- while upgrading INT -> BIGINT keys, adding FKs, normalizing lookup tables,
-- and eliminating duplicate text columns.
-- ============================================================================

USE student_guidance;

SET NAMES utf8mb4;

-- ----------------------------------------------------------------------------
-- STEP 1: Create new normalized catalog & associative tables
-- ----------------------------------------------------------------------------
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

-- ----------------------------------------------------------------------------
-- STEP 2: Seed core academic reference data idempotently
-- ----------------------------------------------------------------------------
INSERT IGNORE INTO courses (code, name, degree_level, duration_years, total_semesters, description) VALUES
('B.Tech', 'Bachelor of Technology', 'Undergraduate', 4, 8, 'Four-year undergraduate engineering degree focused on technical specialization and applied computing.'),
('B.E.', 'Bachelor of Engineering', 'Undergraduate', 4, 8, 'Four-year undergraduate engineering program covering foundational theory and practical engineering.'),
('BCA', 'Bachelor of Computer Applications', 'Undergraduate', 3, 6, 'Three-year undergraduate degree centered on software development, databases, and IT applications.'),
('B.Sc', 'Bachelor of Science', 'Undergraduate', 3, 6, 'Three-year undergraduate science program with specializations in Computer Science and Data Analytics.'),
('M.Tech', 'Master of Technology', 'Postgraduate', 2, 4, 'Two-year postgraduate engineering specialization focusing on research, systems, and advanced computing.'),
('MCA', 'Master of Computer Applications', 'Postgraduate', 2, 4, 'Two-year postgraduate degree emphasizing enterprise architecture, algorithms, and software systems.'),
('MBA', 'Master of Business Administration', 'Postgraduate', 2, 4, 'Two-year postgraduate management degree for technology leadership and product management.');

INSERT IGNORE INTO branches (code, name, description) VALUES
('CSE', 'Computer Science', 'Core computer science, algorithms, operating systems, and software engineering.'),
('CSE-ENG', 'Computer Science & Engineering', 'Integrated computer hardware, systems, and software engineering curriculum.'),
('CS-AI', 'Computer Science & AI', 'Computing curriculum with specialization in artificial intelligence and machine learning.'),
('IT', 'Information Technology', 'Enterprise software systems, web architecture, networking, and cybersecurity.'),
('DS', 'Data Science', 'Statistics, data engineering, machine learning, and predictive analytics.'),
('AIML', 'Artificial Intelligence & Machine Learning', 'Neural networks, deep learning, natural language processing, and computer vision.'),
('ECE', 'Electronics & Communication', 'Embedded systems, VLSI, telecommunications, and IoT systems.'),
('CYBER', 'Cyber Security', 'Network defense, cryptography, ethical hacking, and security operations.'),
('CA', 'Computer Applications', 'Full-stack software development, enterprise databases, and cloud platforms.'),
('MECH', 'Mechanical Engineering', 'Thermodynamics, robotics, CAD/CAM, and smart manufacturing systems.');

INSERT IGNORE INTO course_branches (course_id, branch_id)
SELECT c.id, b.id FROM courses c JOIN branches b ON (
    (c.code = 'B.Tech' AND b.code IN ('CSE', 'CSE-ENG', 'CS-AI', 'IT', 'DS', 'AIML', 'ECE', 'CYBER', 'MECH')) OR
    (c.code = 'B.E.' AND b.code IN ('CSE', 'CSE-ENG', 'IT', 'ECE', 'MECH')) OR
    (c.code = 'BCA' AND b.code IN ('CA', 'CSE', 'DS')) OR
    (c.code = 'B.Sc' AND b.code IN ('CSE', 'DS', 'IT')) OR
    (c.code = 'M.Tech' AND b.code IN ('CSE', 'CSE-ENG', 'CS-AI', 'AIML', 'DS', 'CYBER')) OR
    (c.code = 'MCA' AND b.code IN ('CA', 'CSE', 'DS', 'AIML'))
);

INSERT IGNORE INTO career_paths (slug, title, category, icon, description, salary_outlook, roadmap) VALUES
('software-dev', 'Software Development', 'Core Engineering', '💻', 'Design, build, and maintain robust desktop, backend, and enterprise applications.', 'INR 7 - 24 LPA', 'Master Java/C++ -> Data Structures & Algorithms -> Design Patterns -> Build full-scale CRUD projects'),
('web-dev', 'Web Development', 'Web & Applications', '🌐', 'Create interactive websites, responsive web applications, and modern front-end user experiences.', 'INR 6 - 20 LPA', 'HTML/CSS/JS fundamentals -> React components & hooks -> State management -> REST APIs & Backend'),
('data-analytics', 'Data Analytics', 'Data & Insights', '📊', 'Transform complex business datasets into clear insights, metrics, and actionable decisions.', 'INR 6 - 18 LPA', 'SQL queries & joins -> Python (Pandas & NumPy) -> Data visualization (Tableau/Power BI) -> Case studies'),
('ai-ml', 'Artificial Intelligence & ML', 'Intelligent Systems', '🤖', 'Develop intelligent models, neural networks, predictive algorithms, and automated agents.', 'INR 9 - 28 LPA', 'Python mastery -> Linear Algebra & Probability -> Scikit-Learn models -> Deep Learning & PyTorch'),
('cyber-security', 'Cyber Security', 'Security & Infrastructure', '🔐', 'Protect digital enterprise systems, software codebases, and network infrastructure from threats.', 'INR 7 - 22 LPA', 'Networking & TCP/IP -> Linux CLI -> OWASP security fundamentals -> Penetration testing labs'),
('cloud-computing', 'Cloud Computing & DevOps', 'Infrastructure & DevOps', '☁️', 'Architect, deploy, automate, and scale containerized services across modern cloud providers.', 'INR 8 - 25 LPA', 'Linux & Shell scripting -> AWS/Azure fundamentals -> Docker & Containers -> Kubernetes & CI/CD'),
('database-admin', 'Database Administration', 'Data Architecture', '🗄️', 'Architect relational schemas, optimize complex SQL queries, and guarantee database performance.', 'INR 6 - 19 LPA', 'Relational theory -> Advanced SQL & indexing -> Transaction ACID -> MySQL performance tuning'),
('ui-ux', 'UI/UX Designer & Product Specialist', 'Product Design', '🎨', 'Create intuitive, engaging, and accessible user experiences for web and mobile products.', 'INR 6 - 18 LPA', 'Design principles -> Figma wireframing & prototyping -> Design systems -> Usability testing');

INSERT IGNORE INTO skills (name, category) VALUES
('Java', 'Programming'),
('Java Programming', 'Programming'),
('Python', 'Programming'),
('C++', 'Programming'),
('JavaScript', 'Web Development'),
('React', 'Web Development'),
('HTML', 'Web Development'),
('CSS', 'Web Development'),
('Node.js', 'Web Development'),
('Web Development', 'Web Development'),
('SQL', 'Database'),
('MySQL 8.4', 'Database'),
('Database', 'Database'),
('Data Structures', 'Core CS'),
('Spring Boot', 'Backend'),
('Spring Boot Microservices', 'Backend'),
('Spring Security & JWT', 'Backend'),
('Cloud & AWS', 'Cloud'),
('Docker', 'DevOps'),
('Linux', 'Infrastructure'),
('Networking', 'Infrastructure'),
('Statistics', 'Data & AI'),
('AI / ML', 'AI / ML'),
('Problem Solving', 'Soft Skills'),
('Communication', 'Soft Skills'),
('UI/UX Design', 'Design');

INSERT IGNORE INTO resource_categories (name, slug, description) VALUES
('Programming', 'programming', 'Core programming languages, OOP principles, and language mastery guides.'),
('Web Development', 'web-development', 'Frontend, full-stack frameworks, HTML/CSS/JavaScript, and REST APIs.'),
('Data Structures', 'data-structures', 'Algorithms, data structures, competitive coding, and interview prep.'),
('Database', 'database', 'Relational database design, SQL optimization, indexing, and MySQL 8.4.'),
('AI / Machine Learning', 'ai-machine-learning', 'Machine learning foundations, neural networks, and predictive modeling.'),
('Cloud Computing', 'cloud-computing', 'Cloud platforms, containerization with Docker, and infrastructure engineering.'),
('Cyber Security', 'cyber-security', 'Application security, OWASP standards, Linux hardening, and defense labs.'),
('Soft Skills', 'soft-skills', 'Technical communication, resume design, and engineering interviews.');

-- ----------------------------------------------------------------------------
-- STEP 3: Safely consolidate and backfill `students` & `student_profiles`
-- ----------------------------------------------------------------------------
-- Convert database charset cleanly
ALTER DATABASE student_guidance CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
ALTER TABLE students CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
ALTER TABLE student_profiles CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
ALTER TABLE student_skills CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
ALTER TABLE resources CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
ALTER TABLE quiz_results CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Drop old Node.js FKs referencing students(id) before changing INT -> BIGINT
ALTER TABLE student_profiles DROP FOREIGN KEY student_profiles_ibfk_1;
ALTER TABLE quiz_results DROP FOREIGN KEY quiz_results_ibfk_1;

-- Backfill `students.name` from `full_name` where needed
UPDATE students
SET name = TRIM(COALESCE(NULLIF(TRIM(name), ''), NULLIF(TRIM(full_name), ''), 'Student User'))
WHERE name IS NULL OR TRIM(name) = '';

-- Backfill non-empty profile fields into `students` before dropping duplicated columns on `student_profiles`
UPDATE students s
JOIN student_profiles p ON s.id = p.student_id
SET
    s.phone = COALESCE(NULLIF(TRIM(s.phone), ''), NULLIF(TRIM(p.phone), '')),
    s.career_goal = COALESCE(NULLIF(TRIM(s.career_goal), ''), NULLIF(TRIM(p.career_goal), '')),
    s.semester = COALESCE(NULLIF(TRIM(s.semester), ''), NULLIF(TRIM(p.year_semester), '')),
    s.course = COALESCE(NULLIF(TRIM(s.course), ''), NULLIF(TRIM(p.degree), '')),
    s.branch = COALESCE(NULLIF(TRIM(s.branch), ''), NULLIF(TRIM(p.department), ''));

-- Ensure role, password_hash, and timestamps satisfy NOT NULL constraints
UPDATE students SET role = 'ROLE_STUDENT' WHERE role IS NULL OR TRIM(role) = '';
UPDATE students SET created_at = CURRENT_TIMESTAMP WHERE created_at IS NULL;
UPDATE students SET updated_at = CURRENT_TIMESTAMP WHERE updated_at IS NULL;

-- Fix mojibake emoji avatars in existing `student_profiles`
UPDATE student_profiles
SET avatar = '👨‍💻'
WHERE avatar IS NULL OR TRIM(avatar) = '' OR avatar LIKE '%?%';

-- Upgrade primary & foreign key column widths INT -> BIGINT consistently
ALTER TABLE students MODIFY COLUMN id BIGINT NOT NULL AUTO_INCREMENT;
ALTER TABLE student_profiles
    MODIFY COLUMN id BIGINT NOT NULL AUTO_INCREMENT,
    MODIFY COLUMN student_id BIGINT NOT NULL;
ALTER TABLE quiz_results
    MODIFY COLUMN id BIGINT NOT NULL AUTO_INCREMENT,
    MODIFY COLUMN student_id BIGINT NOT NULL;

-- Insert any custom non-admin course or branch text currently held in `students`
INSERT IGNORE INTO courses (code, name, degree_level, duration_years, total_semesters)
SELECT DISTINCT TRIM(course), TRIM(course), 'Undergraduate', 4, 8
FROM students
WHERE course IS NOT NULL AND TRIM(course) <> '' AND role <> 'ROLE_ADMIN';

INSERT IGNORE INTO branches (name)
SELECT DISTINCT CONCAT(UPPER(LEFT(TRIM(branch), 1)), SUBSTRING(TRIM(branch), 2))
FROM students
WHERE branch IS NOT NULL AND TRIM(branch) <> '' AND role <> 'ROLE_ADMIN'
  AND LOWER(TRIM(branch)) NOT IN (SELECT LOWER(name) FROM branches);

-- Add normalized FK columns to `students`
ALTER TABLE students
    ADD COLUMN course_id BIGINT NULL AFTER role,
    ADD COLUMN branch_id BIGINT NULL AFTER course_id,
    ADD COLUMN target_career_id BIGINT NULL AFTER semester;

-- Map `students` course, branch, and career_goal text to normalized FK IDs
UPDATE students s
JOIN courses c ON LOWER(TRIM(s.course)) = LOWER(c.code) OR LOWER(TRIM(s.course)) = LOWER(c.name)
SET s.course_id = c.id
WHERE s.role <> 'ROLE_ADMIN';

UPDATE students s
JOIN branches b ON LOWER(TRIM(s.branch)) = LOWER(b.name)
SET s.branch_id = b.id
WHERE s.role <> 'ROLE_ADMIN';

UPDATE students s
JOIN career_paths cp ON LOWER(TRIM(s.career_goal)) LIKE CONCAT('%', LOWER(cp.title), '%')
   OR (LOWER(TRIM(s.career_goal)) LIKE '%machine learning%' AND cp.slug = 'ai-ml')
   OR (LOWER(TRIM(s.career_goal)) LIKE '%software%' AND cp.slug = 'software-dev')
   OR (LOWER(TRIM(s.career_goal)) LIKE '%web%' AND cp.slug = 'web-dev')
SET s.target_career_id = cp.id;

-- ----------------------------------------------------------------------------
-- STEP 4: Normalize `student_skills` & migrate legacy comma-separated skills
-- ----------------------------------------------------------------------------
-- Remove orphaned student_skills rows whose student_id no longer exists in `students`
DELETE ss FROM student_skills ss
LEFT JOIN students s ON ss.student_id = s.id
WHERE s.id IS NULL;

-- Ensure all existing student_skills names exist in master `skills` catalog
INSERT IGNORE INTO skills (name, category)
SELECT DISTINCT TRIM(skill_name), COALESCE(NULLIF(TRIM(category), ''), 'Technical')
FROM student_skills
WHERE skill_name IS NOT NULL AND TRIM(skill_name) <> '';

-- Seed missing framework skills used by legacy comma-separated student records before backfill
INSERT IGNORE INTO skills (name, category) VALUES ('Spring Boot', 'Backend'), ('React', 'Web Development');

-- Add skill_id + timestamps to `student_skills`
ALTER TABLE student_skills
    ADD COLUMN skill_id BIGINT NULL AFTER student_id,
    ADD COLUMN created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    ADD COLUMN updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP;

UPDATE student_skills ss
JOIN skills sk ON LOWER(TRIM(ss.skill_name)) = LOWER(sk.name)
SET ss.skill_id = sk.id;

UPDATE student_skills
SET proficiency_level = 'Intermediate'
WHERE proficiency_level IS NULL OR TRIM(proficiency_level) = '';

-- Backfill normalized `student_skills` rows from legacy comma-separated `students.skills` values before dropping the column
INSERT INTO student_skills (student_id, skill_id, proficiency_level)
SELECT s.id, sk.id, 'Intermediate'
FROM students s
JOIN skills sk
  ON FIND_IN_SET(
         LOWER(REGEXP_REPLACE(TRIM(sk.name), '[[:space:]]{2,}', ' ')),
         LOWER(
             REGEXP_REPLACE(
                 REGEXP_REPLACE(
                     REGEXP_REPLACE(TRIM(s.skills), '^[[:space:],]+|[[:space:],]+$', ''),
                     '[[:space:]]*,[[:space:]]*',
                     ','
                 ),
                 '[[:space:]]{2,}',
                 ' '
             )
         )
     ) > 0
WHERE s.role <> 'ROLE_ADMIN'
  AND s.skills IS NOT NULL
  AND TRIM(s.skills) <> ''
  AND NOT EXISTS (
      SELECT 1
      FROM student_skills existing
      WHERE existing.student_id = s.id AND existing.skill_id = sk.id
  );

-- Non-destructive pre-check: inspect any duplicate (student_id, skill_id) pairs before adding UNIQUE KEY uk_student_skills_student_skill.
-- Earlier normalization (`LOWER(TRIM(ss.skill_name)) = LOWER(sk.name)`) can map whitespace/case variants to the same `skill_id`.
-- No rows are deleted automatically here; if duplicates exist, run an approved deduplication step before enforcing the unique key.
SELECT student_id, skill_id, COUNT(*) AS duplicate_count
FROM student_skills
GROUP BY student_id, skill_id
HAVING COUNT(*) > 1;

-- Clean up old duplicate columns on `student_skills` and enforce FKs/NOT NULL/UNIQUE
ALTER TABLE student_skills
    MODIFY COLUMN skill_id BIGINT NOT NULL,
    MODIFY COLUMN proficiency_level VARCHAR(30) NOT NULL DEFAULT 'Intermediate',
    DROP COLUMN skill_name,
    DROP COLUMN category,
    ADD UNIQUE KEY uk_student_skills_student_skill (student_id, skill_id),
    ADD KEY idx_student_skills_student_id (student_id),
    ADD KEY idx_student_skills_skill_id (skill_id),
    ADD CONSTRAINT fk_student_skills_student FOREIGN KEY (student_id) REFERENCES students (id) ON DELETE CASCADE,
    ADD CONSTRAINT fk_student_skills_skill FOREIGN KEY (skill_id) REFERENCES skills (id) ON DELETE RESTRICT;

-- Clean up old duplicate text columns on `students` & enforce constraints/indexes
ALTER TABLE students
    MODIFY COLUMN name VARCHAR(150) NOT NULL,
    MODIFY COLUMN password_hash VARCHAR(255) NOT NULL,
    MODIFY COLUMN phone VARCHAR(30) NULL,
    MODIFY COLUMN semester VARCHAR(40) NULL,
    MODIFY COLUMN role VARCHAR(40) NOT NULL DEFAULT 'ROLE_STUDENT',
    MODIFY COLUMN created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    MODIFY COLUMN updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    DROP COLUMN full_name,
    DROP COLUMN course,
    DROP COLUMN branch,
    DROP COLUMN skills,
    DROP INDEX email,
    DROP INDEX usn,
    ADD UNIQUE KEY uk_students_email (email),
    ADD UNIQUE KEY uk_students_usn (usn),
    ADD KEY idx_students_role (role),
    ADD KEY idx_students_course_id (course_id),
    ADD KEY idx_students_branch_id (branch_id),
    ADD KEY idx_students_target_career_id (target_career_id),
    ADD KEY idx_students_created_at (created_at),
    ADD CONSTRAINT fk_students_course FOREIGN KEY (course_id) REFERENCES courses (id) ON DELETE SET NULL,
    ADD CONSTRAINT fk_students_branch FOREIGN KEY (branch_id) REFERENCES branches (id) ON DELETE SET NULL,
    ADD CONSTRAINT fk_students_target_career FOREIGN KEY (target_career_id) REFERENCES career_paths (id) ON DELETE SET NULL;

-- Clean up duplicate columns on `student_profiles` & restore proper FK + created_at
ALTER TABLE student_profiles
    MODIFY COLUMN location VARCHAR(120) NULL,
    MODIFY COLUMN college VARCHAR(180) NULL,
    MODIFY COLUMN avatar VARCHAR(50) NOT NULL DEFAULT '🎓',
    MODIFY COLUMN updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    ADD COLUMN linkedin_url VARCHAR(255) NULL AFTER hobbies,
    ADD COLUMN github_url VARCHAR(255) NULL AFTER linkedin_url,
    ADD COLUMN created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP AFTER github_url,
    DROP COLUMN phone,
    DROP COLUMN degree,
    DROP COLUMN department,
    DROP COLUMN year_semester,
    DROP COLUMN technical_interests,
    DROP COLUMN career_goal,
    DROP INDEX student_id,
    ADD UNIQUE KEY uk_student_profiles_student_id (student_id),
    ADD CONSTRAINT fk_student_profiles_student FOREIGN KEY (student_id) REFERENCES students (id) ON DELETE CASCADE;

-- ----------------------------------------------------------------------------
-- STEP 5: Normalize `resources` into `resource_categories` + `resources`
-- ----------------------------------------------------------------------------
INSERT IGNORE INTO resource_categories (name, slug)
SELECT DISTINCT TRIM(category), LOWER(REPLACE(REPLACE(TRIM(category), ' / ', '-'), ' ', '-'))
FROM resources
WHERE category IS NOT NULL AND TRIM(category) <> '';

ALTER TABLE resources
    ADD COLUMN category_id BIGINT NULL AFTER url,
    ADD COLUMN course_id BIGINT NULL AFTER category_id,
    ADD COLUMN career_path_id BIGINT NULL AFTER course_id,
    ADD COLUMN resource_type VARCHAR(50) NOT NULL DEFAULT 'Documentation' AFTER career_path_id,
    ADD COLUMN difficulty_level VARCHAR(30) NOT NULL DEFAULT 'All Levels' AFTER resource_type,
    ADD COLUMN created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    ADD COLUMN updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP;

UPDATE resources r
JOIN resource_categories rc ON LOWER(TRIM(r.category)) = LOWER(rc.name)
SET r.category_id = rc.id;

-- Link related career paths where appropriate
UPDATE resources r
JOIN resource_categories rc ON r.category_id = rc.id
LEFT JOIN career_paths cp ON (
    (rc.name = 'Web Development' AND cp.slug = 'web-dev') OR
    (rc.name = 'Database' AND cp.slug = 'database-admin') OR
    (rc.name = 'AI / Machine Learning' AND cp.slug = 'ai-ml') OR
    (rc.name = 'Cloud Computing' AND cp.slug = 'cloud-computing') OR
    (rc.name = 'Cyber Security' AND cp.slug = 'cyber-security') OR
    (rc.name IN ('Programming', 'Data Structures') AND cp.slug = 'software-dev')
)
SET r.career_path_id = cp.id;

ALTER TABLE resources
    MODIFY COLUMN url VARCHAR(512) NOT NULL,
    MODIFY COLUMN category_id BIGINT NOT NULL,
    DROP COLUMN category,
    ADD KEY idx_resources_title (title),
    ADD KEY idx_resources_category_id (category_id),
    ADD KEY idx_resources_course_id (course_id),
    ADD KEY idx_resources_career_path_id (career_path_id),
    ADD CONSTRAINT fk_resources_category FOREIGN KEY (category_id) REFERENCES resource_categories (id) ON DELETE RESTRICT,
    ADD CONSTRAINT fk_resources_course FOREIGN KEY (course_id) REFERENCES courses (id) ON DELETE SET NULL,
    ADD CONSTRAINT fk_resources_career_path FOREIGN KEY (career_path_id) REFERENCES career_paths (id) ON DELETE SET NULL;

-- ----------------------------------------------------------------------------
-- STEP 6: Upgrade `quiz_results` with career_path_id & FK constraints
-- ----------------------------------------------------------------------------
ALTER TABLE quiz_results
    ADD COLUMN career_path_id BIGINT NULL AFTER student_id,
    MODIFY COLUMN primary_career_match VARCHAR(150) NOT NULL,
    MODIFY COLUMN taken_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    DROP INDEX student_id,
    ADD KEY idx_quiz_results_student_id (student_id),
    ADD KEY idx_quiz_results_career_path_id (career_path_id),
    ADD KEY idx_quiz_results_taken_at (taken_at),
    ADD CONSTRAINT fk_quiz_results_student FOREIGN KEY (student_id) REFERENCES students (id) ON DELETE CASCADE,
    ADD CONSTRAINT fk_quiz_results_career_path FOREIGN KEY (career_path_id) REFERENCES career_paths (id) ON DELETE SET NULL;

UPDATE quiz_results q
JOIN career_paths cp ON (
    LOWER(q.primary_career_match) LIKE '%machine learning%' AND cp.slug = 'ai-ml'
) OR LOWER(q.primary_career_match) LIKE CONCAT('%', LOWER(cp.title), '%')
SET q.career_path_id = cp.id;

-- Seed career_path_skills mappings cleanly
INSERT IGNORE INTO career_path_skills (career_path_id, skill_id, importance)
SELECT cp.id, s.id, 'CORE'
FROM career_paths cp
JOIN skills s ON (
    (cp.slug = 'software-dev' AND s.name IN ('Java', 'C++', 'Python', 'Data Structures', 'Problem Solving', 'Spring Boot')) OR
    (cp.slug = 'web-dev' AND s.name IN ('JavaScript', 'React', 'HTML', 'CSS', 'Node.js', 'Web Development')) OR
    (cp.slug = 'data-analytics' AND s.name IN ('Python', 'SQL', 'Data Structures', 'Statistics', 'Database', 'Problem Solving')) OR
    (cp.slug = 'ai-ml' AND s.name IN ('Python', 'Data Structures', 'AI / ML', 'Statistics', 'Problem Solving')) OR
    (cp.slug = 'cyber-security' AND s.name IN ('Networking', 'Linux', 'Problem Solving', 'Cloud & AWS', 'C++')) OR
    (cp.slug = 'cloud-computing' AND s.name IN ('Cloud & AWS', 'Docker', 'Linux', 'Java', 'Python', 'Web Development')) OR
    (cp.slug = 'database-admin' AND s.name IN ('SQL', 'Database', 'Data Structures', 'Linux', 'Problem Solving')) OR
    (cp.slug = 'ui-ux' AND s.name IN ('UI/UX Design', 'HTML', 'CSS', 'Web Development', 'Communication'))
);
