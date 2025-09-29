import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.0.0'
import { corsHeaders } from '../_shared/cors.ts'

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    // TODO: Add admin authentication check here.

    const { tournament_id, player_ff_uid, rank, kills, damage, prize_amount } = await req.json()

    if (!tournament_id || !player_ff_uid || !rank || !prize_amount) {
      return new Response(JSON.stringify({ error: 'Missing required fields' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      })
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    // Call a database function to ensure atomicity
    const { error } = await supabase.rpc('award_winner_and_update_winnings', {
      p_tournament_id: tournament_id,
      p_player_ff_uid: player_ff_uid,
      p_rank: rank,
      p_kills: kills,
      p_damage: damage,
      p_prize_amount: prize_amount
    })

    if (error) throw error

    return new Response(JSON.stringify({ message: 'Winner awarded successfully' }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    })

  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 500,
    })
  }
})

// The corresponding SQL function, 'award_winner_and_update_winnings', is defined in the V5__winnings_functions.sql migration file.