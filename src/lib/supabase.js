import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabasePublishableKey =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ?? import.meta.env.VITE_SUPABASE_ANON_KEY;

export const czySupabaseSkonfigurowany = Boolean(supabaseUrl && supabasePublishableKey);

export const supabase = czySupabaseSkonfigurowany
  ? createClient(supabaseUrl, supabasePublishableKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        storageKey: 'flashly-auth'
      }
    })
  : null;

const wymagajKlienta = () => {
  if (!supabase) throw new Error('Brak konfiguracji Supabase.');
  return supabase;
};

export const pobierzSesje = async () => {
  if (!supabase) return null;

  const { data, error } = await supabase.auth.getSession();
  if (error) throw error;

  return data.session;
};

export const obserwujZmianyAuth = (callback) => {
  if (!supabase) return () => {};

  const {
    data: { subscription }
  } = supabase.auth.onAuthStateChange((_event, session) => {
    callback(session);
  });

  return () => subscription.unsubscribe();
};

export const zalogujEmailHaslo = async ({ email, password }) => {
  const { data, error } = await wymagajKlienta().auth.signInWithPassword({
    email,
    password
  });

  if (error) throw error;
  return data.session;
};

export const zarejestrujEmailHaslo = async ({ email, password }) => {
  const { data, error } = await wymagajKlienta().auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: window.location.origin
    }
  });

  if (error) throw error;
  return data.session;
};

export const wylogujZSupabase = async () => {
  if (!supabase) return;

  const { error } = await supabase.auth.signOut();
  if (error) throw error;
};
