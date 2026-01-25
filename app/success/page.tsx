"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function SuccessPage() {
  const router = useRouter();

  useEffect(() => {
    // Stripe success -> onboarding
    router.replace("/onboarding");
  }, [router]);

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
      <div style={{ textAlign: "center" }}>
        <h1 style={{ fontSize: 28, marginBottom: 8 }}>Payment received ✅</h1>
        <p style={{ opacity: 0.7 }}>Taking you to onboarding…</p>
      </div>
    </main>
  );
}


