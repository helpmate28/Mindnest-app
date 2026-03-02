"use client";

import React, { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

function uid() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export default function OnboardingPage() {
  const supabase = createClient();
  const router = useRouter();

  const [brand, setBrand] = useState("");
  const [website, setWebsite] = useState("");
  const [longPrompt, setLongPrompt] = useState("");
  const [pricing, setPricing] = useState("");
  const [primaryColor, setPrimaryColor] = useState("#6c63ff");
  const [secondaryColor, setSecondaryColor] = useState("#ff6ce3");

  const [loading, setLoading] = useState(false);
  const [booting, setBooting] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // ✅ Guard: if user already has a bot, skip onboarding
  useEffect(() => {
    (async () => {
      setBooting(true);
      setError(null);

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.replace("/auth");
        return;
      }

      const { data: bots, error: botsErr } = await supabase
        .from("bots")
        .select("id")
        .eq("user_id", user.id)
        .limit(1);

      if (botsErr) {
        setError(botsErr.message);
        setBooting(false);
        return;
      }

      if (bots && bots.length > 0) {
        router.replace("/dashboard");
        return;
      }

      setBooting(false);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setLoading(false);
      router.replace("/auth");
      return;
    }

    const payload = {
      user_id: user.id,
      public_id: uid(),

      // ✅ use bot_mode (not mode)
      bot_mode: "business",

      brand: brand.trim(),
      website: website.trim() ? website.trim() : null,
      offer: longPrompt.trim(),
      pricing: pricing.trim() || null,
      primary_color: primaryColor,
      secondary_color: secondaryColor,
      ready: false,
    };

    const { error } = await supabase.from("bots").insert(payload);

    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }

    router.replace("/dashboard");
  }

  if (booting) {
    return (
      <main style={page}>
        <div style={container}>
          <h1 style={{ textAlign: "center", fontSize: 28, fontWeight: 900 }}>
            Loading…
          </h1>
        </div>
      </main>
    );
  }

  return (
    <main style={page}>
      <div style={container}>
        <h1 style={title}>Create your chatbot</h1>
        <p style={subtitle}>Create a long prompt to create your chatbot.</p>

        <form onSubmit={handleSubmit} style={card}>
          <textarea
            value={longPrompt}
            onChange={(e) => setLongPrompt(e.target.value)}
            required
            placeholder="Describe your business, tone, goals, and what the bot should do..."
            style={bigPrompt}
          />

          <label style={label}>What is your business name?</label>
          <input
            value={brand}
            onChange={(e) => setBrand(e.target.value)}
            style={input}
            placeholder="e.g. Glowe Skincare"
            required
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
          <div
            style={{
              display: "flex",
              gap: 10,
              marginTop: 8,
              alignItems: "center",
            }}
          >
            <input
              type="color"
              value={primaryColor}
              onChange={(e) => setPrimaryColor(e.target.value)}
            />
            <input
              type="color"
              value={secondaryColor}
              onChange={(e) => setSecondaryColor(e.target.value)}
            />
            <div
              style={{
                flex: 1,
                height: 40,
                borderRadius: 12,
                background: `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})`,
              }}
            />
          </div>

          {error && <p style={{ color: "#f87171", marginTop: 10 }}>{error}</p>}

          <button style={btn} disabled={loading}>
            {loading ? "Creating..." : "Create chatbot"}
          </button>
        </form>
      </div>
    </main>
  );
}

/* ---------- styles ---------- */

const page: React.CSSProperties = {
  minHeight: "100vh",
  background: "radial-gradient(circle at top, #a7d4ff 0%, #050509 65%)",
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
};

const subtitle: React.CSSProperties = {
  textAlign: "center",
  opacity: 0.75,
  marginTop: 10,
};

const card: React.CSSProperties = {
  marginTop: 30,
  background: "rgba(255,255,255,0.08)",
  borderRadius: 20,
  padding: 20,
};

const bigPrompt: React.CSSProperties = {
  width: "100%",
  minHeight: 160,
  borderRadius: 16,
  padding: 14,
  background: "white",
  color: "black",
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
};











