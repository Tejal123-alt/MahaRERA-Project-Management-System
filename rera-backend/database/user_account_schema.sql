-- ============================================================================
-- RERA Mitra: User Authentication, Profile & Location-Based Discovery Schema
-- Target Database: maharera_db (MySQL 8.0.45, InnoDB, utf8mb4_unicode_ci)
--
-- IMPORTANT:
--   - Preserves all 17 existing project tables, 2 views, and existing records.
--   - Does NOT modify existing tables or add latitude/longitude to project_location.
--   - Does NOT insert dummy users, passwords, locations, or search history.
-- ============================================================================

USE maharera_db;

-- ----------------------------------------------------------------------------
-- 1. app_user
-- Stores core account credentials, preferences, and profile metadata.
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS app_user (
    user_id             INT          NOT NULL AUTO_INCREMENT,
    full_name           VARCHAR(150) NOT NULL,
    email               VARCHAR(190) NOT NULL,
    mobile_number       VARCHAR(20)  NOT NULL,
    password_hash       VARCHAR(255) NOT NULL,
    occupation          VARCHAR(100) NULL,
    preferred_language  VARCHAR(50)  NULL,
    preferred_radius_km INT          NOT NULL DEFAULT 10,
    is_active           TINYINT(1)   NOT NULL DEFAULT 1,
    created_at          TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at          TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id),
    UNIQUE KEY uq_app_user_email (email),
    CONSTRAINT chk_app_user_radius CHECK (preferred_radius_km IN (5, 10, 25, 50, 100))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 2. user_residential_location
-- Stores a user's single residential location (1-to-1 with app_user), used as
-- the reference point for nearby discovery. Coordinates are optional (GPS only).
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS user_residential_location (
    residential_location_id INT           NOT NULL AUTO_INCREMENT,
    user_id                 INT           NOT NULL,
    country                 VARCHAR(100)  NOT NULL,
    state                   VARCHAR(100)  NOT NULL,
    district                VARCHAR(100)  NOT NULL,
    city                    VARCHAR(100)  NOT NULL,
    locality                VARCHAR(150)  NULL,
    pincode                 VARCHAR(10)   NOT NULL,
    latitude                DECIMAL(9,6)  NULL,
    longitude               DECIMAL(9,6)  NULL,
    location_source         VARCHAR(20)   NOT NULL DEFAULT 'MANUAL',
    updated_at              TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (residential_location_id),
    UNIQUE KEY uq_res_location_user (user_id),
    CONSTRAINT fk_res_location_user
        FOREIGN KEY (user_id) REFERENCES app_user (user_id)
        ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 3. user_preferred_location
-- Stores multiple preferred search locations per user (1-to-Many with app_user).
-- Kept normalized as separate rows rather than comma-separated text.
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS user_preferred_location (
    preferred_location_id INT          NOT NULL AUTO_INCREMENT,
    user_id               INT          NOT NULL,
    state                 VARCHAR(100) NULL,
    district              VARCHAR(100) NULL,
    city                  VARCHAR(100) NULL,
    locality              VARCHAR(150) NULL,
    pincode               VARCHAR(10)  NULL,
    created_at            TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (preferred_location_id),
    KEY idx_pref_location_user (user_id),
    CONSTRAINT fk_pref_location_user
        FOREIGN KEY (user_id) REFERENCES app_user (user_id)
        ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 4. user_saved_project
-- Stores bookmarked projects per authenticated user (prevents duplicate saves).
-- project_id uses signed INT to match maharera_db.project.project_id exactly.
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS user_saved_project (
    saved_id   INT       NOT NULL AUTO_INCREMENT,
    user_id    INT       NOT NULL,
    project_id INT       NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (saved_id),
    UNIQUE KEY uq_saved_user_project (user_id, project_id),
    KEY idx_saved_project_user (user_id),
    KEY idx_saved_project_project (project_id),
    CONSTRAINT fk_saved_project_user
        FOREIGN KEY (user_id) REFERENCES app_user (user_id)
        ON DELETE CASCADE,
    CONSTRAINT fk_saved_project_project
        FOREIGN KEY (project_id) REFERENCES project (project_id)
        ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 5. user_search_history
-- Stores recent search queries and applied filters per authenticated user.
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS user_search_history (
    search_id              INT          NOT NULL AUTO_INCREMENT,
    user_id                INT          NOT NULL,
    search_keyword         VARCHAR(255) NULL,
    filter_status          VARCHAR(100) NULL,
    filter_type            VARCHAR(100) NULL,
    filter_location        VARCHAR(255) NULL,
    filter_completion_year VARCHAR(10)  NULL,
    result_count           INT          NULL,
    searched_at            TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (search_id),
    KEY idx_search_history_user (user_id),
    KEY idx_search_history_searched_at (searched_at),
    KEY idx_search_history_user_time (user_id, searched_at),
    CONSTRAINT fk_search_history_user
        FOREIGN KEY (user_id) REFERENCES app_user (user_id)
        ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
