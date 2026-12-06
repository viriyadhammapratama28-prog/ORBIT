import { createClient, SupabaseClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() || "";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() || "";

const PLACEHOLDER_VALUES = new Set([
  "",
  "your_supabase_project_url_here",
  "your_supabase_url_here",
  "your_supabase_anon_key_here",
  "your_anon_key_here",
]);

function isValidEnvValue(value: string): boolean {
  return Boolean(value) && !PLACEHOLDER_VALUES.has(value);
}

export function isSupabaseConfigured(): boolean {
  return (
    isValidEnvValue(supabaseUrl) &&
    isValidEnvValue(supabaseAnonKey) &&
    /^https?:\/\//i.test(supabaseUrl)
  );
}

export function isNetworkOnline(): boolean {
  if (typeof navigator === "undefined") {
    return true;
  }
  return navigator.onLine !== false;
}

export function canUseSupabase(): boolean {
  return isSupabaseConfigured() && isNetworkOnline();
}

let cachedClient: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseConfigured()) {
    return null;
  }
  if (!cachedClient) {
    cachedClient = createClient(supabaseUrl, supabaseAnonKey);
  }
  return cachedClient;
}

export const supabase: SupabaseClient | null = getSupabaseClient();
