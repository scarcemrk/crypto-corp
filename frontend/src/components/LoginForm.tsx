"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { login } from "@/lib/api";
import { useWallet } from "@/hooks/useWallet";

export default function LoginForm() {
 const { connectWallet, isConnecting } = useWallet();
 const [isLoggingIn, setIsLoggingIn] = useState(false);
 const [error, setError] = useState("");
 const router = useRouter();

 const handleLogin = async () => {
  setError("");
  setIsLoggingIn(true);

  try {
   const { address } = await connectWallet();
   const result = await login(address);

   localStorage.setItem("wallet", address);
   localStorage.setItem("user", JSON.stringify(result.user));

   router.push("/dashboard");
  } catch (err) {
   const nextError = err instanceof Error ? err.message : "Login failed";
   setError(nextError);
  } finally {
   setIsLoggingIn(false);
  }
 };

 return (
  <div style={{ display: "grid", gap: "12px" }}>
   <button
    type="button"
    onClick={handleLogin}
    disabled={isConnecting || isLoggingIn}
    style={{
     border: "none",
     borderRadius: "10px",
     padding: "12px 14px",
     cursor: isConnecting || isLoggingIn ? "not-allowed" : "pointer",
     background: "var(--brand)",
     color: "#fff",
     fontWeight: 700,
    }}
   >
    {isConnecting || isLoggingIn ? "Connecting..." : "Connect Wallet & Login"}
   </button>

   <p style={{ color: "var(--muted)", fontSize: "14px" }}>
    Wallet address is used as identity. No JWT or session is required.
   </p>

   {error ? <p style={{ color: "var(--danger)" }}>{error}</p> : null}
  </div>
 );
}
