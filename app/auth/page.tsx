"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://mindnest.co.uk";

export default function AuthPage() {
  const router = useRouter();
  const supabase = createClient();

  const [tab, setTab] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function routeAfterAuth() {
    const { data: { user }, error: userErr } = await supabase.auth.getUser();
    if (userErr) throw userErr;
    if (!user) throw new Error("User not found.");

    const { data: bots, error: botsErr } = await supabase
      .from("bots")
      .select("id")
      .eq("user_id", user.id)
      .limit(1);

    if (botsErr) throw botsErr;
    router.refresh();
    router.replace(bots && bots.length > 0 ? "/dashboard" : "/onboarding");
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setLoading(true);

    try {
      if (tab === "login") {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) throw error;

        const { data } = await supabase.auth.getSession();
        if (!data.session) throw new Error("Session not found. Try again.");

        await routeAfterAuth();
        return;
      }

      const { data, error: signUpError } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          emailRedirectTo: `${SITE_URL}/onboarding`,
        },
      });
      if (signUpError) throw signUpError;

      if (data.session) {
        await routeAfterAuth();
        return;
      }

      setMessage("Check your email to confirm your account.");
    } catch (err: any) {
      setError(err?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={styles.page}>
      <div style={{ width: "100%", maxWidth: 520 }}>

        <div style={styles.header}>
          <h1 style={styles.title}>MindNest</h1>
          <p style={styles.subtitle}>Create your AI chatbot in minutes</p>
        </div>

        <div style={styles.card}>

          {/* Tab switcher */}
          <div style={styles.tabRow}>
            {(["login", "signup"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => { setTab(t); setError(null); setMessage(null); }}
                style={{
                  ...styles.tabBtn,
                  background: tab === t ? "#4f46e5" : "transparent",
                }}
              >
                {t === "login" ? "Login" : "Sign Up"}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit}>
            <label style={styles.label}>Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={styles.input}
              placeholder="you@example.com"
            />

            <div style={{ height: 12 }} />

            <label style={styles.label}>Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={styles.input}
              placeholder="••••••••"
            />

            {tab === "login" && (
              <div style={{ marginTop: 8, textAlign: "right" }}>
                <button
                  type="button"
                  onClick={() => router.push("/forgot-password")}
                  style={styles.linkBtn}
                >
                  Forgot your password?
                </button>
              </div>
            )}

            {error && <p style={styles.errorMsg}>{error}</p>}
            {message && <p style={styles.successMsg}>{message}</p>}

            <button type="submit" disabled={loading} style={styles.primaryBtn}>
              {loading
                ? tab === "login" ? "Logging in..." : "Creating account..."
                : tab === "login" ? "Login" : "Create account"}
            </button>

            {tab === "signup" && (
              <div style={styles.trialNotice}>
                <strong>Your 7-day free trial starts as soon as you create your account.</strong>
                <div style={{ marginTop: 6, opacity: 0.85 }}>
                  No card needed. Cancel anytime during the trial.
                </div>
              </div>
            )}
          </form>
        </div>
      </div>
    </main>
  );
}

const styles: Record<string, React.CSSProperties> = {
  page: {
    minHeight: "100vh",
    background: "#050509",
    color: "white",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  header: {
    textAlign: "center",
    marginBottom: 32,
  },
  title: {
    fontSize: 40,
    fontWeight: 700,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    opacity: 0.7,
  },
  card: {
    background: "#111",
    padding: "28px 24px 26px",
    borderRadius: 18,
    boxShadow: "0 0 30px rgba(0,0,0,0.45)",
  },
  tabRow: {
    display: "flex",
    background: "#050509",
    borderRadius: 999,
    padding: 4,
    marginBottom: 18,
  },
  tabBtn: {
    flex: 1,
    borderRadius: 999,
    border: "none",
    padding: "9px 0",
    cursor: "pointer",
    fontSize: 13,
    fontWeight: 600,
    color: "white",
    transition: "background 0.2s",
  },
  label: {
    fontSize: 13,
  },
  input: {
    width: "100%",
    marginTop: 8,
    padding: "12px",
    borderRadius: 10,
    background: "#0d0d12",
    border: "1px solid #333",
    color: "white",
    fontSize: 14,
    boxSizing: "border-box",
  },
  primaryBtn: {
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
  },
  linkBtn: {
    border: "none",
    background: "transparent",
    color: "#a5b4fc",
    fontSize: 12,
    cursor: "pointer",
    textDecoration: "underline",
    padding: 0,
  },
  errorMsg: {
    color: "#f87171",
    fontSize: 12,
    marginTop: 10,
  },
  successMsg: {
    color: "#a7f3d0",
    fontSize: 12,
    marginTop: 10,
  },
  trialNotice: {
    marginTop: 14,
    padding: "14px",
    borderRadius: 12,
    background: "rgba(255,255,255,0.06)",
    border: "1px solid rgba(255,255,255,0.12)",
    fontSize: 13,
    lineHeight: 1.35,
  },
};











