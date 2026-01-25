"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export default function ForgotPasswordPage() {
  const supabase = createClient();
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMsg(null);
    setError(null);

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${SITE_URL}/reset-password`,
      });
      if (error) throw error;

      setMsg("Check your email for the reset link.");
    } catch (err: any) {
      setError(err?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={{ minHeight: "100vh", display: "grid", placeItems: "center" }}>
      <form onSubmit={handleSubmit} style={{ width: 420 }}>
        <h1>Reset password</h1>
        <p style={{ opacity: 0.7 }}>
          We’ll email you a link to reset your password.
        </p>

        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          style={{ width: "100%", padding: 12, marginTop: 12 }}
        />

        {msg && <p style={{ color: "lime" }}>{msg}</p>}
        {error && <p style={{ color: "tomato" }}>{error}</p>}

        <button type="submit" disabled={loading} style={{ marginTop: 12 }}>
          {loading ? "Sending..." : "Send reset link"}
        </button>

        <button
          type="button"
          onClick={() => router.push("/auth")}
          style={{ marginTop: 8 }}
        >
          Back to login
        </button>
      </form>
    </main>
  );
}






