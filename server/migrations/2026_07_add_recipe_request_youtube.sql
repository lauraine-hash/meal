-- Lets a user attach a YouTube link to a recipe they submit. Stored as the
-- URL they paste in (not just the video id) so the admin can see exactly
-- what was submitted; the id is extracted from it at approval time when the
-- recipe is published (recipes.youtube_id already exists and is what the
-- recipe-detail page actually embeds).
--
-- Run this once against your database:

ALTER TABLE recipe_requests
  ADD COLUMN youtube_url VARCHAR(255) DEFAULT NULL;
