import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.0.0'
import { corsHeaders } from '../_shared/cors.ts'

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    // TODO: Add authentication to ensure only admins can create tournaments.
    // This would typically involve checking a JWT from the Authorization header.

    const { title, description, mode, type, max_players, entry_fee, start_time, rules, prize_distribution } = await req.json()

    if (!title || !mode || !type || !max_players || !entry_fee || !start_time) {
        return new Response(JSON.stringify({ error: 'Missing required tournament fields' }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 400,
        })
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    const { data, error } = await supabase
      .from('tournaments')
      .insert([{
        title,
        description,
        mode,
        type,
        max_players,
        entry_fee,
        start_time,
        rules,
        prize_distribution,
        published: false // Defaults to unpublished
      }])
      .select()

    if (error) throw error

    return new Response(JSON.stringify(data), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 201,
    })

  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 500,
    })
  }
})