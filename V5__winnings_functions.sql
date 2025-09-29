-- V5: Add Winnings and Payout Helper Functions

-- This function creates a winner record for a tournament and updates
-- the player's total winnings. It's designed to be called by an admin
-- action, ensuring atomicity.
CREATE OR REPLACE FUNCTION award_winner_and_update_winnings(
  p_tournament_id INT,
  p_player_ff_uid VARCHAR,
  p_rank INT,
  p_kills INT,
  p_damage INT,
  p_prize_amount INT
)
RETURNS void AS $$
BEGIN
  -- Create the winner record for the tournament.
  INSERT INTO public.winners (tournament_id, player_ff_uid, rank, kills, damage, prize_amount)
  VALUES (p_tournament_id, p_player_ff_uid, p_rank, p_kills, p_damage, p_prize_amount);

  -- Update or create the player's overall winnings record.
  -- If the player already has a winnings record, their total is incremented.
  -- Otherwise, a new record is created.
  INSERT INTO public.winnings (player_ff_uid, total_winnings)
  VALUES (p_player_ff_uid, p_prize_amount)
  ON CONFLICT (player_ff_uid)
  DO UPDATE SET
    total_winnings = winnings.total_winnings + p_prize_amount,
    last_updated_at = NOW();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;