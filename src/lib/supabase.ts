import { createClient, type SupabaseClient } from '@supabase/supabase-js';

// NOTE: After running the migration, regenerate types:
//   supabase gen types typescript --project-id <id> > src/lib/database.types.ts
// then re-import { Database } and pass `createClient<Database>(...)` for strict typing.

const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const isSupabaseConfigured =
    typeof url === 'string' &&
    url.length > 0 &&
    !url.includes('YOUR-PROJECT-REF') &&
    typeof anonKey === 'string' &&
    anonKey.length > 0 &&
    anonKey !== 'YOUR-PUBLISHABLE-ANON-KEY';

const missingSupabaseConfigError = () =>
    new Error(
        'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to the project environment.'
    );

const createDisabledQueryBuilder = () => {
    type DisabledResult = {
        data: null;
        error: Error;
        count: null;
        status: number;
        statusText: string;
    };

    const result = (): Promise<DisabledResult> =>
        Promise.resolve({
            data: null,
            error: missingSupabaseConfigError(),
            count: null,
            status: 503,
            statusText: 'Supabase not configured',
        });

    let builder: Record<PropertyKey, unknown>;
    builder = new Proxy(
        {},
        {
            get(_target, prop) {
                if (prop === 'then') {
                    return (
                        resolve: (value: DisabledResult) => unknown,
                        reject?: (reason: unknown) => unknown
                    ) => result().then(resolve, reject);
                }
                if (prop === 'catch') return (reject: (reason: unknown) => unknown) => result().catch(reject);
                if (prop === 'finally') return (callback: () => void) => result().finally(callback);
                return () => builder;
            },
        }
    );

    return builder;
};

const createDisabledSupabaseClient = () => {
    const disabledQueryBuilder = createDisabledQueryBuilder();
    const auth = {
        getSession: async () => ({ data: { session: null }, error: null }),
        onAuthStateChange: () => ({
            data: { subscription: { unsubscribe: () => undefined } },
        }),
        signInWithPassword: async () => ({ data: { user: null, session: null }, error: missingSupabaseConfigError() }),
        signUp: async () => ({ data: { user: null, session: null }, error: missingSupabaseConfigError() }),
        signInWithOAuth: async () => ({ data: { provider: null, url: null }, error: missingSupabaseConfigError() }),
        signOut: async () => ({ error: null }),
    };

    return new Proxy(
        { auth },
        {
            get(target, prop) {
                if (prop in target) return target[prop as keyof typeof target];
                if (prop === 'from') return () => disabledQueryBuilder;
                throw missingSupabaseConfigError();
            },
        }
    ) as unknown as SupabaseClient;
};

export const supabase = isSupabaseConfigured
    ? createClient(url, anonKey, {
        auth: {
            persistSession: true,
            autoRefreshToken: true,
            detectSessionInUrl: true,
        },
    })
    : createDisabledSupabaseClient();
