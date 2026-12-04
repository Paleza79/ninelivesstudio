import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

const missingConfigError = new Error('Supabase is not configured in this local environment.');

const createMockQuery = () => {
  const result = { data: null, error: missingConfigError };
  const query = {
    select: () => query,
    insert: () => query,
    update: () => query,
    delete: () => query,
    order: () => query,
    eq: () => query,
    gte: () => query,
    lte: () => query,
    neq: () => query,
    in: () => query,
    single: () => query,
    then: (resolve, reject) => Promise.resolve(result).then(resolve, reject),
    catch: (reject) => Promise.resolve(result).catch(reject),
    finally: (handler) => Promise.resolve(result).finally(handler),
  };

  return query;
};

const createMockSupabaseClient = () => ({
  from: () => createMockQuery(),
});

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn('Supabase disabled: missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY.');
}

export const supabase = supabaseUrl && supabaseAnonKey
  ? createClient(supabaseUrl, supabaseAnonKey)
  : createMockSupabaseClient();
