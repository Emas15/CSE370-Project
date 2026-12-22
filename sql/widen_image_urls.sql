-- widen_image_urls.sql = Cloudflare URL er jonno column boro kora
-- Ei file chalale data muche na. database_creation.sql chalaben na.

ALTER TABLE USER MODIFY avatar_url VARCHAR(500);
ALTER TABLE PROJECT MODIFY image_url VARCHAR(500);
ALTER TABLE POST MODIFY image_url VARCHAR(500);
