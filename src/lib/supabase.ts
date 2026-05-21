import { createClient } from '@supabase/supabase-js';

// NOTE: After running the migration, regenerate types:
//   supabase gen types typescript --project-id <id> > src/lib/database.types.ts
// then re-import { Database } and pass `createClient<Database>(...)` for strict typing.

const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!url || !anonKey) {
    throw new Error(
        'Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY. Copy .env.example to .env.local and fill in your Supabase credentials.'
    );
}

export const supabase = createClient(url, anonKey, {
    auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
    },
});
