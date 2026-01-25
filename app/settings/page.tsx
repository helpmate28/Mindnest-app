"use client";

import { useState } from "react";

export default function SettingsPage() {
  // Pretend these are loaded from DB
  const [mode, setMode] = useState<"faith" | "business">("business");
  const [name, setName] = useState("Aisha");
  const [email, setEmail] = useState("you@example.com");
  const [brand, setBrand] = useState("MindNest");
  const [offer, setOffer] = useState("AI chat assistants for brands.");
  const [pricing, setPricing] = useState("£25.99/month subscription.");
  const [website, setWebsite] = useState("https://mindnest.co.uk");
  const [primaryColor, setPrimaryColor] = useState("#6c63ff");
  const [secondaryColor, setSecondaryColor] = useState("#ff6ce3");

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    // TODO: push updates to Supabase later
    // console.log({ mode, name, email, brand, offer, pricing, website, primaryColor, secondaryColor });
    alert("Settings saved (placeholder) ✨");
  }

  return (
    <main
      style={{
        minHeight: "100vh",
        background: "#050509",
        color: "white",
        display: "flex",
        justifyContent: "center",
        padding: "20px",
      }}
    >
      <form
        onSubmit={handleSave}
        style={{
          background: "#111",
          padding: "24px",
          borderRadius: "18px",
          width: "100%",
          maxWidth: "540px",
        }}
      >
        <h2 style={{ fontSize: "20px", marginBottom: "6px" }}>Bot settings</h2>
        <p style={{ fontSize: "13px", opacity: 0.7, marginBottom: "18px" }}>
          Update your chatbot details and appearance.
        </p>

        {/* MODE */}
        <label style={{ fontSize: "13px" }}>Mode</label>
        <div style={{ display: "flex", gap: "10px", marginTop: "8px" }}>
          <button
            type="button"
            onClick={() => setMode("faith")}
            style={{
              flex: 1,
              padding: "10px",
              borderRadius: "12px",
              background: mode === "faith" ? "#201c4d" : "#0d0d12",
              border:
                mode === "faith" ? "2px solid #6c63ff" : "1px solid #333",
              color: "white",
              cursor: "pointer",
            }}
          >
            Faith-aligned
          </button>

          <button
            type="button"
            onClick={() => setMode("business")}
            style={{
              flex: 1,
              padding: "10px",
              borderRadius: "12px",
              background: mode === "business" ? "#201c4d" : "#0d0d12",
              border:
                mode === "business"
                  ? "2px solid #6c63ff"
                  : "1px solid #333",
              color: "white",
              cursor: "pointer",
            }}
          >
            Business
          </button>
        </div>

        {/* NAME */}
        <div style={{ marginTop: "18px" }}>
          <label>Owner name</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            style={{
              width: "100%",
              marginTop: "6px",
              padding: "10px",
              borderRadius: "10px",
              background: "#0d0d12",
              border: "1px solid #333",
              color: "white",
            }}
          />
        </div>

        {/* EMAIL */}
        <div style={{ marginTop: "14px" }}>
          <label>Contact email</label>
          <input
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={{
              width: "100%",
              marginTop: "6px",
              padding: "10px",
              borderRadius: "10px",
              background: "#0d0d12",
              border: "1px solid #333",
              color: "white",
            }}
          />
        </div>

        {/* BRAND */}
        <div style={{ marginTop: "14px" }}>
          <label>Brand / business name</label>
          <input
            value={brand}
            onChange={(e) => setBrand(e.target.value)}
            style={{
              width: "100%",
              marginTop: "6px",
              padding: "10px",
              borderRadius: "10px",
              background: "#0d0d12",
              border: "1px solid #333",
              color: "white",
            }}
          />
        </div>

        {/* OFFER */}
        <div style={{ marginTop: "14px" }}>
          <label>What do you sell / offer?</label>
          <textarea
            value={offer}
            onChange={(e) => setOffer(e.target.value)}
            rows={3}
            style={{
              width: "100%",
              marginTop: "6px",
              padding: "10px",
              borderRadius: "10px",
              background: "#0d0d12",
              border: "1px solid #333",
              color: "white",
            }}
          />
        </div>

        {/* PRICING */}
        <div style={{ marginTop: "14px" }}>
          <label>Pricing</label>
          <textarea
            value={pricing}
            onChange={(e) => setPricing(e.target.value)}
            rows={2}
            style={{
              width: "100%",
              marginTop: "6px",
              padding: "10px",
              borderRadius: "10px",
              background: "#0d0d12",
              border: "1px solid #333",
              color: "white",
            }}
          />
        </div>

        {/* WEBSITE */}
        <div style={{ marginTop: "14px" }}>
          <label>Website</label>
          <input
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            style={{
              width: "100%",
              marginTop: "6px",
              padding: "10px",
              borderRadius: "10px",
              background: "#0d0d12",
              border: "1px solid #333",
              color: "white",
            }}
          />
        </div>

        {/* COLOUR GRADIENT */}
        <div style={{ marginTop: "18px" }}>
          <label>Chatbot colour gradient</label>
          <p style={{ fontSize: "11px", opacity: 0.7, marginTop: "4px" }}>
            Change how your bot looks for customers.
          </p>

          <div
            style={{
              marginTop: "10px",
              display: "flex",
              alignItems: "center",
              gap: "12px",
            }}
          >
            <div>
              <p style={{ fontSize: "11px", marginBottom: "4px" }}>
                Start colour
              </p>
              <input
                type="color"
                value={primaryColor}
                onChange={(e) => setPrimaryColor(e.target.value)}
                style={{ width: "40px", height: "40px", border: "none" }}
              />
            </div>

            <div>
              <p style={{ fontSize: "11px", marginBottom: "4px" }}>
                End colour
              </p>
              <input
                type="color"
                value={secondaryColor}
                onChange={(e) => setSecondaryColor(e.target.value)}
                style={{ width: "40px", height: "40px", border: "none" }}
              />
            </div>

            <div
              style={{
                flex: 1,
                height: "40px",
                borderRadius: "12px",
                border: "1px solid #333",
                background: `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})`,
              }}
            />
          </div>
        </div>

        <button
          type="submit"
          style={{
            width: "100%",
            marginTop: "24px",
            padding: "12px",
            borderRadius: "12px",
            background: "#6c63ff",
            color: "white",
            fontWeight: "bold",
            cursor: "pointer",
          }}
        >
          Save changes
        </button>
      </form>
    </main>
  );
}
