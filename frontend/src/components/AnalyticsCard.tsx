"use client";

import { useEffect, useState } from "react";
import { formatEther } from "ethers";

type AnalyticsCardProps = {
 wallet: string;
};

type AnalyticsApiResponse = {
 success?: boolean;
 totalVested?: string;
 totalVestingSchedules?: number;
 totalSchedules?: number;
 count?: number;
};

type VestingApiResponse = {
 success?: boolean;
 vesting?: {
  amount?: string;
  releaseTime?: number;
 };
};

export default function AnalyticsCard({ wallet }: AnalyticsCardProps) {
 const [isLoading, setIsLoading] = useState(true);
 const [totalVestedWei, setTotalVestedWei] = useState("0");
 const [totalSchedules, setTotalSchedules] = useState(0);
 const [yourAmountWei, setYourAmountWei] = useState<string | null>(null);
 const [yourReleaseTime, setYourReleaseTime] = useState<number | null>(null);

 useEffect(() => {
  if (!wallet) {
   setIsLoading(false);
   return;
  }

  let cancelled = false;

  const load = async () => {
   setIsLoading(true);
   try {
    const [analyticsResponse, vestingResponse] = await Promise.all([
     fetch("http://localhost:5000/api/analytics/total-vested"),
     fetch(`http://localhost:5000/api/vesting/${wallet}`),
    ]);

    const analyticsData: AnalyticsApiResponse | null = analyticsResponse.ok
     ? ((await analyticsResponse.json()) as AnalyticsApiResponse)
     : null;

    const vestingData: VestingApiResponse | null = vestingResponse.ok
     ? ((await vestingResponse.json()) as VestingApiResponse)
     : null;

    if (cancelled) {
     return;
    }

    const resolvedTotalVested = analyticsData?.totalVested ?? "0";
    const resolvedSchedules =
     analyticsData?.totalVestingSchedules ??
     analyticsData?.totalSchedules ??
     analyticsData?.count ??
     0;

    setTotalVestedWei(resolvedTotalVested);
    setTotalSchedules(resolvedSchedules);
    setYourAmountWei(vestingData?.vesting?.amount ?? null);
    setYourReleaseTime(vestingData?.vesting?.releaseTime ?? null);
   } catch {
    if (cancelled) {
     return;
    }
    setTotalVestedWei("0");
    setTotalSchedules(0);
    setYourAmountWei(null);
    setYourReleaseTime(null);
   } finally {
    if (!cancelled) {
     setIsLoading(false);
    }
   }
  };

  void load();

  return () => {
   cancelled = true;
  };
 }, [wallet]);

 const cardStyle: React.CSSProperties = {
  background: "var(--surface)",
  border: "1px solid var(--line)",
  borderRadius: "16px",
  padding: "16px",
  display: "grid",
  gap: "10px",
 };

 if (isLoading) {
  return (
   <section style={cardStyle}>
    <h2 style={{ fontSize: "20px" }}>Analytics</h2>
    <div style={{ height: "16px", borderRadius: "6px", background: "#e5eaf1", width: "65%" }} />
    <div style={{ height: "16px", borderRadius: "6px", background: "#e5eaf1", width: "55%" }} />
    <div style={{ height: "16px", borderRadius: "6px", background: "#e5eaf1", width: "45%" }} />
    <div style={{ height: "16px", borderRadius: "6px", background: "#e5eaf1", width: "58%" }} />
   </section>
  );
 }

 return (
  <section style={cardStyle}>
   <h2 style={{ fontSize: "20px" }}>Analytics</h2>
   <p>
    <strong>Total CCT Vested:</strong> {formatEther(totalVestedWei)} CCT
   </p>
   <p>
    <strong>Total Vesting Schedules:</strong> {totalSchedules}
   </p>
   <p>
    <strong>Your Vesting Amount:</strong>{" "}
    {yourAmountWei ? `${formatEther(yourAmountWei)} CCT` : "-"}
   </p>
   <p>
    <strong>Your Release Time:</strong>{" "}
    {yourReleaseTime ? new Date(yourReleaseTime * 1000).toLocaleString() : "-"}
   </p>
  </section>
 );
}
