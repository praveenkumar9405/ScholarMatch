-- TABLE 1 — users
CREATE TABLE users (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  name            VARCHAR(100) NOT NULL,
  email           VARCHAR(150) NOT NULL UNIQUE,
  password        VARCHAR(255),
  mobile          VARCHAR(15),
  role            ENUM('student','admin') DEFAULT 'student',
  is_verified     BOOLEAN DEFAULT FALSE,
  verify_token    VARCHAR(255),
  reset_token     VARCHAR(255),
  reset_expires   DATETIME,
  profile_complete BOOLEAN DEFAULT FALSE,
  created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                  ON UPDATE CURRENT_TIMESTAMP
);

-- TABLE 2 — student_profiles
CREATE TABLE student_profiles (
  id                INT AUTO_INCREMENT PRIMARY KEY,
  user_id           INT NOT NULL UNIQUE,
  college           VARCHAR(200),
  university        VARCHAR(200),
  course            VARCHAR(100),
  stream            VARCHAR(100),
  current_year      TINYINT,
  cgpa              DECIMAL(4,2),
  tenth_percent     DECIMAL(5,2),
  twelfth_percent   DECIMAL(5,2),
  has_backlog       BOOLEAN DEFAULT FALSE,
  home_state        VARCHAR(100),
  home_district     VARCHAR(100),
  study_city        VARCHAR(100),
  background        ENUM('urban','rural','semi-urban'),
  caste_category    ENUM('General','OBC','SC','ST','EWS'),
  family_income     ENUM(
                    'below_1l','1l_2.5l','2.5l_5l',
                    '5l_8l','above_8l'),
  father_occupation VARCHAR(100),
  mother_occupation VARCHAR(100),
  siblings_count    TINYINT DEFAULT 0,
  parents_govt_emp  BOOLEAN DEFAULT FALSE,
  first_gen         BOOLEAN DEFAULT FALSE,
  gender            ENUM('male','female','other'),
  has_disability    BOOLEAN DEFAULT FALSE,
  disability_type   VARCHAR(100),
  sports_level      ENUM(
                    'none','district','state',
                    'national','international'),
  is_ncc            BOOLEAN DEFAULT FALSE,
  is_nss            BOOLEAN DEFAULT FALSE,
  minority_religion VARCHAR(50),
  dob               DATE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  created_at        TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at        TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                    ON UPDATE CURRENT_TIMESTAMP
);

-- TABLE 3 — scholarships
CREATE TABLE scholarships (
  id                  INT AUTO_INCREMENT PRIMARY KEY,
  name                VARCHAR(300) NOT NULL,
  provider            VARCHAR(200) NOT NULL,
  provider_logo       VARCHAR(500),
  category            ENUM('Govt','Private','NGO','College')
                      NOT NULL,
  amount              DECIMAL(12,2) NOT NULL,
  frequency           ENUM('one-time','annual','monthly')
                      DEFAULT 'annual',
  deadline            DATE NOT NULL,
  apply_link          VARCHAR(500),
  description         TEXT,
  how_to_apply        TEXT,
  min_cgpa            DECIMAL(4,2) DEFAULT 0,
  max_income          ENUM(
                      'any','below_1l','1l_2.5l',
                      '2.5l_5l','5l_8l','above_8l')
                      DEFAULT 'any',
  gender_eligibility  ENUM('all','male','female')
                      DEFAULT 'all',
  needs_disability    BOOLEAN DEFAULT FALSE,
  needs_sports        BOOLEAN DEFAULT FALSE,
  needs_ncc           BOOLEAN DEFAULT FALSE,
  needs_nss           BOOLEAN DEFAULT FALSE,
  needs_minority      BOOLEAN DEFAULT FALSE,
  is_first_gen_only   BOOLEAN DEFAULT FALSE,
  is_active           BOOLEAN DEFAULT TRUE,
  is_verified         BOOLEAN DEFAULT TRUE,
  fraud_reports       INT DEFAULT 0,
  created_by          INT,
  created_at          TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at          TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                      ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (created_by) REFERENCES users(id)
);

-- TABLE 4 — scholarship_castes
CREATE TABLE scholarship_castes (
  id             INT AUTO_INCREMENT PRIMARY KEY,
  scholarship_id INT NOT NULL,
  caste          ENUM('General','OBC','SC','ST','EWS','All'),
  FOREIGN KEY (scholarship_id)
    REFERENCES scholarships(id) ON DELETE CASCADE
);

-- TABLE 5 — scholarship_states
CREATE TABLE scholarship_states (
  id             INT AUTO_INCREMENT PRIMARY KEY,
  scholarship_id INT NOT NULL,
  state_name     VARCHAR(100),
  FOREIGN KEY (scholarship_id)
    REFERENCES scholarships(id) ON DELETE CASCADE
);

-- TABLE 6 — scholarship_courses
CREATE TABLE scholarship_courses (
  id             INT AUTO_INCREMENT PRIMARY KEY,
  scholarship_id INT NOT NULL,
  course_name    VARCHAR(100),
  FOREIGN KEY (scholarship_id)
    REFERENCES scholarships(id) ON DELETE CASCADE
);

-- TABLE 7 — scholarship_years
CREATE TABLE scholarship_years (
  id             INT AUTO_INCREMENT PRIMARY KEY,
  scholarship_id INT NOT NULL,
  year_number    TINYINT,
  FOREIGN KEY (scholarship_id)
    REFERENCES scholarships(id) ON DELETE CASCADE
);

-- TABLE 8 — scholarship_documents
CREATE TABLE scholarship_documents (
  id             INT AUTO_INCREMENT PRIMARY KEY,
  scholarship_id INT NOT NULL,
  document_name  VARCHAR(200),
  description    TEXT,
  where_to_get   VARCHAR(300),
  FOREIGN KEY (scholarship_id)
    REFERENCES scholarships(id) ON DELETE CASCADE
);

-- TABLE 9 — applications
CREATE TABLE applications (
  id             INT AUTO_INCREMENT PRIMARY KEY,
  user_id        INT NOT NULL,
  scholarship_id INT NOT NULL,
  status         ENUM(
                 'saved','applied','pending',
                 'received','rejected','waitlisted')
                 DEFAULT 'saved',
  applied_date   DATE,
  received_amount DECIMAL(12,2),
  received_date  DATE,
  rejection_reason VARCHAR(500),
  notes          TEXT,
  FOREIGN KEY (user_id)
    REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (scholarship_id)
    REFERENCES scholarships(id) ON DELETE CASCADE,
  UNIQUE KEY unique_application (user_id, scholarship_id),
  created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                 ON UPDATE CURRENT_TIMESTAMP
);

-- TABLE 10 — notifications
CREATE TABLE notifications (
  id             INT AUTO_INCREMENT PRIMARY KEY,
  user_id        INT NOT NULL,
  type           ENUM(
                 'deadline_30','deadline_7','deadline_1',
                 'deadline_today','new_match',
                 'status_update','reminder','system'),
  title          VARCHAR(200),
  message        TEXT,
  scholarship_id INT,
  is_read        BOOLEAN DEFAULT FALSE,
  sent_email     BOOLEAN DEFAULT FALSE,
  sent_sms       BOOLEAN DEFAULT FALSE,
  FOREIGN KEY (user_id)
    REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (scholarship_id)
    REFERENCES scholarships(id) ON DELETE SET NULL,
  created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- TABLE 11 — document_vault
CREATE TABLE document_vault (
  id             INT AUTO_INCREMENT PRIMARY KEY,
  user_id        INT NOT NULL,
  doc_type       VARCHAR(100),
  file_name      VARCHAR(300),
  file_path      VARCHAR(500),
  is_verified    BOOLEAN DEFAULT FALSE,
  verify_notes   VARCHAR(300),
  uploaded_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id)
    REFERENCES users(id) ON DELETE CASCADE
);

-- TABLE 12 — buddy_pairs
CREATE TABLE buddy_pairs (
  id             INT AUTO_INCREMENT PRIMARY KEY,
  student_one    INT NOT NULL,
  student_two    INT NOT NULL,
  status         ENUM('pending','active','ended')
                 DEFAULT 'pending',
  FOREIGN KEY (student_one)
    REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (student_two)
    REFERENCES users(id) ON DELETE CASCADE,
  created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- TABLE 13 — success_stories
CREATE TABLE success_stories (
  id             INT AUTO_INCREMENT PRIMARY KEY,
  user_id        INT NOT NULL,
  scholarship_id INT NOT NULL,
  story          TEXT NOT NULL,
  amount_received DECIMAL(12,2),
  is_approved    BOOLEAN DEFAULT FALSE,
  FOREIGN KEY (user_id)
    REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (scholarship_id)
    REFERENCES scholarships(id) ON DELETE CASCADE,
  created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- TABLE 14 — fraud_reports
CREATE TABLE fraud_reports (
  id             INT AUTO_INCREMENT PRIMARY KEY,
  scholarship_id INT NOT NULL,
  reported_by    INT NOT NULL,
  reason         TEXT,
  FOREIGN KEY (scholarship_id)
    REFERENCES scholarships(id) ON DELETE CASCADE,
  FOREIGN KEY (reported_by)
    REFERENCES users(id) ON DELETE CASCADE,
  created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- TABLE 15 — chatbot_sessions
CREATE TABLE chatbot_sessions (
  id             INT AUTO_INCREMENT PRIMARY KEY,
  user_id        INT NOT NULL,
  language       VARCHAR(20) DEFAULT 'en',
  messages       JSON,
  FOREIGN KEY (user_id)
    REFERENCES users(id) ON DELETE CASCADE,
  created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                 ON UPDATE CURRENT_TIMESTAMP
);
