-- A set can be logged with reps only (e.g. pushups): weight is NULL then.
ALTER TABLE sets ALTER COLUMN weight DROP NOT NULL;
