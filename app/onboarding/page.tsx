"use client";

import React, { FormEvent, useState } from "react";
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
  const [offer, setOffer] = useState("");
  const [pricing, setPricing] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      router.replace("/auth");
      return;
    }

    const payload = {
      user_id: user.id,
      public_id: uid(),
      mode: "business",
      brand: brand.trim(),
      website: website.trim() || null,
      offer: offer.trim(),
      pricing: pricing.trim(),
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

  return (
    <main style={page}>
      <form onSubmit={handleSubmit} style={card}>
        <h1 style={title}>Onboarding</h1>
        <p style={subtitle}>Quick setup then you’re done.</p>

        <label style={label}>Business name</label>
        <input
          value={brand}
          onChange={(e) => setBrand(e.target.value)}
          required
          placeholder="e.g. Glowe Skincare"
          style={input}
        />

        <label style={label}>Website (optional)</label>
        <input
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
          placeholder="e.g. https://your-site.com"
          style={input}
        />

        <label style={label}>Offer (required)</label>
        <textarea
          value={offer}
          onChange={(e) => setOffer(e.target.value)}
          required
          placeholder="Put a prompt here for what your business does.\nExample: We help customers choose the best skincare routine for acne + hyperpigmentation."
          style={textarea}
        />

        <label style={label}>Pricing (required)</label>
        <textarea
          value={pricing}
          onChange={(e) => setPricing(e.target.value)}
          required
          placeholder="Example:\n• Consultation: £25\n• Starter bundle: £45\n• Monthly plan: £15/mo"
          style={textarea}
        />

        {error && <p style={errorText}>{error}</p>}

        <button disabled={loading} type="submit" style={btn}>
          {loading ? "Creating…" : "Create chatbot"}
        </button>
      </form>
    </main>
  );
}

const page: React.CSSProperties = {
  minHeight: "100vh",
  background: "#050509",
  color: "white",
  display: "grid",
  placeItems: "center",
  padding: 20,
};

const card: React.CSSProperties = {
  width: "100%",
  maxWidth: 560,
  background: "rgba(255,255,255,0.08)",
  border: "1px solid rgba(255,255,255,0.08)",
  padding: 28,
  borderRadius: 18,
};

const title: React.CSSProperties = {
  fontSize: 30,
  fontWeight: 900,
  marginBottom: 6,
};

const subtitle: React.CSSProperties = {
  opacity: 0.7,
  marginBottom: 18,
};

const label: React.CSSProperties = {
  display: "block",
  marginTop: 12,
  fontSize: 14,
  opacity: 0.9,
};

const input: React.CSSProperties = {
  width: "100%",
  padding: 12,
  marginTop: 8,
  borderRadius: 12,
  background: "#0d0d12",
  border: "1px solid rgba(255,255,255,0.16)",
  color: "white",
  outline: "none",
};

const textarea: React.CSSProperties = {
  width: "100%",
  minHeight: 110,
  padding: 12,
  marginTop: 8,
  borderRadius: 12,
  background: "#0d0d12",
  border: "1px solid rgba(255,255,255,0.16)",
  color: "white",
  outline: "none",
  resize: "vertical",
  lineHeight: 1.4,
};

const errorText: React.CSSProperties = {
  color: "#f87171",
  marginTop: 12,
  whiteSpace: "pre-wrap",
};

const btn: React.CSSProperties = {
  width: "100%",
  padding: 12,
  marginTop: 16,
  borderRadius: 12,
  background: "#5b5bff",
  color: "white",
  fontWeight: 900,
  border: "none",
  cursor: "pointer",
};










