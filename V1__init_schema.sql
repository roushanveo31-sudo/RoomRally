-- V1: Initial Schema for Free Fire Tournament App

-- Enable pgcrypto for password hashing
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Enum for player type
CREATE TYPE player_type AS ENUM ('rusher', 'sniper', 'ngl', 'granader', 'free');

-- Enum for tournament mode
CREATE TYPE tournament_mode AS ENUM ('CS', 'BR');

-- Enum for tournament type
CREATE TYPE tournament_type AS ENUM ('solo', 'duo', 'squad', '1v1', '2v2', '4v4', '6v6');

-- Enum for registration status
CREATE TYPE registration_status AS ENUM ('registered', 'disqualified', 'cancelled');

-- Table: players
CREATE TABLE players (
    ff_uid VARCHAR(255) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    mobile VARCHAR(15) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    player_type player_type NOT NULL,
    ff_level INT NOT NULL,
    experience_years INT NOT NULL,
    upi_qr_path TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX idx_players_mobile ON players(mobile);

-- Table: admins
CREATE TABLE admins (
    id SERIAL PRIMARY KEY,
    mobile VARCHAR(15) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Table: tournaments
CREATE TABLE tournaments (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    thumbnail_path TEXT,
    description TEXT,
    mode tournament_mode NOT NULL,
    type tournament_type NOT NULL,
    max_players INT NOT NULL,
    entry_fee INT NOT NULL,
    start_time TIMESTAMPTZ NOT NULL,
    rules TEXT,
    prize_distribution JSONB,
    published BOOLEAN DEFAULT FALSE,
    room_id VARCHAR(255),
    room_pass VARCHAR(255),
    room_released_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX idx_tournaments_start_time ON tournaments(start_time);

-- Table: registrations
CREATE TABLE registrations (
    id SERIAL PRIMARY KEY,
    tournament_id INT NOT NULL REFERENCES tournaments(id),
    player_ff_uid VARCHAR(255) NOT NULL REFERENCES players(ff_uid),
    seat_number INT,
    status registration_status DEFAULT 'registered',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE (tournament_id, player_ff_uid)
);
CREATE INDEX idx_registrations_tournament_id ON registrations(tournament_id);
CREATE INDEX idx_registrations_player_ff_uid ON registrations(player_ff_uid);

-- Table: transactions
CREATE TABLE transactions (
    id SERIAL PRIMARY KEY,
    registration_id INT NOT NULL REFERENCES registrations(id),
    razorpay_payment_id VARCHAR(255) UNIQUE NOT NULL,
    razorpay_order_id VARCHAR(255) NOT NULL,
    amount INT NOT NULL,
    currency VARCHAR(10) NOT NULL,
    status VARCHAR(50) NOT NULL, -- e.g., 'created', 'authorized', 'captured', 'failed'
    created_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX idx_transactions_registration_id ON transactions(registration_id);

-- Table: winners
CREATE TABLE winners (
    id SERIAL PRIMARY KEY,
    tournament_id INT NOT NULL REFERENCES tournaments(id),
    player_ff_uid VARCHAR(255) NOT NULL REFERENCES players(ff_uid),
    rank INT NOT NULL,
    kills INT,
    damage INT,
    prize_amount INT NOT NULL,
    announced_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX idx_winners_tournament_id ON winners(tournament_id);
CREATE INDEX idx_winners_player_ff_uid ON winners(player_ff_uid);

-- Table: winnings
CREATE TABLE winnings (
    id SERIAL PRIMARY KEY,
    player_ff_uid VARCHAR(255) NOT NULL REFERENCES players(ff_uid),
    total_winnings INT DEFAULT 0,
    paid_winnings INT DEFAULT 0,
    balance INT GENERATED ALWAYS AS (total_winnings - paid_winnings) STORED,
    last_updated_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE UNIQUE INDEX idx_winnings_player_ff_uid ON winnings(player_ff_uid);

-- Table: tournament_chat_messages
CREATE TABLE tournament_chat_messages (
    id BIGSERIAL PRIMARY KEY,
    tournament_id INT NOT NULL REFERENCES tournaments(id),
    sender_ff_uid VARCHAR(255) REFERENCES players(ff_uid),
    sender_admin_id INT REFERENCES admins(id),
    message TEXT NOT NULL,
    sent_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT chk_sender CHECK (sender_ff_uid IS NOT NULL OR sender_admin_id IS NOT NULL)
);
CREATE INDEX idx_tournament_chat_messages_tournament_id ON tournament_chat_messages(tournament_id);

-- Table: global_chat_messages
CREATE TABLE global_chat_messages (
    id BIGSERIAL PRIMARY KEY,
    sender_ff_uid VARCHAR(255) REFERENCES players(ff_uid),
    sender_admin_id INT REFERENCES admins(id),
    message TEXT NOT NULL,
    sent_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT chk_sender CHECK (sender_ff_uid IS NOT NULL OR sender_admin_id IS NOT NULL)
);

-- Table: audit_log
CREATE TABLE audit_log (
    id BIGSERIAL PRIMARY KEY,
    admin_id INT NOT NULL REFERENCES admins(id),
    action VARCHAR(255) NOT NULL,
    details JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS Policies (Templates)
-- TODO: These policies need to be adapted to your specific Supabase Auth setup.
-- The examples below assume you have a way to map auth.uid() to a player's ff_uid.

-- Players table RLS
ALTER TABLE players ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Players can view their own data" ON players
    FOR SELECT USING (ff_uid = current_setting('request.jwt.claims', true)::jsonb ->> 'sub'); -- Example, adjust to your claims
CREATE POLICY "Players can update their own data" ON players
    FOR UPDATE USING (ff_uid = current_setting('request.jwt.claims', true)::jsonb ->> 'sub');

-- Tournaments table RLS
ALTER TABLE tournaments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view published tournaments" ON tournaments
    FOR SELECT USING (published = TRUE);
-- TODO: Add policy for admins to manage tournaments.

-- Registrations table RLS
ALTER TABLE registrations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Players can view their own registrations" ON registrations
    FOR SELECT USING (player_ff_uid = current_setting('request.jwt.claims', true)::jsonb ->> 'sub');
-- TODO: Add policy for admins to view registrations.

-- Tournament Chat RLS
ALTER TABLE tournament_chat_messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Registered players can access tournament chat" ON tournament_chat_messages
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM registrations
            WHERE tournament_id = tournament_chat_messages.tournament_id
            AND player_ff_uid = current_setting('request.jwt.claims', true)::jsonb ->> 'sub'
        )
    );
-- TODO: Add policy for admins to access all tournament chats.

-- Global Chat RLS
ALTER TABLE global_chat_messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Authenticated users can access global chat" ON global_chat_messages
    FOR ALL USING (auth.role() = 'authenticated');
-- TODO: Adjust role as needed.