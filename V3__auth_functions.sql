-- V3: Add Authentication Helper Functions

-- This function handles the registration of a new player.
-- It takes player details, hashes the password using pgcrypto,
-- and inserts the new record into the players table.
CREATE OR REPLACE FUNCTION register_player(
  p_ff_uid VARCHAR,
  p_name VARCHAR,
  p_mobile VARCHAR,
  p_password TEXT,
  p_player_type player_type,
  p_ff_level INT,
  p_experience_years INT
)
RETURNS void AS $$
BEGIN
  INSERT INTO public.players (ff_uid, name, mobile, password_hash, player_type, ff_level, experience_years)
  VALUES (
    p_ff_uid,
    p_name,
    p_mobile,
    crypt(p_password, gen_salt('bf')),
    p_player_type,
    p_ff_level,
    p_experience_years
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- This function handles player login.
-- It finds a player by their ff_uid or mobile number and verifies their password.
-- If the credentials are correct, it returns the player's public information.
CREATE OR REPLACE FUNCTION login_player(p_identifier VARCHAR, p_password TEXT)
RETURNS TABLE(ff_uid VARCHAR, name VARCHAR, mobile VARCHAR) AS $$
BEGIN
  RETURN QUERY
  SELECT p.ff_uid, p.name, p.mobile
  FROM public.players AS p
  WHERE (p.ff_uid = p_identifier OR p.mobile = p_identifier)
    AND p.password_hash = crypt(p_password, p.password_hash);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;