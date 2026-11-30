ALTER TABLE timetable_sessions
    ADD COLUMN change_version INT NOT NULL DEFAULT 0;
