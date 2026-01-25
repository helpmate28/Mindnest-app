import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";

export function createClient() {
  // ✅ cast to any so TS stops crying about getAll()
  const cookieStore = cookies() as any;

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll?.() ?? [];
        },
        // ✅ keep empty (middleware handles cookie updates)
        setAll() {},
      },
    }
  );
}







