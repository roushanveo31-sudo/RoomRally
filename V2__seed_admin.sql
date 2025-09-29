-- V2: Seed Admin User
-- This script seeds the admin user with a hashed password.
--
-- IMPORTANT:
-- 1. Run this script in a secure environment (like your local machine or a secure server).
-- 2. Replace 'YOUR_VERY_STRONG_AND_SECURE_PASSWORD' with a real, strong password before execution.
-- 3. Do NOT commit this file with a plaintext password.

-- The ON CONFLICT clause ensures that this script will not fail if an admin with
-- the same mobile number already exists.
INSERT INTO admins (mobile, password_hash)
VALUES (
    '9142218328',
    crypt('YOUR_VERY_STRONG_AND_SECURE_PASSWORD', gen_salt('bf'))
)
ON CONFLICT (mobile) DO NOTHING;

-- Note on Security:
-- The `crypt()` function with `gen_salt('bf')` uses the Blowfish algorithm, which is a secure
-- and widely-used method for password hashing. The password is not stored in plaintext.
-- Your application's login logic must use the same `crypt()` function to compare the
-- user's input against the stored hash.
--
-- Example check in a login function:
-- SELECT id FROM admins WHERE mobile = '9142218328' AND password_hash = crypt('password_attempt', password_hash);