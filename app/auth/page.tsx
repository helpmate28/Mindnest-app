"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
const STRIPE_PAYMENT_LINK =
  process.env.NEXT_PUBLIC_STRIPE_PAYMENT_LINK ||
  "https://buy.stripe.com/3cI6oG7Vr9dP3w71iIawo01";

export default function AuthPage() {
  const router = useRouter();
  const supabase = createClient();

  const [tab, setTab] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (tab === "login") {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;

        // ✅ wait for session to exist (prevents "kicked back to auth")
        const { data } = await supabase.auth.getSession();
        if (!data.session) throw new Error("Session not found yet. Try again.");

        router.refresh();
        router.replace("/dashboard");
        return;
      }

      // ✅ SIGNUP -> Stripe
      const { error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: `${SITE_URL}/dashboard` },
      });
      if (signUpError) throw signUpError;

      window.location.href = STRIPE_PAYMENT_LINK;
    } catch (err: any) {
      setError(err?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main
      style={{
        minHeight: "100vh",
        background: "#050509",
        color: "white",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 20,
      }}
    >
      <div style={{ width: "100%", maxWidth: 520 }}>
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <h1 style={{ fontSize: 40, fontWeight: 700, marginBottom: 4 }}>
            MindNest
          </h1>
          <p style={{ fontSize: 14, opacity: 0.7 }}>
            Create your AI chatbot in minutes
          </p>
        </div>

        <div
          style={{
            background: "#111",
            padding: "28px 24px 26px",
            borderRadius: 18,
            boxShadow: "0 0 30px rgba(0,0,0,0.45)",
          }}
        >
          <div
            style={{
              display: "flex",
              background: "#050509",
              borderRadius: 999,
              padding: 4,
              marginBottom: 18,
            }}
          >
            <button
              type="button"
              onClick={() => setTab("login")}
              style={{
                flex: 1,
                borderRadius: 999,
                border: "none",
                padding: "9px 0",
                cursor: "pointer",
                fontSize: 13,
                fontWeight: 600,
                background: tab === "login" ? "#4f46e5" : "transparent",
                color: "white",
              }}
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => setTab("signup")}
              style={{
                flex: 1,
                borderRadius: 999,
                border: "none",
                padding: "9px 0",
                cursor: "pointer",
                fontSize: 13,
                fontWeight: 600,
                background: tab === "signup" ? "#4f46e5" : "transparent",
                color: "white",
              }}
            >
              Sign Up
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <label style={{ fontSize: 13 }}>Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={input}
            />

            <div style={{ height: 12 }} />

            <label style={{ fontSize: 13 }}>Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={input}
            />

            {tab === "login" && (
              <div style={{ marginTop: 8, textAlign: "right" }}>
                <button
                  type="button"
                  onClick={() => router.push("/forgot-password")}
                  style={linkBtn}
                >
                  Forgot your password?
                </button>
              </div>
            )}

            {error && (
              <p style={{ color: "#f87171", fontSize: 12, marginTop: 10 }}>
                {error}
              </p>
            )}

            <button type="submit" disabled={loading} style={primaryBtn}>
              {loading
                ? tab === "login"
                  ? "Logging in..."
                  : "Creating account..."
                : tab === "login"
                ? "Login"
                : "Create account"}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}

const input: React.CSSProperties = {
  width: "100%",
  marginTop: 8,
  padding: "12px",
  borderRadius: 10,
  background: "#0d0d12",
  border: "1px solid #333",
  color: "white",
  fontSize: 14,
};

const primaryBtn: React.CSSProperties = {
  width: "100%",
  marginTop: 14,
  padding: 12,
  borderRadius: 10,
  background: "#6c63ff",
  color: "white",
  fontWeight: 700,
  cursor: "pointer",
  border: "none",
};

const linkBtn: React.CSSProperties = {
  border: "none",
  background: "transparent",
  color: "#a5b4fc",
  fontSize: 12,
  cursor: "pointer",
  textDecoration: "underline",
  padding: 0,
};










