"use client";

import React, { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type BotRow = {
  id: string;
  bot_mode?: string | null;
  brand: string | null;
  website: string | null;
  offer: string | null;
  pricing: string | null;
  primary_color: string | null;
  secondary_color: string | null;
  created_at?: string | null;
};

export default function SettingsPage() {
  const supabase = createClient();
  const router = useRouter();

  const [botId, setBotId] = useState<string | null>(null);
  const [brand, setBrand] = useState("");
  const [website, setWebsite] = useState("");
  const [longPrompt, setLongPrompt] = useState("");
  const [pricing, setPricing] = useState("");
  const [primaryColor, setPrimaryColor] = useState("#6c63ff");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);

      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        router.replace("/auth");
        return;
      }

      const { data, error } = await supabase
        .from("bots")
        .select("id, bot_mode, brand, website, offer, pricing, primary_color, secondary_color, created_at")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (cancelled) return;

      if (error) {
        setError(error.message);
        setLoading(false);
        return;
      }

      if (!data) {
        setError("No bot found. Please complete onboarding first.");
        setLoading(false);
        return;
      }

      const b = data as BotRow;

      setBotId(b.id);
      setBrand(b.brand || "");
      setWebsite(b.website || "");
      setLongPrompt(b.offer || "");
      setPricing(b.pricing || "");
      // Load saved colour, fallback to default
      setPrimaryColor(b.primary_color || "#6c63ff");

      setLoading(false);
    }

    load();
    return () => { cancelled = true; };
  }, [router, supabase]);

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    if (!botId) return;

    setSaving(true);
    setError(null);
    setSaved(false);

    const updates = {
      brand: brand.trim() || null,
      website: website.trim() || null,
      offer: longPrompt.trim(),
      pricing: pricing.trim() || null,
      primary_color: primaryColor,
      secondary_color: primaryColor, // mirror same colour
    };

    console.log("Saving updates:", updates); // debug

    const { error, data } = await supabase
      .from("bots")
      .update(updates)
      .eq("id", botId)
      .select(); // ← this forces Supabase to actually return & confirm the update

    console.log("Save result:", data, error); // debug

    if (error) {
      setError(error.message);
      setSaving(false);
      return;
    }

    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  }

  return (
    <main style={page}>
      <div style={container}>
        <h1 style={title}>Bot settings</h1>
        <p style={subtitle}>Edit what you wrote — this is what your bot uses.</p>

        <form onSubmit={handleSave} style={card}>
          {loading ? (
            <p style={{ opacity: 0.75 }}>Loading your settings…</p>
          ) : (
            <>
              <label style={label}>Long prompt</label>
              <textarea
                value={longPrompt}
                onChange={(e) => setLongPrompt(e.target.value)}
                required
                style={bigPrompt}
                placeholder="Describe your business, tone, goals, and what the bot should do..."
              />

              <label style={label}>Business name</label>
              <input
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                style={input}
                placeholder="e.g. Glowe Skincare"
              />

              <label style={label}>Website (optional)</label>
              <input
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                style={input}
                placeholder="https://..."
              />

              <label style={label}>Pricing</label>
              <textarea
                value={pricing}
                onChange={(e) => setPricing(e.target.value)}
                style={textarea}
                placeholder="Example: £150 setup, then £30/month…"
              />

              <label style={label}>Brand colour</label>
              <div style={{ display: "flex", gap: 12, marginTop: 8, alignItems: "center" }}>
                <input
                  type="color"
                  value={primaryColor}
                  onChange={(e) => setPrimaryColor(e.target.value)}
                  style={colorPicker}
                />
                <div style={{
                  width: 42,
                  height: 42,
                  borderRadius: 10,
                  background: primaryColor,
                  border: "1px solid rgba(255,255,255,0.15)",
                }} />
                <span style={{ fontSize: 13, opacity: 0.7 }}>{primaryColor}</span>
              </div>

              {error && <p style={errorText}>{error}</p>}
              {saved && <p style={{ color: "#a7f3d0", marginTop: 12, fontSize: 13 }}>Saved successfully ✨</p>}

              <button style={btn} disabled={saving}>
                {saving ? "Saving..." : "Save changes"}
              </button>
            </>
          )}
        </form>
      </div>
    </main>
  );
}

/* ---------- styles ---------- */

const page: React.CSSProperties = {
  minHeight: "100vh",
  background: `radial-gradient(circle at top, rgba(167,212,255,0.65) 0%, #050509 60%)`,
  color: "white",
};

const container: React.CSSProperties = {
  maxWidth: 900,
  margin: "0 auto",
  padding: "60px 20px",
};

const title: React.CSSProperties = {
  textAlign: "center",
  fontSize: 56,
  fontWeight: 900,
  letterSpacing: "-0.03em",
};

const subtitle: React.CSSProperties = {
  textAlign: "center",
  opacity: 0.75,
  marginTop: 10,
};

const card: React.CSSProperties = {
  marginTop: 30,
  background: "rgba(255,255,255,0.08)",
  border: "1px solid rgba(255,255,255,0.10)",
  borderRadius: 20,
  padding: 20,
  boxShadow: "0 20px 60px rgba(0,0,0,0.45)",
};

const bigPrompt: React.CSSProperties = {
  width: "100%",
  minHeight: 160,
  borderRadius: 16,
  padding: 14,
  background: "white",
  color: "black",
  border: "1px solid rgba(0,0,0,0.06)",
  outline: "none",
  fontSize: 16,
  lineHeight: 1.4,
};

const label: React.CSSProperties = {
  display: "block",
  marginTop: 14,
  fontSize: 13,
  opacity: 0.8,
};

const input: React.CSSProperties = {
  width: "100%",
  padding: 12,
  marginTop: 6,
  borderRadius: 12,
  background: "#0d0d12",
  border: "1px solid #333",
  color: "white",
  outline: "none",
};

const textarea: React.CSSProperties = {
  ...input,
  minHeight: 90,
  resize: "vertical",
  lineHeight: 1.4,
};

const colorPicker: React.CSSProperties = {
  width: 46,
  height: 46,
  border: "none",
  background: "transparent",
  cursor: "pointer",
};

const btn: React.CSSProperties = {
  width: "100%",
  marginTop: 18,
  padding: 12,
  borderRadius: 12,
  background: "#ff7a1a",
  border: "none",
  fontWeight: 900,
  cursor: "pointer",
  color: "black",
};

const errorText: React.CSSProperties = {
  color: "#f87171",
  marginTop: 12,
  whiteSpace: "pre-wrap",
};
