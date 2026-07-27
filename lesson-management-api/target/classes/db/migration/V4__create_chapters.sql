CREATE TABLE chapter (
    id BIGSERIAL PRIMARY KEY,
    term_id BIGINT NOT NULL REFERENCES term(id) ON DELETE CASCADE,
    unit_number INT NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT
);
