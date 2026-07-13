-- Add optional recipe country classification for grouped browsing/filtering
ALTER TABLE recipes
  ADD COLUMN IF NOT EXISTS country VARCHAR(120) NULL AFTER categories;