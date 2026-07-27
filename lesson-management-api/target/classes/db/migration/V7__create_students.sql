CREATE TABLE student (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE REFERENCES app_user(id) ON DELETE CASCADE,
    full_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    guardian_name VARCHAR(255),
    guardian_contact VARCHAR(255),
    date_of_birth VARCHAR(20),
    enrollment_date VARCHAR(20)
);
