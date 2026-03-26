"use client";

import { useCallback, useEffect, useState } from "react";
import { Contract, JsonRpcProvider, JsonRpcSigner } from "ethers";
import { VestingResponse } from "@/lib/api";
import { VESTING_ABI, VESTING_ADDRESS } from "@/lib/contracts";

export type TxStatus = "idle" | "submitting" | "pending" | "confirmed" | "failed";
const RPC_URL = process.env.NEXT_PUBLIC_RPC_URL ?? "http://127.0.0.1:8545";

async function getScheduleFromChain(
 wallet: string,
 provider: JsonRpcProvider
): Promise<VestingResponse | null> {
 const contract = new Contract(VESTING_ADDRESS, VESTING_ABI, provider);
 try {
  const schedule = (await contract.schedules(wallet, 0)) as [bigint, bigint, boolean];
  const [amount, releaseTime, scheduleClaimed] = schedule;

  if (amount === BigInt(0)) {
   return null;
  }

  return {
   amount: amount.toString(),
   releaseTime: Number(releaseTime),
   claimed: scheduleClaimed,
  };
 } catch {
  return null;
 }
}

async function getBlockTimestamp(provider: JsonRpcProvider): Promise<number> {
 const block = await provider.getBlock("latest");
 if (!block) {
  throw new Error("Failed to read latest block");
 }
 return block.timestamp;
}

export function useVesting(signer: JsonRpcSigner | null) {
 const [vestingData, setVestingData] = useState<VestingResponse | null>(null);
 const [isClaiming, setIsClaiming] = useState(false);
 const [claimed, setClaimed] = useState(false);
 const [blockTimestamp, setBlockTimestamp] = useState(0);
 const [txHash, setTxHash] = useState<string>("");
 const [txStatus, setTxStatus] = useState<TxStatus>("idle");

 const fetchVesting = useCallback(async (wallet: string) => {
  const provider = new JsonRpcProvider(RPC_URL);
  const chainTimestamp = await getBlockTimestamp(provider);
  const chainSchedule = await getScheduleFromChain(wallet, provider);
  setBlockTimestamp(chainTimestamp);
  setVestingData(chainSchedule);
  setClaimed(chainSchedule?.claimed ?? false);
  return chainSchedule;
 }, []);

 useEffect(() => {
  let cancelled = false;

  const syncBlockTimestamp = async () => {
   try {
    const provider = new JsonRpcProvider(RPC_URL);
    const chainTimestamp = await getBlockTimestamp(provider);
    if (!cancelled) {
     setBlockTimestamp(chainTimestamp);
    }
   } catch {
    if (!cancelled) {
     setBlockTimestamp(0);
    }
   }
  };

  void syncBlockTimestamp();
  const intervalId = window.setInterval(() => {
   void syncBlockTimestamp();
  }, 5000);

  return () => {
   cancelled = true;
   window.clearInterval(intervalId);
  };
 }, []);

 const claim = useCallback(async () => {
  if (!signer) {
   setTxStatus("failed");
   throw new Error("Connect wallet first");
  }

  setIsClaiming(true);
  setTxHash("");
  setTxStatus("submitting");
  try {
   const contract = new Contract(VESTING_ADDRESS, VESTING_ABI, signer);
   const tx = await contract.claim();
   setTxHash(tx.hash);
   setTxStatus("pending");
   await tx.wait();

   const wallet = await signer.getAddress();
   const provider = new JsonRpcProvider(RPC_URL);
   const chainSchedule = await getScheduleFromChain(wallet, provider);

   setVestingData(chainSchedule);
   setClaimed(chainSchedule?.claimed ?? false);

   setTxStatus("confirmed");
   return tx.hash as string;
  } catch (error) {
   setTxStatus("failed");
   throw error;
  } finally {
   setIsClaiming(false);
  }
 }, [signer]);

 return {
  vestingData,
  isClaiming,
  claimed,
  blockTimestamp,
  txHash,
  txStatus,
  fetchVesting,
  claim,
 };
}
