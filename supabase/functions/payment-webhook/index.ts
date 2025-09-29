import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.0.0'
import { createHmac } from "https://deno.land/std@0.168.0/node/crypto.ts";

const RAZORPAY_WEBHOOK_SECRET = Deno.env.get('RAZORPAY_WEBHOOK_SECRET') ?? ''

serve(async (req) => {
  try {
    const body = await req.text()
    const signature = req.headers.get('x-razorpay-signature')

    if (!signature) {
      throw new Error('Missing Razorpay signature')
    }

    // 1. Verify the signature
    const hmac = createHmac('sha256', RAZORPAY_WEBHOOK_SECRET)
    hmac.update(body)
    const generatedSignature = hmac.digest('hex')

    if (generatedSignature !== signature) {
      return new Response('Invalid signature', { status: 400 })
    }

    // 2. Process the event
    const event = JSON.parse(body)
    if (event.event === 'payment.captured') {
      const payment = event.payload.payment.entity
      const orderId = payment.order_id

      // The receipt should contain metadata like tournament_id and player_ff_uid
      const { tournament_id, player_ff_uid } = event.payload.payment.entity.notes

      if (!tournament_id || !player_ff_uid) {
         return new Response('Missing tournament_id or player_ff_uid in payment notes', { status: 400 })
      }

      const supabase = createClient(
        Deno.env.get('SUPABASE_URL') ?? '',
        Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
      )

      // 3. Create registration and transaction atomically
      const { error } = await supabase.rpc('create_registration_and_transaction', {
        p_tournament_id: tournament_id,
        p_player_ff_uid: player_ff_uid,
        p_razorpay_payment_id: payment.id,
        p_razorpay_order_id: orderId,
        p_amount: payment.amount / 100, // convert from paisa
        p_currency: payment.currency
      })

      if (error) {
        console.error('Error creating registration:', error)
        // Potentially retry or alert admin
        return new Response(`Webhook Error: ${error.message}`, { status: 500 })
      }
    }

    return new Response(JSON.stringify({ status: 'ok' }), { status: 200 })

  } catch (error) {
    console.error('Webhook processing error:', error.message)
    return new Response(error.message, { status: 500 })
  }
})

// The corresponding SQL function, 'create_registration_and_transaction', is defined in the V4__payment_functions.sql migration file.