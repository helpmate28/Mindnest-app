"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://mindnest.co.uk";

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
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${SITE_URL}/reset-password`,  // ← fixed: added backticks
      });
      if (error) throw error;
      setMsg("Reset link sent! Check your inbox (and spam just in case).");
    } catch (err: any) {
      setError(err?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={{
      minHeight: "100vh",
      background: "#050509",
      color: "white",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: 20,
    }}>
      <div style={{ width: "100%", maxWidth: 420 }}>
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <h1 style={{ fontSize: 32, fontWeight: 700 }}>Reset Password</h1>
          <p style={{ fontSize: 14, opacity: 0.7, marginTop: 6 }}>
            Enter your email and we will send you a reset link.
          </p>
        </div>

        <div style={{
          background: "#111",
          padding: "28px 24px",
          borderRadius: 18,
          boxShadow: "0 0 30px rgba(0,0,0,0.45)",
        }}>
          <form onSubmit={handleSubmit}>
            <label style={{ fontSize: 13 }}>Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              style={{
                width: "100%",
                marginTop: 8,
                padding: "12px",
                borderRadius: 10,
                background: "#0d0d12",
                border: "1px solid #333",
                color: "white",
                fontSize: 14,
                boxSizing: "border-box",
              }}
            />

            {msg && <p style={{ color: "#a7f3d0", fontSize: 12, marginTop: 10 }}>{msg}</p>}
            {error && <p style={{ color: "#f87171", fontSize: 12, marginTop: 10 }}>{error}</p>}

            <button type="submit" disabled={loading} style={{
              width: "100%",
              marginTop: 14,
              padding: 12,
              borderRadius: 10,
              background: "#6c63ff",
              color: "white",
              fontWeight: 700,
              cursor: "pointer",
              border: "none",
              fontSize: 14,
            }}>
              {loading ? "Sending..." : "Send reset link"}
            </button>

            <button
              type="button"
              onClick={() => router.push("/auth")}
              style={{
                width: "100%",
                marginTop: 10,
                padding: 12,
                borderRadius: 10,
                background: "transparent",
                color: "#a5b4fc",
                cursor: "pointer",
                border: "1px solid #333",
                fontSize: 13,
              }}
            >
              Back to login
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}







