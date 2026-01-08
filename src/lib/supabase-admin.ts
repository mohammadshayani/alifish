import "server-only";
import { createClient, SupabaseClient } from '@supabase/supabase-js';

/**
 * Creates a Supabase admin client for server-side use ONLY.
 * This file uses the 'server-only' package to prevent accidental client-side imports.
 * 
 * - In production (Vercel): Uses SUPABASE_SERVICE_ROLE_KEY to bypass RLS.
 * - In local development: Falls back to the anon key with a warning.
 */
function getSupabaseAdmin(): SupabaseClient {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (!url) {
        throw new Error('Missing NEXT_PUBLIC_SUPABASE_URL');
    }

    // Prefer service role key (bypasses RLS) - available in Vercel
    if (serviceKey) {
        return createClient(url, serviceKey);
    }

    // Fallback to anon key (respects RLS) - for local dev
    if (anonKey) {
        console.warn(
            '[Supabase Admin] SUPABASE_SERVICE_ROLE_KEY not found. ' +
            'Using anon key - some admin operations may be restricted by RLS.'
        );
        return createClient(url, anonKey);
    }

    throw new Error('Missing Supabase API keys');
}

export { getSupabaseAdmin };
