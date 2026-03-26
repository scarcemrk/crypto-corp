"use client";

import { FormEvent, useMemo, useState } from "react";
import { signup } from "@/lib/api";
import { useWallet } from "@/hooks/useWallet";

const inputStyle: React.CSSProperties = {
 width: "100%",
 border: "1px solid var(--line)",
 borderRadius: "10px",
 padding: "10px 12px",
 outline: "none",
};

export default function SignupForm() {
 const { address, isConnecting, connectWallet } = useWallet();
 const [name, setName] = useState("");
 const [email, setEmail] = useState("");
 const [isSubmitting, setIsSubmitting] = useState(false);
 const [message, setMessage] = useState("");
 const [error, setError] = useState("");

 const canSubmit = useMemo(() => {
  return Boolean(name.trim() && email.trim() && address && !isSubmitting);
 }, [name, email, address, isSubmitting]);

 const handleConnect = async () => {
  setError("");
  setMessage("");
  try {
   await connectWallet();
  } catch (err) {
   const nextError = err instanceof Error ? err.message : "Wallet connection failed";
   setError(nextError);
  }
 };

 const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
  event.preventDefault();
  if (!address) {
   setError("Please connect your wallet first");
   return;
  }

  setIsSubmitting(true);
  setError("");
  setMessage("");

  try {
   await signup({
    wallet: address,
    name: name.trim(),
    email: email.trim(),
    vestingAmount: "1000",
   });
   setMessage("Signup successful. You can now login.");
   setName("");
   setEmail("");
  } catch (err) {
   const nextError = err instanceof Error ? err.message : "Signup failed";
   setError(nextError);
  } finally {
   setIsSubmitting(false);
  }
 };

 return (
  <form onSubmit={handleSubmit} style={{ display: "grid", gap: "12px" }}>
   <button
    type="button"
    onClick={handleConnect}
    disabled={isConnecting}
    style={{
     border: "1px solid var(--line)",
     borderRadius: "10px",
     padding: "10px 12px",
     cursor: isConnecting ? "not-allowed" : "pointer",
     background: "var(--surface)",
     fontWeight: 600,
    }}
   >
    {isConnecting ? "Connecting..." : address ? "Wallet Connected" : "Connect Wallet"}
   </button>

   <input
    placeholder="Wallet"
    value={address}
    readOnly
    style={{ ...inputStyle, background: "#f9fbff", color: "var(--muted)" }}
   />

   <input
    placeholder="Name"
    value={name}
    onChange={(event) => setName(event.target.value)}
    style={inputStyle}
    required
   />

   <input
    type="email"
    placeholder="Email"
    value={email}
    onChange={(event) => setEmail(event.target.value)}
    style={inputStyle}
    required
   />

   <button
    type="submit"
    disabled={!canSubmit}
    style={{
     border: "none",
     borderRadius: "10px",
     padding: "12px 14px",
     cursor: canSubmit ? "pointer" : "not-allowed",
     background: canSubmit ? "var(--brand)" : "#8da8d8",
     color: "#fff",
     fontWeight: 700,
    }}
   >
    {isSubmitting ? "Signing up..." : "Create Account"}
   </button>

   {message ? <p style={{ color: "var(--success)" }}>{message}</p> : null}
   {error ? <p style={{ color: "var(--danger)" }}>{error}</p> : null}
  </form>
 );
}
