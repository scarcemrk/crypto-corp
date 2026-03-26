"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import AnalyticsCard from "@/components/AnalyticsCard";
import VestingTable from "@/components/VestingCard";
import { useTokenBalance } from "@/hooks/useTokenBalance";
import { useWallet } from "@/hooks/useWallet";
import { useVesting } from "@/hooks/useVesting";
import { NFT_ADDRESS, TOKEN_ADDRESS, VESTING_ADDRESS } from "@/lib/contracts";

type StoredUser = {
 name?: string;
 email?: string;
 wallet: string;
 nft?: string;
 ipfsHash?: string;
 nftMetadataUri?: string;
};

type NftAttribute = {
 trait_type?: string;
 value?: string | number | boolean;
};

type NftMetadata = {
 name?: string;
 description?: string;
 image?: string;
 attributes?: NftAttribute[];
};

export default function DashboardPage() {
 const router = useRouter();
 const { signer, address: connectedWalletAddress, disconnect } = useWallet();
 const { vestingData, claimed, blockTimestamp, isClaiming, txHash, txStatus, fetchVesting, claim } = useVesting(signer);

 const [wallet, setWallet] = useState("");
 const [user, setUser] = useState<StoredUser | null>(null);
 const [isLoading, setIsLoading] = useState(true);
 const [error, setError] = useState("");
 const [metadata, setMetadata] = useState<NftMetadata | null>(null);
 const [isMetadataLoading, setIsMetadataLoading] = useState(false);
 const [metadataFailed, setMetadataFailed] = useState(false);
 const { balance, isLoading: isBalanceLoading, error: balanceError, fetchBalance } = useTokenBalance(wallet);

 useEffect(() => {
  let cancelled = false;
  const storedWallet = localStorage.getItem("wallet");
  const storedUserRaw = localStorage.getItem("user");

  if (!storedWallet || !storedUserRaw) {
   router.replace("/");
   return;
  }

  try {
   const parsedUser = JSON.parse(storedUserRaw) as StoredUser;
   queueMicrotask(() => {
    if (cancelled) return;
    setWallet(storedWallet);
    setUser(parsedUser);
    setIsLoading(false);
   });
  } catch {
   router.replace("/");
   return;
  }

  return () => {
   cancelled = true;
  };
 }, [router]);

 useEffect(() => {
  if (!wallet) return;

  const load = async () => {
   try {
    await fetchVesting(wallet);
   } catch (err) {
    const nextError = err instanceof Error ? err.message : "Failed to load vesting";
    setError(nextError);
   }
  };

  void load();
 }, [wallet, fetchVesting]);

 useEffect(() => {
  if (!wallet) return;
  fetchBalance(wallet);
 }, [wallet, fetchBalance]);

 const ipfsHash = user?.ipfsHash ?? user?.nftMetadataUri ?? "";
 const metadataUri = ipfsHash.startsWith("ipfs://") ? ipfsHash : ipfsHash ? `ipfs://${ipfsHash}` : "";
 const ipfsHttpUri = metadataUri
  ? `https://ipfs.io/ipfs/${metadataUri.replace("ipfs://", "")}`
  : "";
 const imageUrl = metadata?.image
  ? metadata.image.replace("ipfs://", "https://gateway.pinata.cloud/ipfs/")
  : "";

 useEffect(() => {
  if (!ipfsHttpUri) {
   setMetadata(null);
   setMetadataFailed(true);
   return;
  }

  let cancelled = false;

  const loadMetadata = async () => {
   setIsMetadataLoading(true);
   setMetadataFailed(false);

   try {
    const response = await fetch(ipfsHttpUri);
    if (!response.ok) {
     throw new Error(`Metadata request failed (${response.status})`);
    }

    const data = (await response.json()) as NftMetadata;
    if (cancelled) {
     return;
    }
    setMetadata(data);
   } catch {
    if (cancelled) {
     return;
    }
    setMetadata(null);
    setMetadataFailed(true);
   } finally {
    if (!cancelled) {
     setIsMetadataLoading(false);
    }
   }
  };

  void loadMetadata();

  return () => {
   cancelled = true;
  };
 }, [ipfsHttpUri]);

 const handleLogout = () => {
  localStorage.removeItem("wallet");
  localStorage.removeItem("user");
  disconnect();
  router.push("/");
 };

 if (isLoading) {
  return (
   <main style={{ padding: "24px", maxWidth: "960px", margin: "0 auto" }}>
    <p>Loading dashboard...</p>
   </main>
  );
 }

 return (
  <main
   style={{
    maxWidth: "960px",
    margin: "0 auto",
    padding: "24px",
    display: "grid",
    gap: "22px",
   }}
  >
   <section
    style={{
     background: "var(--surface)",
     border: "1px solid var(--line)",
     borderRadius: "16px",
     padding: "20px",
     display: "grid",
     gap: "12px",
     boxShadow: "0 4px 20px rgba(6, 24, 44, 0.08)",
    }}
   >
    <div
     style={{
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      gap: "12px",
     }}
    >
     <h1 style={{ fontSize: "32px", fontWeight: 800, letterSpacing: "0.2px" }}>Dashboard</h1>
     <button
      type="button"
      onClick={handleLogout}
      style={{
       border: "1px solid rgba(180, 35, 24, 0.45)",
       background: "rgba(180, 35, 24, 0.08)",
       color: "#ef6f64",
       fontWeight: 600,
       cursor: "pointer",
       padding: "8px 12px",
       borderRadius: "10px",
       transition: "background 0.2s ease",
      }}
      onMouseEnter={(event) => {
       event.currentTarget.style.background = "rgba(180, 35, 24, 0.15)";
      }}
      onMouseLeave={(event) => {
       event.currentTarget.style.background = "rgba(180, 35, 24, 0.08)";
      }}
     >
      Logout
     </button>
    </div>
    <div style={{ display: "flex", gap: "16px", alignItems: "flex-start" }}>
     <div style={{ flex: 1, display: "grid", gap: "8px" }}>
      <p><span style={{ fontWeight: 600 }}>Name:</span> <span>{user?.name ?? "-"}</span></p>
      <p><span style={{ fontWeight: 600 }}>Email:</span> <span>{user?.email ?? "-"}</span></p>
      <p><span style={{ fontWeight: 600 }}>Wallet:</span> <span>{user?.wallet ?? "-"}</span></p>
     </div>
    </div>
    <p>
     <span style={{ fontWeight: 600 }}>CCT Balance:</span>{" "}
     {isBalanceLoading ? "Loading..." : `${balance} CCT`}
    </p>
    {balanceError ? <p style={{ color: "var(--danger)" }}>{balanceError}</p> : null}
    <p><span style={{ fontWeight: 600 }}>NFT Contract:</span> {NFT_ADDRESS}</p>
    <p><span style={{ fontWeight: 600 }}>Token Contract:</span> {TOKEN_ADDRESS}</p>
    <p><span style={{ fontWeight: 600 }}>Vesting Contract:</span> {VESTING_ADDRESS}</p>
    <section
     style={{
      marginTop: "10px",
      borderTop: "1px solid var(--line)",
      paddingTop: "12px",
      display: "grid",
      gap: "8px",
     }}
    >
     <h2 style={{ fontSize: "20px", fontWeight: 700 }}>NFT Metadata</h2>
     {isMetadataLoading ? (
      <p>Loading metadata...</p>
     ) : metadata ? (
      <>
       {metadata?.image ? (
        <div style={{ display: "flex", justifyContent: "center", marginBottom: "12px" }}>
         <img
          src={imageUrl}
          alt="NFT"
          style={{
           width: "220px",
           height: "220px",
           objectFit: "contain",
           borderRadius: "14px",
           border: "1px solid var(--line)",
           background: "#f7fbff",
           boxShadow: "0 10px 26px rgba(6, 24, 44, 0.14)",
           transition: "transform 0.2s ease",
          }}
          onMouseEnter={(event) => {
           event.currentTarget.style.transform = "scale(1.02)";
          }}
          onMouseLeave={(event) => {
           event.currentTarget.style.transform = "scale(1)";
          }}
         />
        </div>
       ) : null}
       <p><span style={{ fontWeight: 600 }}>Name:</span> {metadata.name ?? "-"}</p>
       <p><span style={{ fontWeight: 600 }}>Description:</span> {metadata.description ?? "-"}</p>
       <div>
        <span style={{ fontWeight: 600 }}>Attributes:</span>
        {metadata.attributes && metadata.attributes.length > 0 ? (
         <ul style={{ marginTop: "6px", paddingLeft: "18px" }}>
          {metadata.attributes.map((attribute, index) => (
           <li key={`${attribute.trait_type ?? "attr"}-${index}`}>
            {attribute.trait_type ?? "-"}: {attribute.value !== undefined ? String(attribute.value) : "-"}
           </li>
          ))}
         </ul>
        ) : (
         <p>-</p>
        )}
       </div>
      </>
     ) : metadataFailed ? (
      <p>-</p>
     ) : (
      <p>-</p>
     )}
    </section>

    {!connectedWalletAddress ? (
     <p style={{ color: "#8a6a00", fontSize: "13px" }}>
      Wallet not connected in MetaMask. Claims will be unavailable until auto-reconnect succeeds.
     </p>
    ) : null}
   </section>

   <section
    style={{
     background: "var(--surface)",
     border: "1px solid var(--line)",
     borderRadius: "16px",
     padding: "18px",
     boxShadow: "0 4px 20px rgba(6, 24, 44, 0.08)",
    }}
   >
    <AnalyticsCard wallet={wallet} />
   </section>

   <section
    style={{
     background: "var(--surface)",
     border: "1px solid var(--line)",
     borderRadius: "16px",
     padding: "18px",
     boxShadow: "0 4px 20px rgba(6, 24, 44, 0.08)",
    }}
   >
    <VestingTable
     vestingData={vestingData}
     claimed={claimed}
     blockTimestamp={blockTimestamp}
     isClaiming={isClaiming}
     txHash={txHash}
     txStatus={txStatus}
     onClaim={claim}
    />
   </section>

   {error ? <p style={{ color: "var(--danger)" }}>{error}</p> : null}
  </main>
 );
}