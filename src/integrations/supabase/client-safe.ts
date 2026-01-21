// Safe Supabase client wrapper.
// We prefer env vars, but fall back to derived/public values to avoid blank screens
// when the preview environment fails to inject VITE_* variables.

import { createClient } from "@supabase/supabase-js";
import type { Database } from "./types";

const envUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const envKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined;
const envProjectId = import.meta.env.VITE_SUPABASE_PROJECT_ID as string | undefined;

// Fallback project id (non-secret) used only when env injection fails in preview.
const FALLBACK_PROJECT_ID = "kkbtxlvpajlsixywdjkt";

// Derive URL from project id when possible
const derivedUrl = (envProjectId || FALLBACK_PROJECT_ID)
  ? `https://${envProjectId || FALLBACK_PROJECT_ID}.supabase.co`
  : undefined;

// NOTE: This is a publishable (anon) key and is safe to use client-side.
// It is only used as a fallback when env injection fails.
const FALLBACK_PUBLISHABLE_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtrYnR4bHZwYWpsc2l4eXdkamt0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjcwNDAyNzUsImV4cCI6MjA4MjYxNjI3NX0.z-Ih-BDTSy0gagm3adeLU6f2cHdlhVNyO808i0nokSU";

const SUPABASE_URL = envUrl ?? derivedUrl;
const SUPABASE_PUBLISHABLE_KEY = envKey ?? FALLBACK_PUBLISHABLE_KEY;

// Fail fast with a clearer error (instead of a blank screen)
if (!SUPABASE_URL) {
  throw new Error(
    "Backend URL is missing. Please ensure VITE_SUPABASE_URL (or VITE_SUPABASE_PROJECT_ID) is available."
  );
}

export const supabase = createClient<Database>(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    storage: localStorage,
    persistSession: true,
    autoRefreshToken: true,
  },
});
