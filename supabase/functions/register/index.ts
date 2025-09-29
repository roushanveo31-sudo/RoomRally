import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.0.0'
import { corsHeaders } from '../_shared/cors.ts'

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { ff_uid, name, mobile, password, player_type, ff_level, experience_years } = await req.json()

    if (!ff_uid || !name || !mobile || !password || !player_type || !ff_level || !experience_years) {
      return new Response(JSON.stringify({ error: 'Missing required fields' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      })
    }

    // Note: In a real project, you would use the service_role key
    // stored securely in your Supabase project's environment variables.
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    // Deno doesn't have a built-in bcrypt library, so for this example
    // we will call a database function to handle hashing.
    // Ensure you have `CREATE EXTENSION pgcrypto;` run on your database.
    const { data, error } = await supabase.rpc('register_player', {
      p_ff_uid: ff_uid,
      p_name: name,
      p_mobile: mobile,
      p_password: password,
      p_player_type: player_type,
      p_ff_level: ff_level,
      p_experience_years: experience_years
    })

    if (error) {
      // Check for unique constraint violation
      if (error.code === '23505') {
        return new Response(JSON.stringify({ error: 'FF_UID or Mobile already exists.' }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 409,
        })
      }
      throw error
    }

    return new Response(JSON.stringify({ message: 'Player registered successfully' }), {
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

// The corresponding SQL function, 'register_player', is defined in the V3__auth_functions.sql migration file.