"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type Bot = {
  id: string;
  public_id: string;
  brand: string | null;
  bot_mode: string | null;
  ready: boolean | null;
  created_at: string | null;

  // optional review fields
  review_prompted_at?: string | null;
  review_submitted_at?: string | null;
};

function calcTrialDay(createdAtIso?: string | null) {
  if (!createdAtIso) return null;
  const createdMs = new Date(createdAtIso).getTime();
  if (Number.isNaN(createdMs)) return null;

  const diffMs = Date.now() - createdMs;
  const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  // Day 1 starts immediately after creation
  return Math.max(1, days + 1);
}

export default function DashboardPage() {
  const supabase = createClient();
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [bots, setBots] = useState<Bot[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  // review UI state
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [showReviewBubble, setShowReviewBubble] = useState(false);
  const [reviewText, setReviewText] = useState("");
  const [sendingReview, setSendingReview] = useState(false);
  const [reviewSent, setReviewSent] = useState(false);

  const baseUrl = useMemo(
    () => process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
    []
  );

  // newest bot
  const primaryBot = bots?.[0] ?? null;

  // ✅ Trial = 7 days from bot creation date (created_at)
  const trialEndsAt = useMemo(() => {
    if (!primaryBot?.created_at) return null;

    const createdMs = new Date(primaryBot.created_at).getTime();
    const endMs = createdMs + 7 * 24 * 60 * 60 * 1000;
    return new Date(endMs);
  }, [primaryBot?.created_at]);

  const daysLeft = useMemo(() => {
    if (!trialEndsAt) return null;

    const diffMs = trialEndsAt.getTime() - Date.now();
    const raw = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
    return Math.max(0, raw);
  }, [trialEndsAt]);

  const isInTrial = useMemo(() => {
    return daysLeft !== null && daysLeft > 0;
  }, [daysLeft]);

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
        .select(
          "id, public_id, brand, bot_mode, ready, created_at, review_prompted_at, review_submitted_at"
        )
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

  // ✅ Day-4 review prompt (based on trial day since bot created_at)
  useEffect(() => {
    (async () => {
      if (!primaryBot?.id) return;
      if (!primaryBot?.created_at) return;
      if (!isInTrial) return;

      const trialDay = calcTrialDay(primaryBot.created_at);
      if (!trialDay) return;

      // ✅ Show on Day 4 (recommended: allow >= 4 so they don't miss it)
      if (trialDay < 4) return;

      // already submitted -> never show
      if (primaryBot.review_submitted_at) return;

      // already prompted -> bubble only
      if (primaryBot.review_prompted_at) {
        setShowReviewBubble(true);
        return;
      }

      // first prompt -> modal + mark prompted
      setShowReviewModal(true);
      setShowReviewBubble(false);

      await supabase
        .from("bots")
        .update({ review_prompted_at: new Date().toISOString() })
        .eq("id", primaryBot.id);
    })();
  }, [
    primaryBot?.id,
    primaryBot?.created_at,
    primaryBot?.review_prompted_at,
    primaryBot?.review_submitted_at,
    isInTrial,
    supabase,
  ]);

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

  function closeReviewModal() {
    setShowReviewModal(false);
    setShowReviewBubble(true);
  }

  async function submitReview() {
    if (!primaryBot?.id) return;
    if (!reviewText.trim()) return;

    setSendingReview(true);
    setReviewSent(false);

    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bot_id: primaryBot.id,
          message: reviewText.trim(),
        }),
      });

      if (!res.ok) throw new Error("Failed to send feedback");

      await supabase
        .from("bots")
        .update({ review_submitted_at: new Date().toISOString() })
        .eq("id", primaryBot.id);

      setReviewSent(true);
      setShowReviewModal(false);
      setShowReviewBubble(false);
      setReviewText("");
    } catch {
      // If email fails, keep a bubble so they can try again
      setShowReviewBubble(true);
    } finally {
      setSendingReview(false);
    }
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
        {/* Trial banner */}
        {primaryBot && isInTrial && daysLeft !== null && (
          <div style={trialBanner}>
            <div>
              <div style={{ fontWeight: 900, color: "white" }}>
                Free trial: {daysLeft} day{daysLeft === 1 ? "" : "s"} left
              </div>
              <div style={{ opacity: 0.75, color: "white", marginTop: 4 }}>
                Trial ends on {trialEndsAt ? fmtDate(trialEndsAt.toISOString()) : ""}
              </div>
            </div>
            <button
              style={trialCta}
              onClick={() => router.push("/settings?tab=billing")}
            >
              Upgrade
            </button>
          </div>
        )}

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
              const publicLink = `${baseUrl}/embed/${bot.public_id}`;
              const iframeSnippet = `<iframe src="${publicLink}" style="width:100%;height:600px;border:0;"></iframe>`;

              return (
                <div key={bot.id} style={card}>
                  <div style={cardTop}>
                    <div>
                      <div style={botName}>{bot.brand || "Untitled bot"}</div>
                      <div style={botMeta}>Created {fmtDate(bot.created_at)}</div>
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

      {/* Review Modal */}
      {showReviewModal && (
        <div style={modalOverlay}>
          <div style={modalCard}>
            <div style={modalTop}>
              <div>
                <div style={{ fontSize: 20, fontWeight: 900, color: "white" }}>
                  How did you find it?
                </div>
                <div style={{ marginTop: 6, color: "white", opacity: 0.75 }}>
                  Quick feedback helps us improve MindNest for you.
                </div>
              </div>
              <button style={modalClose} onClick={closeReviewModal} aria-label="Close">
                ×
              </button>
            </div>

            {/* Chat-like input bar */}
            <input
              value={reviewText}
              onChange={(e) => setReviewText(e.target.value)}
              placeholder="Write a quick review…"
              style={modalInputBar}
            />

            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
              <button style={btnGhost} onClick={closeReviewModal}>
                Not now
              </button>
              <button
                style={{ ...btnPrimary, opacity: sendingReview ? 0.7 : 1 }}
                onClick={submitReview}
                disabled={sendingReview || !reviewText.trim()}
              >
                {sendingReview ? "Sending…" : "Send"}
              </button>
            </div>

            {reviewSent && (
              <div style={{ marginTop: 10, color: "white", opacity: 0.8 }}>
                Thanks! Feedback sent 🙏
              </div>
            )}
          </div>
        </div>
      )}

      {/* Feedback Bubble */}
      {showReviewBubble && !showReviewModal && !reviewSent && (
        <button
          style={feedbackBubble}
          onClick={() => {
            setShowReviewModal(true);
            setShowReviewBubble(false);
          }}
          aria-label="Leave feedback"
        >
          Feedback
        </button>
      )}
    </main>
  );
}

/* styles */
const page: React.CSSProperties = {
  minHeight: "100vh",
  background: "#050509",
  padding: 22,
};

const trialBanner: React.CSSProperties = {
  background: "rgba(91,91,255,0.14)",
  border: "1px solid rgba(91,91,255,0.35)",
  borderRadius: 18,
  padding: 16,
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  marginBottom: 14,
};

const trialCta: React.CSSProperties = {
  background: "#5b5bff",
  border: "none",
  color: "white",
  borderRadius: 14,
  padding: "10px 14px",
  fontWeight: 900,
  cursor: "pointer",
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

const modalOverlay: React.CSSProperties = {
  position: "fixed",
  inset: 0,
  background: "rgba(0,0,0,0.55)",
  display: "grid",
  placeItems: "center",
  padding: 18,
  zIndex: 50,
};

const modalCard: React.CSSProperties = {
  width: "min(680px, 100%)",
  background: "#0b0b10",
  border: "1px solid rgba(255,255,255,0.12)",
  borderRadius: 18,
  padding: 18,
};

const modalTop: React.CSSProperties = {
  display: "flex",
  justifyContent: "space-between",
  gap: 14,
  alignItems: "flex-start",
};

const modalClose: React.CSSProperties = {
  width: 42,
  height: 42,
  borderRadius: 14,
  background: "rgba(255,255,255,0.08)",
  border: "1px solid rgba(255,255,255,0.12)",
  color: "white",
  fontSize: 26,
  lineHeight: "42px",
  cursor: "pointer",
};

const modalInputBar: React.CSSProperties = {
  width: "100%",
  height: 48,
  marginTop: 14,
  marginBottom: 14,
  background: "#0d0d12",
  border: "1px solid rgba(255,255,255,0.12)",
  borderRadius: 999,
  padding: "0 14px",
  color: "white",
  fontSize: 14,
  outline: "none",
};

const feedbackBubble: React.CSSProperties = {
  position: "fixed",
  right: 18,
  bottom: 18,
  zIndex: 60,
  background: "#5b5bff",
  border: "none",
  color: "white",
  borderRadius: 999,
  padding: "12px 16px",
  fontWeight: 900,
  cursor: "pointer",
  boxShadow: "0 10px 30px rgba(0,0,0,0.35)",
};












