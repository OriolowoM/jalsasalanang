-- ============================================================================
-- Jalsa Salana Nigeria — Event Gallery Module (PRD v2.1)
-- Ready-to-import phpMyAdmin / MySQL migration (adds 5 new tables only).
-- Does NOT modify or drop any existing tables.
--
-- BEFORE IMPORTING:
--   Check `JalsaEdition.id` column length in phpMyAdmin:
--     SHOW COLUMNS FROM `JalsaEdition` LIKE 'id';
--   This script uses VARCHAR(100) to match prisma/schema.sql.
--   If your live `JalsaEdition.id` is VARCHAR(191), change `edition_id`
--   in `gallery_events` below from VARCHAR(100) to VARCHAR(191).
-- ============================================================================

CREATE TABLE IF NOT EXISTS `gallery_events` (
    `id` VARCHAR(100) NOT NULL,
    `slug` VARCHAR(100) NOT NULL,
    `title` VARCHAR(150) NOT NULL,
    `subtitle` VARCHAR(255) NULL,
    `drive_folder_id` VARCHAR(128) NOT NULL,
    `hero_drive_file_id` VARCHAR(128) NULL,
    `edition_id` VARCHAR(100) NULL,
    `is_active` BOOLEAN NOT NULL DEFAULT true,
    `approval_required` BOOLEAN NOT NULL DEFAULT false,
    `excluded_folder_names` JSON NULL,
    `day_order_map` JSON NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `gallery_events_slug_key`(`slug`),
    UNIQUE INDEX `gallery_events_drive_folder_id_key`(`drive_folder_id`),
    INDEX `gallery_events_is_active_idx`(`is_active`),
    INDEX `gallery_events_edition_id_idx`(`edition_id`),
    PRIMARY KEY (`id`),
    CONSTRAINT `gallery_events_edition_id_fkey`
      FOREIGN KEY (`edition_id`) REFERENCES `JalsaEdition`(`id`)
      ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB ROW_FORMAT=DYNAMIC DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `gallery_categories` (
    `id` VARCHAR(100) NOT NULL,
    `event_id` VARCHAR(100) NOT NULL,
    `parent_id` VARCHAR(100) NULL,
    `parent_key` VARCHAR(64) NOT NULL DEFAULT 'ROOT',
    `level` ENUM('DAY', 'SESSION') NOT NULL,
    `slug` VARCHAR(120) NOT NULL,
    `drive_name` VARCHAR(150) NOT NULL,
    `display_name_override` VARCHAR(150) NULL,
    `drive_folder_id` VARCHAR(128) NOT NULL,
    `auto_cover_file_id` VARCHAR(128) NULL,
    `custom_cover_file_id` VARCHAR(128) NULL,
    `sort_order` INTEGER NOT NULL DEFAULT 0,
    `sort_order_locked` BOOLEAN NOT NULL DEFAULT false,
    `photo_count` INTEGER NOT NULL DEFAULT 0,
    `is_deleted_in_drive` BOOLEAN NOT NULL DEFAULT false,
    `is_hidden_by_admin` BOOLEAN NOT NULL DEFAULT false,
    `last_synced_at` DATETIME(3) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `gallery_categories_drive_folder_id_key`(`drive_folder_id`),
    UNIQUE INDEX `gallery_categories_event_id_parent_key_slug_key`(`event_id`, `parent_key`, `slug`),
    INDEX `gallery_categories_event_id_level_is_deleted_in_drive_is_hid_idx`(`event_id`, `level`, `is_deleted_in_drive`, `is_hidden_by_admin`, `sort_order`),
    INDEX `gallery_categories_parent_id_idx`(`parent_id`),
    PRIMARY KEY (`id`),
    CONSTRAINT `gallery_categories_event_id_fkey`
      FOREIGN KEY (`event_id`) REFERENCES `gallery_events`(`id`)
      ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT `gallery_categories_parent_id_fkey`
      FOREIGN KEY (`parent_id`) REFERENCES `gallery_categories`(`id`)
      ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB ROW_FORMAT=DYNAMIC DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `gallery_media` (
    `id` VARCHAR(100) NOT NULL,
    `event_id` VARCHAR(100) NOT NULL,
    `category_id` VARCHAR(100) NOT NULL,
    `drive_file_id` VARCHAR(128) NOT NULL,
    `file_name` VARCHAR(255) NOT NULL,
    `mime_type` VARCHAR(100) NOT NULL,
    `md5_checksum` VARCHAR(64) NULL,
    `width` INTEGER NOT NULL,
    `height` INTEGER NOT NULL,
    `file_size` BIGINT NULL,
    `thumb_url` VARCHAR(500) NOT NULL,
    `large_url` VARCHAR(500) NOT NULL,
    `og_url` VARCHAR(500) NOT NULL,
    `sort_order` INTEGER NOT NULL DEFAULT 0,
    `captured_at` DATETIME(3) NULL,
    `drive_created_at` DATETIME(3) NULL,
    `drive_modified_at` DATETIME(3) NULL,
    `is_duplicate` BOOLEAN NOT NULL DEFAULT false,
    `duplicate_of_file_id` VARCHAR(128) NULL,
    `is_deleted_in_drive` BOOLEAN NOT NULL DEFAULT false,
    `is_hidden_by_admin` BOOLEAN NOT NULL DEFAULT false,
    `r2_purge_after` DATETIME(3) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `gallery_media_drive_file_id_key`(`drive_file_id`),
    INDEX `gallery_media_event_id_is_deleted_in_drive_is_hidden_by_admi_idx`(`event_id`, `is_deleted_in_drive`, `is_hidden_by_admin`, `is_duplicate`),
    INDEX `gallery_media_category_id_is_deleted_in_drive_is_hidden_by_a_idx`(`category_id`, `is_deleted_in_drive`, `is_hidden_by_admin`, `is_duplicate`, `sort_order`),
    INDEX `gallery_media_category_id_md5_checksum_idx`(`category_id`, `md5_checksum`),
    INDEX `gallery_media_r2_purge_after_idx`(`r2_purge_after`),
    PRIMARY KEY (`id`),
    CONSTRAINT `gallery_media_event_id_fkey`
      FOREIGN KEY (`event_id`) REFERENCES `gallery_events`(`id`)
      ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT `gallery_media_category_id_fkey`
      FOREIGN KEY (`category_id`) REFERENCES `gallery_categories`(`id`)
      ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB ROW_FORMAT=DYNAMIC DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `gallery_sync_logs` (
    `id` VARCHAR(100) NOT NULL,
    `event_id` VARCHAR(100) NOT NULL,
    `run_id` VARCHAR(64) NOT NULL,
    `triggered_by` ENUM('CRON', 'ADMIN', 'CLI') NOT NULL DEFAULT 'ADMIN',
    `status` ENUM('RUNNING', 'SUCCESS', 'PARTIAL', 'FAILED') NOT NULL,
    `folders_scanned` INTEGER NOT NULL DEFAULT 0,
    `files_synced` INTEGER NOT NULL DEFAULT 0,
    `files_skipped_unchanged` INTEGER NOT NULL DEFAULT 0,
    `duplicates_skipped` INTEGER NOT NULL DEFAULT 0,
    `unsupported_skipped` INTEGER NOT NULL DEFAULT 0,
    `failed_count` INTEGER NOT NULL DEFAULT 0,
    `error_summary` TEXT NULL,
    `details` JSON NULL,
    `heartbeat_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `started_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `finished_at` DATETIME(3) NULL,

    UNIQUE INDEX `gallery_sync_logs_run_id_key`(`run_id`),
    INDEX `gallery_sync_logs_event_id_started_at_idx`(`event_id`, `started_at`),
    INDEX `gallery_sync_logs_status_idx`(`status`),
    PRIMARY KEY (`id`),
    CONSTRAINT `gallery_sync_logs_event_id_fkey`
      FOREIGN KEY (`event_id`) REFERENCES `gallery_events`(`id`)
      ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB ROW_FORMAT=DYNAMIC DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `gallery_sync_locks` (
    `event_id` VARCHAR(100) NOT NULL,
    `run_id` VARCHAR(64) NOT NULL,
    `locked_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `heartbeat_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `expires_at` DATETIME(3) NOT NULL,

    PRIMARY KEY (`event_id`),
    CONSTRAINT `gallery_sync_locks_event_id_fkey`
      FOREIGN KEY (`event_id`) REFERENCES `gallery_events`(`id`)
      ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB ROW_FORMAT=DYNAMIC DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
