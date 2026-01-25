"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type Bot = {
  id: string;
  public_id: string;
  brand: string | null;
  mode: string | null;
  ready: boolean | null;
  created_at: string | null;
};

export default function DashboardPage() {
  const supabase = createClient();
  const router = useRouter();

  const [email, setEmail] = useState<string>("");
  const [bots, setBots] = useState<Bot[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  const baseUrl = useMemo(
    () => process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
    []
  );

  useEffect(() => {
    (async () => {
      setLoading(true);
      setErr(null);

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.replace("/auth");
        return;
      }

      setEmail(user.email || "");

      const { data, error } = await supabase
        .from("bots")
        .select("id, public_id, brand, mode, ready, created_at")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error) {
        setErr(error.message);
        setLoading(false);
        return;
      }

      setBots((data as Bot[]) || []);
      setLoading(false);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function signOut() {
    await supabase.auth.signOut();
    router.replace("/auth");
  }

  function fmtDate(iso?: string | null) {
    if (!iso) return "";
    try {
      return new Date(iso).toLocaleDateString("en-GB");
    } catch {
      return "";
    }
  }

  async function copy(text: string) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {}
  }

  if (loading) {
    return (
      <main style={page}>
        <div style={{ maxWidth: 1100, margin: "0 auto" }}>
          <h1 style={{ color: "white" }}>Loading dashboard…</h1>
        </div>
      </main>
    );
  }

  if (err) {
    return (
      <main style={page}>
        <div style={{ maxWidth: 1100, margin: "0 auto", color: "white" }}>
          <h1>Dashboard error</h1>
          <pre style={{ whiteSpace: "pre-wrap", opacity: 0.85 }}>{err}</pre>
          <button style={btnGhost} onClick={() => router.replace("/auth")}>
            Back to auth
          </button>
        </div>
      </main>
    );
  }

  return (
    <main style={page}>
      <div style={{ maxWidth: 1100, margin: "0 auto" }}>
        {/* Top Bar */}
        <div style={topBar}>
          <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
            <div style={logoBox}>✦</div>
            <div>
              <div style={{ fontSize: 26, fontWeight: 800, color: "white" }}>
                My Dashboard
              </div>
              <div style={{ fontSize: 14, opacity: 0.7, color: "white" }}>
                {email}
              </div>
            </div>
          </div>

          <div style={{ display: "flex", gap: 10 }}>
            <button style={btnDanger} onClick={() => router.push("/admin")}>
              Admin Panel
            </button>
            <button style={btnGhost} onClick={signOut}>
              Sign Out
            </button>
          </div>
        </div>

        {/* Title Row */}
        <div style={titleRow}>
          <div>
            <div style={h1}>My Chatbots</div>
            <div style={sub}>Manage your AI assistants</div>
          </div>
          <button style={btnPrimary} onClick={() => router.push("/onboarding")}>
            + Create New Bot
          </button>
        </div>

        {/* Bots List */}
        {bots.length === 0 ? (
          <div style={emptyCard}>
            <div style={{ fontSize: 22, fontWeight: 800, color: "white" }}>
              No bots yet
            </div>
            <div style={{ opacity: 0.75, color: "white", marginTop: 6 }}>
              Create your first chatbot to generate your public link + embed code.
            </div>
            <button
              style={{ ...btnPrimary, marginTop: 16, width: 220 }}
              onClick={() => router.push("/onboarding")}
            >
              Create your first bot
            </button>
          </div>
        ) : (
          <div style={{ display: "grid", gap: 18 }}>
            {bots.map((bot) => {
              // ✅ FIXED: lowercase /embed (this was breaking the public page)
              const publicLink = `${baseUrl}/embed/${bot.public_id}`;
              const iframeSnippet = `<iframe src=\"${publicLink}\" style=\"width:100%;height:600px;border:0;\"></iframe>`;

              return (
                <div key={bot.id} style={card}>
                  <div style={cardTop}>
                    <div>
                      <div style={botName}>{bot.brand || "Untitled bot"}</div>
                      <div style={botMeta}>
                        Created {fmtDate(bot.created_at)}
                      </div>
                    </div>
                    <div style={sparkleBtn}>✦</div>
                  </div>

                  <div style={{ marginTop: 16, opacity: 0.75, color: "white" }}>
                    Public Link
                  </div>

                  <div style={row}>
                    <input readOnly value={publicLink} style={input} />
                    <button style={copyBtn} onClick={() => copy(publicLink)}>
                      ⧉
                    </button>
                    <button
                      style={openBtn}
                      onClick={() => window.open(publicLink, "_blank")}
                    >
                      ↗ Open Chat
                    </button>
                    <button
                      style={settingsBtn}
                      onClick={() => router.push(`/settings?bot=${bot.id}`)}
                    >
                      ⚙ Settings
                    </button>
                  </div>

                  <div style={{ marginTop: 16, opacity: 0.75, color: "white" }}>
                    Embed Code
                  </div>

                  <div style={row}>
                    <textarea readOnly value={iframeSnippet} style={textarea} />
                    <button style={copyBtn} onClick={() => copy(iframeSnippet)}>
                      ⧉
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}

/* styles */
const page: React.CSSProperties = {
  minHeight: "100vh",
  background: "#050509",
  padding: 22,
};

const topBar: React.CSSProperties = {
  background: "rgba(255,255,255,0.08)",
  border: "1px solid rgba(255,255,255,0.08)",
  borderRadius: 18,
  padding: 18,
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
};

const logoBox: React.CSSProperties = {
  width: 44,
  height: 44,
  borderRadius: 14,
  background: "#5b5bff",
  display: "grid",
  placeItems: "center",
  color: "white",
  fontWeight: 900,
};

const titleRow: React.CSSProperties = {
  marginTop: 26,
  marginBottom: 18,
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
};

const h1: React.CSSProperties = {
  color: "white",
  fontSize: 44,
  fontWeight: 900,
  lineHeight: 1,
};

const sub: React.CSSProperties = {
  color: "white",
  opacity: 0.65,
  marginTop: 8,
};

const card: React.CSSProperties = {
  background: "rgba(255,255,255,0.08)",
  border: "1px solid rgba(255,255,255,0.08)",
  borderRadius: 18,
  padding: 18,
};

const cardTop: React.CSSProperties = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
};

const botName: React.CSSProperties = {
  color: "white",
  fontSize: 34,
  fontWeight: 900,
};

const botMeta: React.CSSProperties = {
  color: "white",
  opacity: 0.7,
  marginTop: 4,
};

const sparkleBtn: React.CSSProperties = {
  width: 54,
  height: 54,
  borderRadius: 14,
  background: "#5b5bff",
  display: "grid",
  placeItems: "center",
  color: "white",
  fontWeight: 900,
};

const row: React.CSSProperties = {
  display: "flex",
  gap: 10,
  alignItems: "center",
  marginTop: 10,
};

const input: React.CSSProperties = {
  flex: 1,
  background: "#0d0d12",
  border: "1px solid rgba(255,255,255,0.12)",
  borderRadius: 12,
  padding: "12px 12px",
  color: "white",
  fontSize: 14,
};

const textarea: React.CSSProperties = {
  flex: 1,
  minHeight: 92,
  background: "#0d0d12",
  border: "1px solid rgba(255,255,255,0.12)",
  borderRadius: 12,
  padding: "12px 12px",
  color: "white",
  fontSize: 13,
  resize: "none",
};

const btnPrimary: React.CSSProperties = {
  background: "#5b5bff",
  color: "white",
  border: "none",
  padding: "12px 16px",
  borderRadius: 14,
  fontWeight: 800,
  cursor: "pointer",
};

const btnGhost: React.CSSProperties = {
  background: "rgba(0,0,0,0.2)",
  color: "white",
  border: "1px solid rgba(255,255,255,0.14)",
  padding: "12px 16px",
  borderRadius: 14,
  fontWeight: 800,
  cursor: "pointer",
};

const btnDanger: React.CSSProperties = {
  background: "rgba(255,0,0,0.12)",
  color: "#ff6b6b",
  border: "1px solid rgba(255,0,0,0.25)",
  padding: "12px 16px",
  borderRadius: 14,
  fontWeight: 800,
  cursor: "pointer",
};

const copyBtn: React.CSSProperties = {
  width: 46,
  height: 46,
  borderRadius: 14,
  border: "none",
  background: "#5b5bff",
  color: "white",
  fontWeight: 900,
  cursor: "pointer",
};

const openBtn: React.CSSProperties = {
  height: 46,
  borderRadius: 14,
  border: "1px solid rgba(255,255,255,0.14)",
  background: "rgba(0,0,0,0.2)",
  color: "white",
  fontWeight: 800,
  cursor: "pointer",
  padding: "0 16px",
  minWidth: 150,
};

const settingsBtn: React.CSSProperties = {
  height: 46,
  borderRadius: 14,
  border: "none",
  background: "#5b5bff",
  color: "white",
  fontWeight: 900,
  cursor: "pointer",
  padding: "0 16px",
  minWidth: 150,
};

const emptyCard: React.CSSProperties = {
  marginTop: 18,
  background: "rgba(255,255,255,0.08)",
  border: "1px solid rgba(255,255,255,0.08)",
  borderRadius: 18,
  padding: 22,
};











