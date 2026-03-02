"use client";

import React, { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type BotRow = {
  id: string;
  // optional: keep in type if it exists in DB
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
  const [secondaryColor, setSecondaryColor] = useState("#ff6ce3");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.replace("/auth");
        return;
      }

      // ✅ FIX: removed "mode" completely.
      // Optional: include bot_mode if it exists in your table.
      const { data, error } = await supabase
        .from("bots")
        .select(
          "id, bot_mode, brand, website, offer, pricing, primary_color, secondary_color, created_at"
        )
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
      setPrimaryColor(b.primary_color || "#6c63ff");
      setSecondaryColor(b.secondary_color || "#ff6ce3");

      setLoading(false);
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [router, supabase]);

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    if (!botId) return;

    setSaving(true);
    setError(null);

    const updates = {
      brand: brand.trim() || null,
      website: website.trim() || null,
      offer: longPrompt.trim(),
      pricing: pricing.trim() || null,
      primary_color: primaryColor,
      secondary_color: secondaryColor,
    };

    const { error } = await supabase.from("bots").update(updates).eq("id", botId);

    if (error) {
      setError(error.message);
      setSaving(false);
      return;
    }

    setSaving(false);
    alert("Saved ✨");
  }

  return (
    <main style={page(primaryColor, secondaryColor)}>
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

              <label style={label}>Gradient colours</label>
              <div style={{ display: "flex", gap: 10, marginTop: 8, alignItems: "center" }}>
                <input
                  type="color"
                  value={primaryColor}
                  onChange={(e) => setPrimaryColor(e.target.value)}
                  style={colorPicker}
                />
                <input
                  type="color"
                  value={secondaryColor}
                  onChange={(e) => setSecondaryColor(e.target.value)}
                  style={colorPicker}
                />
                <div
                  style={{
                    flex: 1,
                    height: 42,
                    borderRadius: 12,
                    border: "1px solid rgba(255,255,255,0.12)",
                    background: `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})`,
                  }}
                />
              </div>

              {error && <p style={errorText}>{error}</p>}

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

const page = (c1: string, c2: string): React.CSSProperties => ({
  minHeight: "100vh",
  background: `radial-gradient(circle at top, rgba(167,212,255,0.65) 0%, #050509 60%)`,
  color: "white",
});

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
