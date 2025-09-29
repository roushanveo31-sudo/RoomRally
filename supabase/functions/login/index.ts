import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.0.0'
import { corsHeaders } from '../_shared/cors.ts'

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { identifier, password } = await req.json()

    if (!identifier || !password) {
      return new Response(JSON.stringify({ error: 'Identifier and password are required' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      })
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    // Call a database function to verify credentials
    const { data, error } = await supabase.rpc('login_player', {
      p_identifier: identifier,
      p_password: password,
    })

    if (error) throw error

    if (!data) {
      return new Response(JSON.stringify({ error: 'Invalid credentials' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 401,
      })
    }

    // On successful login, you would typically generate a JWT.
    // For simplicity here, we'll return the player's ff_uid.
    // In a real app, you would integrate this with Supabase Auth to get a session.
    const player = data[0];
    return new Response(JSON.stringify(player), {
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

// The corresponding SQL function, 'login_player', is defined in the V3__auth_functions.sql migration file.