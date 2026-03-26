"use client";

import { useCallback, useEffect, useState } from "react";
import { Contract, JsonRpcProvider, formatEther } from "ethers";
import { TOKEN_ADDRESS } from "@/lib/contracts";

const TOKEN_ABI = ["function balanceOf(address) view returns (uint256)"];
const RPC_URL = process.env.NEXT_PUBLIC_RPC_URL ?? "http://127.0.0.1:8545";

export function useTokenBalance(wallet: string) {
 const [balance, setBalance] = useState("0");
 const [isLoading, setIsLoading] = useState(false);
 const [error, setError] = useState("");

 const fetchBalance = useCallback(
  (targetWallet: string): void => {
   if (!targetWallet) {
    setBalance("0");
    setError("");
    setIsLoading(false);
    return;
   }

   const loadBalance = async () => {
    setIsLoading(true);
    setError("");

    try {
     const provider = new JsonRpcProvider(RPC_URL);
     const tokenContract = new Contract(TOKEN_ADDRESS, TOKEN_ABI, provider);
     const rawBalance = (await tokenContract.balanceOf(targetWallet)) as bigint;
     setBalance(formatEther(rawBalance));
    } catch (err) {
     const nextError = err instanceof Error ? err.message : "Failed to load token balance";
     setError(nextError);
    } finally {
     setIsLoading(false);
    }
   };

   void loadBalance();
  },
  []
 );

 useEffect(() => {
  if (!wallet) {
   setBalance("0");
   setError("");
   setIsLoading(false);
   return;
  }

  fetchBalance(wallet);

  const intervalId = window.setInterval(() => {
   fetchBalance(wallet);
  }, 10000);

  return () => {
   window.clearInterval(intervalId);
  };
 }, [wallet, fetchBalance]);

 return {
  balance,
  isLoading,
  error,
  fetchBalance,
 };
}
