"use client";

import { ReactNode, useCallback, useEffect, useState } from "react";

type EthereumRequest = {
 method: string;
 params?: unknown[];
};

type EthereumProvider = {
 request(args: EthereumRequest): Promise<unknown>;
 on(event: "chainChanged", listener: (chainId: string) => void): void;
 removeListener(event: "chainChanged", listener: (chainId: string) => void): void;
};

type NetworkGuardProps = {
 children: ReactNode;
};

const EXPECTED_CHAIN_ID = 80002;
const EXPECTED_CHAIN_ID_HEX = "0x7a69";

function getEthereumProvider(): EthereumProvider | undefined {
 if (typeof window === "undefined") {
  return undefined;
 }
 return (window as Window & { ethereum?: EthereumProvider }).ethereum;
}

export default function NetworkGuard({ children }: NetworkGuardProps) {
 const [isCorrectNetwork, setIsCorrectNetwork] = useState(false);
 const [isChecking, setIsChecking] = useState(true);
 const [isSwitching, setIsSwitching] = useState(false);

 const checkNetwork = useCallback(async () => {
  const provider = getEthereumProvider();
  if (!provider) {
   setIsCorrectNetwork(false);
   setIsChecking(false);
   return;
  }

  setIsChecking(true);
  try {
   const chainIdRaw = (await provider.request({
    method: "eth_chainId",
   })) as string;
   const chainId = Number.parseInt(chainIdRaw, 16);
   setIsCorrectNetwork(chainId === EXPECTED_CHAIN_ID);
  } catch {
   setIsCorrectNetwork(false);
  } finally {
   setIsChecking(false);
  }
 }, []);

 useEffect(() => {
  void checkNetwork();

  const provider = getEthereumProvider();
  if (!provider) {
   return;
  }

  const handleChainChanged = () => {
   void checkNetwork();
  };

  provider.on("chainChanged", handleChainChanged);

  return () => {
   provider.removeListener("chainChanged", handleChainChanged);
  };
 }, [checkNetwork]);

 const handleSwitchNetwork = async () => {
  const provider = getEthereumProvider();
  if (!provider) {
   return;
  }

  setIsSwitching(true);
  try {
   await provider.request({
    method: "wallet_switchEthereumChain",
    params: [{ chainId: EXPECTED_CHAIN_ID_HEX }],
   });
   await checkNetwork();
  } catch {
   setIsCorrectNetwork(false);
  } finally {
   setIsSwitching(false);
  }
 };

 if (isChecking || isCorrectNetwork) {
  return <>{children}</>;
 }

 return (
  <div
   style={{
    position: "fixed",
    inset: 0,
    background: "rgba(11, 19, 32, 0.88)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "20px",
    zIndex: 9999,
   }}
  >
   <section
    style={{
     width: "100%",
     maxWidth: "560px",
     background: "#ffffff",
     borderRadius: "14px",
     padding: "24px",
     border: "1px solid #dbe2ea",
     textAlign: "center",
    }}
   >
    <h1 style={{ fontSize: "28px", marginBottom: "10px", color: "#0b1320" }}>
     Wrong Network
    </h1>
    <p style={{ color: "#4b5565", marginBottom: "18px" }}>
     Please switch to Polygon Amoy (Chain ID: 80002)
    </p>
    <button
     type="button"
     onClick={handleSwitchNetwork}
     disabled={isSwitching}
     style={{
      border: "none",
      borderRadius: "10px",
      padding: "11px 16px",
      background: "#0f62fe",
      color: "#ffffff",
      fontWeight: 700,
      cursor: isSwitching ? "not-allowed" : "pointer",
     }}
    >
     {isSwitching ? "Switching..." : "Switch Network"}
    </button>
   </section>
  </div>
 );
}
