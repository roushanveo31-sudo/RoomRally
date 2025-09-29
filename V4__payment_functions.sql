-- V4: Add Payment and Registration Helper Function

-- This function creates a registration and a corresponding transaction
-- in a single atomic operation. This is designed to be called by the
-- Razorpay webhook after a payment is successfully captured.
CREATE OR REPLACE FUNCTION create_registration_and_transaction(
  p_tournament_id INT,
  p_player_ff_uid VARCHAR,
  p_razorpay_payment_id VARCHAR,
  p_razorpay_order_id VARCHAR,
  p_amount INT,
  p_currency VARCHAR
)
RETURNS void AS $$
DECLARE
  new_registration_id INT;
BEGIN
  -- Create the registration record.
  -- The UNIQUE constraint on (tournament_id, player_ff_uid) prevents duplicate registrations.
  INSERT INTO public.registrations (tournament_id, player_ff_uid, status)
  VALUES (p_tournament_id, p_player_ff_uid, 'registered')
  RETURNING id INTO new_registration_id;

  -- Create the transaction record linked to the new registration.
  INSERT INTO public.transactions (registration_id, razorpay_payment_id, razorpay_order_id, amount, currency, status)
  VALUES (new_registration_id, p_razorpay_payment_id, p_razorpay_order_id, p_amount, p_currency, 'captured');
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;