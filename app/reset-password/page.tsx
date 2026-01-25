"use client";

import { useState, FormEvent } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";

export default function ResetPasswordPage() {
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const router = useRouter();

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setMessage(null);

    if (!password || !passwordConfirm) {
      setError("Please fill in both password fields.");
      return;
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    if (password !== passwordConfirm) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase.auth.updateUser({
        password,
      });
      if (error) throw error;

      setMessage("Password updated! Redirecting you to login...");
      setTimeout(() => {
        router.push("/auth");
      }, 1500);
    } catch (err: any) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main
      style={{
        minHeight: "100vh",
        background: "#0d0d0d",
        color: "white",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "20px",
      }}
    >
      <div
        style={{
          background: "#111",
          padding: "25px",
          borderRadius: "12px",
          width: "100%",
          maxWidth: "420px",
          boxShadow: "0 0 20px rgba(0,0,0,0.4)",
        }}
      >
        <h2 style={{ fontSize: "22px", marginBottom: "8px" }}>
          Choose a new password
        </h2>
        <p style={{ fontSize: "13px", opacity: 0.7, marginBottom: "18px" }}>
          Enter your new password below.
        </p>

        {error && (
          <p
            style={{
              color: "#f97373",
              fontSize: "12px",
              marginBottom: "8px",
            }}
          >
            {error}
          </p>
        )}

        {message && (
          <p
            style={{
              color: "#4ade80",
              fontSize: "12px",
              marginBottom: "8px",
            }}
          >
            {message}
          </p>
        )}

        <form onSubmit={handleSubmit}>
          <label style={{ fontSize: "13px" }}>New password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={{
              width: "100%",
              padding: "10px",
              marginTop: "6px",
              marginBottom: "12px",
              borderRadius: "8px",
              border: "1px solid #333",
              background: "#0c0c0c",
              color: "white",
              fontSize: "13px",
            }}
          />

          <label style={{ fontSize: "13px" }}>Confirm password</label>
          <input
            type="password"
            value={passwordConfirm}
            onChange={(e) => setPasswordConfirm(e.target.value)}
            style={{
              width: "100%",
              padding: "10px",
              marginTop: "6px",
              marginBottom: "16px",
              borderRadius: "8px",
              border: "1px solid #333",
              background: "#0c0c0c",
              color: "white",
              fontSize: "13px",
            }}
          />

          <button
            type="submit"
            disabled={loading}
            style={{
              width: "100%",
              padding: "12px",
              borderRadius: "10px",
              border: "none",
              background: "#6c63ff",
              color: "white",
              fontWeight: "bold",
              cursor: "pointer",
              opacity: loading ? 0.7 : 1,
            }}
          >
            {loading ? "Updating..." : "Update password"}
          </button>
        </form>
      </div>
    </main>
  );
}
