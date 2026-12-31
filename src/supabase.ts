import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined;

export const supabaseConfigured = Boolean(supabaseUrl && supabaseKey);
export const supabase = supabaseConfigured
  ? createClient(supabaseUrl!, supabaseKey!, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;

// Safe connection diagnostic. No credentials or user data are returned.
export async function checkSupabaseConnection() {
  if (!supabase) return { ok: false, message: "Supabase environment variables are missing." };
  try {
    const { error } = await supabase.auth.getSession();
    if (error) return { ok: false, message: error.message };
    return { ok: true, message: "Supabase Auth endpoint is reachable." };
  } catch (error) {
    return {
      ok: false,
      message: error instanceof Error ? error.message : "Supabase connection failed.",
    };
  }
}
