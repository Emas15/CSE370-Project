-- admin_setup.sql = already chalano database e admin dashboard er jonno
-- Ei file chalale data muche na. database_creation.sql chalaben na.
-- Column age theke thakle ei ALTER skip korben.

ALTER TABLE USER
  ADD COLUMN account_status VARCHAR(20) NOT NULL DEFAULT 'active';

-- ADMIN table faka thakle ekjon ke admin banan.
-- Email nijer account diye bodlan. Dummy data te Ayesha already moderator.
-- INSERT INTO ADMIN (user_id, admin_level)
-- SELECT user_id, 'admin'
-- FROM USER
-- WHERE email = 'your-email@example.com'
--   AND user_id NOT IN (SELECT user_id FROM ADMIN);
