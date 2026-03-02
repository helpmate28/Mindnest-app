// FILE: app/embed/[id]/page.tsx

"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type BotPublic = {
  id: string;
  public_id: string;
  brand: string | null;
  offer: string | null;
  pricing: string | null;
  website: string | null;
  ready: boolean | null;
};

type Msg = {
  role: "assistant" | "user";
  text: string;
};

export default function PublicChatPage() {
  const supabase = createClient();
  const params = useParams<{ id: string }>();

  const publicId = useMemo(() => {
    const raw = (params as any)?.id;
    return Array.isArray(raw) ? raw[0] : raw || "";
  }, [params]);

  const [bot, setBot] = useState<BotPublic | null>(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Msg[]>([
    { role: "assistant", text: "Loading…" },
  ]);

  // ✅ Auto-scroll ref
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const chips = useMemo(
    () => [
      "Is there a refund policy?",
      "How do I get started?",
      "What are your business hours?",
      "How can I contact support?",
    ],
    []
  );

  useEffect(() => {
    if (!publicId) return;

    (async () => {
      setLoading(true);
      setErr(null);

      const { data, error } = await supabase
        .from("bots")
        .select("id, public_id, brand, offer, pricing, website, ready")
        .eq("public_id", publicId)
        .maybeSingle();

      if (error) {
        setErr(`Supabase error: ${error.message}`);
        setLoading(false);
        return;
      }

      if (!data) {
        setErr(`Bot not found. (Check the public link)\npublicId: ${publicId}`);
        setLoading(false);
        return;
      }

      const b = data as BotPublic;
      setBot(b);

      setMessages([
        {
          role: "assistant",
          text: `Hi! I’m the ${b.brand || "AI"} assistant. How can I help you today?`,
        },
      ]);

      setLoading(false);
    })();
  }, [publicId, supabase]);

  // ✅ Auto-scroll when messages change
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function onSend(textOverride?: string) {
    const text = (textOverride ?? input).trim();
    if (!text) return;

    // Add user msg
    setMessages((m) => [...m, { role: "user", text }]);
    setInput("");

    // Add typing bubble
    setMessages((m) => [...m, { role: "assistant", text: "Typing..." }]);

    try {
      const systemPrompt = `
You are a helpful, friendly business AI assistant.
Keep replies short and natural.
Use the business info below when relevant.

Business name: ${bot?.brand || "Unknown"}
Offer: ${bot?.offer || ""}
Pricing: ${bot?.pricing || ""}
Website: ${bot?.website || ""}
`.trim();

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [
            { role: "system", content: systemPrompt },
            ...messages
              .filter((m) => m.text !== "Typing...")
              .map((m) => ({
                role: m.role,
                content: m.text,
              })),
            { role: "user", content: text },
          ],
        }),
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data?.error || "Request failed");

      setMessages((m) => [
        ...m.slice(0, -1), // remove Typing...
        { role: "assistant", text: data.reply || "No response." },
      ]);
    } catch (e: any) {
      setMessages((m) => [
        ...m.slice(0, -1),
        { role: "assistant", text: e?.message || "Something went wrong." },
      ]);
    }
  }

  if (loading) {
    return (
      <main style={page}>
        <div style={centerCard}>Loading chat…</div>
      </main>
    );
  }

  if (err) {
    return (
      <main style={page}>
        <div style={centerCard}>
          <div style={{ fontSize: 22, fontWeight: 900, marginBottom: 8 }}>
            Not available
          </div>
          <div style={{ opacity: 0.85, whiteSpace: "pre-wrap" }}>{err}</div>
        </div>
      </main>
    );
  }

  return (
    <main style={page}>
      {/* Header */}
      <div style={header}>
        <div>
          <div style={{ fontWeight: 900, fontSize: 18 }}>
            {bot?.brand || "Chat"}
          </div>
          <div style={{ opacity: 0.8, fontSize: 12 }}>AI Assistant</div>
        </div>

        <button
          style={miniBtn}
          onClick={() => setMessages(messages.slice(0, 1))}
          title="Reset chat"
        >
          Reset
        </button>
      </div>

      {/* Chat */}
      <div style={wrap}>
        {/* ✅ Messages panel now scrolls properly */}
        <div style={panel}>
          {messages.map((m, i) => (
            <div
              key={i}
              style={{
                ...bubble,
                ...(m.role === "user" ? userBubble : assistantBubble),
              }}
            >
              {m.text}
            </div>
          ))}

          <div style={chipsRow}>
            {chips.map((t) => (
              <button key={t} style={chip} onClick={() => onSend(t)}>
                {t}
              </button>
            ))}
          </div>

          {/* ✅ scroll target */}
          <div ref={bottomRef} />
        </div>

        {/* Input stays pinned */}
        <div style={inputRow}>
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type your message…"
            style={inputBox}
            onKeyDown={(e) => {
              if (e.key === "Enter") onSend();
            }}
          />
          <button style={sendBtn} onClick={() => onSend()}>
            Send
          </button>
        </div>

        <div style={footer}>Powered by MindNest</div>
      </div>
    </main>
  );
}

/* styles */
const page: React.CSSProperties = {
  height: "100vh", // ✅ not minHeight
  background: "#050509",
  display: "flex",
  flexDirection: "column",
};

const header: React.CSSProperties = {
  height: 64,
  flexShrink: 0,
  background: "#1d4ed8",
  color: "white",
  padding: "14px 18px",
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
};

const miniBtn: React.CSSProperties = {
  background: "rgba(0,0,0,0.18)",
  border: "1px solid rgba(255,255,255,0.25)",
  color: "white",
  padding: "8px 12px",
  borderRadius: 12,
  fontWeight: 800,
  cursor: "pointer",
};

const wrap: React.CSSProperties = {
  flex: 1,
  minHeight: 0, // ✅ allows children to scroll
  maxWidth: 980,
  width: "100%",
  margin: "0 auto",
  padding: 18,
  display: "flex",
  flexDirection: "column",
  gap: 14,
};

const panel: React.CSSProperties = {
  flex: 1,
  minHeight: 0, // ✅ SUPER IMPORTANT
  background: "rgba(255,255,255,0.06)",
  border: "1px solid rgba(255,255,255,0.08)",
  borderRadius: 18,
  padding: 18,
  color: "white",
  overflowY: "auto", // ✅ scroll happens here
};

const bubble: React.CSSProperties = {
  maxWidth: "60%",
  padding: "10px 14px",
  borderRadius: 16,
  marginTop: 8,
  whiteSpace: "pre-wrap",
  lineHeight: 1.4,
  fontSize: 14,
};

const assistantBubble: React.CSSProperties = {
  background: "rgba(255,255,255,0.08)",
  border: "1px solid rgba(255,255,255,0.10)",
};

const userBubble: React.CSSProperties = {
  background: "rgba(91,91,255,0.25)",
  border: "1px solid rgba(91,91,255,0.35)",
  marginLeft: "auto",
};

const chipsRow: React.CSSProperties = {
  display: "flex",
  gap: 10,
  flexWrap: "wrap",
  marginTop: 18,
};

const chip: React.CSSProperties = {
  background: "transparent",
  color: "white",
  border: "1px solid rgba(255,255,255,0.25)",
  borderRadius: 999,
  padding: "10px 14px",
  cursor: "pointer",
  fontWeight: 700,
};

const inputRow: React.CSSProperties = {
  flexShrink: 0,
  display: "flex",
  gap: 10,
};

const inputBox: React.CSSProperties = {
  flex: 1,
  background: "rgba(255,255,255,0.06)",
  border: "1px solid rgba(255,255,255,0.10)",
  borderRadius: 14,
  padding: "14px 14px",
  color: "white",
  outline: "none",
};

const sendBtn: React.CSSProperties = {
  background: "#5b5bff",
  color: "white",
  border: "none",
  borderRadius: 14,
  padding: "0 18px",
  fontWeight: 900,
  cursor: "pointer",
};

const footer: React.CSSProperties = {
  flexShrink: 0,
  color: "white",
  opacity: 0.55,
  fontSize: 12,
  textAlign: "center",
};

const centerCard: React.CSSProperties = {
  maxWidth: 520,
  margin: "80px auto 0",
  background: "rgba(255,255,255,0.08)",
  border: "1px solid rgba(255,255,255,0.08)",
  borderRadius: 18,
  padding: 22,
  color: "white",
};









