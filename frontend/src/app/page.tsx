"use client";

import { useState } from "react";
import LoginForm from "@/components/LoginForm";
import SignupForm from "@/components/SignupForm";

type Tab = "login" | "signup";

export default function Home() {
  const [activeTab, setActiveTab] = useState<Tab>("login");

  return (
    <main
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "24px",
      }}
    >
      <section
        style={{
          width: "100%",
          maxWidth: "520px",
          background: "var(--surface)",
          border: "1px solid var(--line)",
          borderRadius: "16px",
          padding: "20px",
          boxShadow: "0 10px 30px rgba(6, 24, 44, 0.08)",
        }}
      >
        <h1 style={{ fontSize: "28px", marginBottom: "8px" }}>CryptoCorp</h1>
        <p style={{ color: "var(--muted)", marginBottom: "18px" }}>
          Web3 organization access and vesting management.
        </p>

        <div style={{ display: "flex", gap: "8px", marginBottom: "16px" }}>
          <button
            type="button"
            onClick={() => setActiveTab("login")}
            style={{
              flex: 1,
              border: "1px solid var(--line)",
              background:
                activeTab === "login" ? "var(--brand)" : "var(--surface)",
              color: activeTab === "login" ? "#fff" : "var(--text)",
              borderRadius: "10px",
              padding: "10px 12px",
              cursor: "pointer",
              fontWeight: 600,
            }}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("signup")}
            style={{
              flex: 1,
              border: "1px solid var(--line)",
              background:
                activeTab === "signup" ? "var(--brand)" : "var(--surface)",
              color: activeTab === "signup" ? "#fff" : "var(--text)",
              borderRadius: "10px",
              padding: "10px 12px",
              cursor: "pointer",
              fontWeight: 600,
            }}
          >
            Signup
          </button>
        </div>

        {activeTab === "login" ? <LoginForm /> : <SignupForm />}
      </section>
    </main>
  );
}
