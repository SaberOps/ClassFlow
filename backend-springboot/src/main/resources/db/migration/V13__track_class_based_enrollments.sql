ALTER TABLE enrollments
    ADD COLUMN source_class_id BIGINT NULL AFTER student_id;

ALTER TABLE enrollments
    ADD CONSTRAINT fk_enrollment_source_class
        FOREIGN KEY (source_class_id) REFERENCES classes(id) ON DELETE SET NULL,
    ADD INDEX idx_enrollment_source_class_student (source_class_id, student_id);

UPDATE enrollments e
JOIN students s ON s.user_id = e.student_id
JOIN course_class_assignments cca
    ON cca.course_id = e.course_id AND cca.class_id = s.class_id
SET e.source_class_id = s.class_id
WHERE e.source_class_id IS NULL;
