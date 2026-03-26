"use client";

import { useEffect, useMemo, useState } from "react";
import { formatEther } from "ethers";
import { VestingResponse } from "@/lib/api";
import { TxStatus } from "@/hooks/useVesting";

type VestingTableProps = {
  vestingData: VestingResponse | null;
  claimed: boolean;
  blockTimestamp: number;
  isClaiming: boolean;
  txHash: string;
  txStatus: TxStatus;
  onClaim: () => Promise<string>;
};

function formatCountdown(seconds: number): string {
  const safeSeconds = Math.max(0, seconds);
  const days = Math.floor(safeSeconds / 86400);
  const hours = Math.floor((safeSeconds % 86400) / 3600);
  const minutes = Math.floor((safeSeconds % 3600) / 60);

  return `${days}d ${hours}h ${minutes}m`;
}

export default function VestingTable({
  vestingData,
  claimed,
  blockTimestamp,
  isClaiming,
  txHash,
  txStatus,
  onClaim,
}: VestingTableProps) {
  const [error, setError] = useState("");
  const [isAmoy, setIsAmoy] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const checkChain = async () => {
      const ethereum = (window as Window & {
        ethereum?: { request: (args: { method: string }) => Promise<unknown> };
      }).ethereum;

      if (!ethereum) {
        setIsAmoy(false);
        return;
      }

      try {
        const chainIdHex = (await ethereum.request({ method: "eth_chainId" })) as string;
        const chainId = Number.parseInt(chainIdHex, 16);
        if (!cancelled) {
          setIsAmoy(chainId === 80002);
        }
      } catch {
        if (!cancelled) {
          setIsAmoy(false);
        }
      }
    };

    void checkChain();

    return () => {
      cancelled = true;
    };
  }, []);

  const releaseTime = vestingData?.releaseTime ?? 0;
  const isUnlocked = blockTimestamp > releaseTime;

  const remaining = useMemo(() => {
    return Math.max(0, releaseTime - blockTimestamp);
  }, [releaseTime, blockTimestamp]);

  if (!vestingData) {
    return (
      <section
        style={{
          background: "var(--surface)",
          border: "1px solid var(--line)",
          borderRadius: "16px",
          padding: "16px",
          display: "grid",
          gap: "10px",
        }}
      >
        <h2 style={{ fontSize: "20px" }}>Vesting</h2>
        <p style={{ color: "var(--muted)" }}>No vesting schedule found</p>
      </section>
    );
  }

  const formattedAmount = formatEther(vestingData.amount);

  const handleClaim = async () => {
    setError("");
    try {
      await onClaim();
    } catch (err) {
      const nextError = err instanceof Error ? err.message : "Claim failed";
      setError(nextError);
    }
  };

  const truncatedTxHash =
    txHash.length > 12 ? `${txHash.slice(0, 6)}...${txHash.slice(-4)}` : txHash;

  return (
    <section
      style={{
        background: "var(--surface)",
        border: "1px solid var(--line)",
        borderRadius: "16px",
        padding: "16px",
        display: "grid",
        gap: "10px",
      }}
    >
      <h2 style={{ fontSize: "20px" }}>Vesting</h2>
      <div style={{ overflowX: "auto" }}>
        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
            border: "1px solid var(--line)",
            borderRadius: "10px",
          }}
        >
          <thead>
            <tr style={{ background: "#f8fafc" }}>
              <th style={{ borderBottom: "1px solid var(--line)", textAlign: "left", padding: "10px" }}>Amount</th>
              <th style={{ borderBottom: "1px solid var(--line)", textAlign: "left", padding: "10px" }}>Release Time</th>
              <th style={{ borderBottom: "1px solid var(--line)", textAlign: "left", padding: "10px" }}>Status</th>
              <th style={{ borderBottom: "1px solid var(--line)", textAlign: "left", padding: "10px" }}>Action</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style={{ borderBottom: "1px solid var(--line)", padding: "10px" }}>{formattedAmount}</td>
              <td style={{ borderBottom: "1px solid var(--line)", padding: "10px" }}>
                {new Date(releaseTime * 1000).toLocaleString()}
              </td>
              <td style={{ borderBottom: "1px solid var(--line)", padding: "10px" }}>
                <span style={{ color: claimed ? "#067647" : "#b54708", fontWeight: 600 }}>
                  {claimed ? "Claimed" : "Unclaimed"}
                </span>
              </td>
              <td style={{ borderBottom: "1px solid var(--line)", padding: "10px" }}>
                <button
                  type="button"
                  onClick={handleClaim}
                  disabled={claimed || !isUnlocked || isClaiming}
                  style={{
                    border: "none",
                    borderRadius: "8px",
                    padding: "8px 10px",
                    cursor:
                      claimed || !isUnlocked || isClaiming
                        ? "not-allowed"
                        : "pointer",
                    background:
                      claimed || !isUnlocked
                        ? "#9ca3af"
                        : "var(--brand-strong)",
                    color: "#fff",
                    fontWeight: 700,
                  }}
                >
                  {isClaiming ? "Claiming..." : "Claim Tokens"}
                </button>
                {!claimed && !isUnlocked ? (
                  <p style={{ color: "var(--muted)", marginTop: "6px", fontSize: "13px" }}>
                    Unlocks in {formatCountdown(remaining)}
                  </p>
                ) : null}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {txStatus === "submitting" || txStatus === "pending" ? (
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <span
            style={{
              width: "12px",
              height: "12px",
              borderRadius: "50%",
              border: "2px solid #b3d1ff",
              borderTop: "2px solid #0f62fe",
              animation: "spin 1s linear infinite",
            }}
          />
          <p style={{ color: "#0f62fe", fontWeight: 600 }}>Transaction Submitted...</p>
        </div>
      ) : null}

      {txHash ? (
        <p>
          <strong>Tx Hash:</strong> {truncatedTxHash}
          {isAmoy ? (
            <>
              {" "}
              <a
                href={`https://amoy.polygonscan.com/tx/${txHash}`}
                target="_blank"
                rel="noreferrer"
              >
                View on Explorer
              </a>
            </>
          ) : null}
        </p>
      ) : null}

      {txStatus === "confirmed" ? (
        <p style={{ color: "#067647", fontWeight: 600 }}>Transaction Confirmed ✓</p>
      ) : null}

      {txStatus === "failed" ? (
        <p style={{ color: "var(--danger)", fontWeight: 600 }}>
          Transaction failed. Please try again.
        </p>
      ) : null}

      {error ? <p style={{ color: "var(--danger)" }}>{error}</p> : null}

      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </section>
  );
}
