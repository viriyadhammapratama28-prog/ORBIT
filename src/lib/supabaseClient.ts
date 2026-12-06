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

let hasLoggedSkipWarning = false;

export function canUseSupabase(): boolean {
  const configured = isSupabaseConfigured();
  const online = isNetworkOnline();

  if (!configured && !hasLoggedSkipWarning) {
    hasLoggedSkipWarning = true;
    console.warn(
      "[ORBIT Supabase] Variabel NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY belum terkonfigurasi valid. Menggunakan fallback localStorage."
    );
  } else if (configured && !online && !hasLoggedSkipWarning) {
    hasLoggedSkipWarning = true;
    console.warn(
      "[ORBIT Supabase] Koneksi perangkat sedang offline. Menggunakan fallback localStorage."
    );
  }

  return configured && online;
}

export function logSupabaseError(operation: string, error: unknown): void {
  if (!error) return;
  if (typeof error === "object" && error !== null) {
    const errObj = error as {
      code?: string;
      message?: string;
      details?: string | null;
      hint?: string | null;
      status?: number;
    };
    console.error(`[ORBIT Supabase Error] ${operation}:`, {
      code: errObj.code,
      message: errObj.message || String(error),
      details: errObj.details,
      hint: errObj.hint,
      status: errObj.status,
    });
    return;
  }
  console.error(`[ORBIT Supabase Error] ${operation}:`, error);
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
