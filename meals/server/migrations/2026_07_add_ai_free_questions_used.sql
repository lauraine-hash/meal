-- Adds a persistent, per-user counter for free AI-nutritionist questions.
--
-- Why: the free-question limit used to be calculated by counting rows in
-- ai_chats (the visible chat history). Since "Clear chat" deletes those
-- rows, a user could clear their chat every 3 questions and get unlimited
-- free access. This column lives on the user's own row and is only ever
-- incremented, so clearing chat history no longer resets it.
--
-- Run this once against your database:

ALTER TABLE users
  ADD COLUMN ai_free_questions_used INT NOT NULL DEFAULT 0;
