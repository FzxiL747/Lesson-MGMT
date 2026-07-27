CREATE TABLE attendance (
    id BIGSERIAL PRIMARY KEY,
    lesson_id BIGINT NOT NULL REFERENCES lesson(id) ON DELETE CASCADE,
    student_id BIGINT NOT NULL REFERENCES student(id) ON DELETE CASCADE,
    status VARCHAR(50) NOT NULL,
    remarks TEXT DEFAULT '',
    UNIQUE (lesson_id, student_id)
);
