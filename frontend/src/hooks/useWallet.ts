"use client";

import { useCallback, useEffect, useState } from "react";
import { BrowserProvider, JsonRpcSigner } from "ethers";

type EthereumRequest = {
 method: string;
 params?: unknown[];
};

type EthereumProvider = {
 request(args: EthereumRequest): Promise<unknown>;
 on(event: "accountsChanged", listener: (accounts: string[]) => void): void;
 on(event: "chainChanged", listener: (chainId: string) => void): void;
 removeListener(event: "accountsChanged", listener: (accounts: string[]) => void): void;
 removeListener(event: "chainChanged", listener: (chainId: string) => void): void;
};

declare global {
 interface Window {
  ethereum?: EthereumProvider;
 }
}

type ConnectWalletResult = {
 signer: JsonRpcSigner;
 address: string;
};

export function useWallet() {
 const [address, setAddress] = useState<string>("");
 const [signer, setSigner] = useState<JsonRpcSigner | null>(null);
 const [isConnecting, setIsConnecting] = useState(false);

 const setDisconnected = useCallback(() => {
  setAddress("");
  setSigner(null);
 }, []);

 const syncSignerWithAddress = useCallback(async (nextAddress: string) => {
  if (typeof window === "undefined" || !window.ethereum) {
   setDisconnected();
   return;
  }

  try {
   const provider = new BrowserProvider(window.ethereum);
   const nextSigner = await provider.getSigner();
   setSigner(nextSigner);
   setAddress(nextAddress);
  } catch {
   setDisconnected();
  }
 }, [setDisconnected]);

 const connectWallet = useCallback(async (): Promise<ConnectWalletResult> => {
  if (typeof window === "undefined" || !window.ethereum) {
   throw new Error("MetaMask is not available");
  }

  setIsConnecting(true);
  try {
   const provider = new BrowserProvider(window.ethereum);
   await provider.send("eth_requestAccounts", []);
   const nextSigner = await provider.getSigner();
   const nextAddress = await nextSigner.getAddress();

   setSigner(nextSigner);
   setAddress(nextAddress);

   return { signer: nextSigner, address: nextAddress };
  } finally {
   setIsConnecting(false);
  }
 }, []);

 useEffect(() => {
  if (typeof window === "undefined" || !window.ethereum) {
   return;
  }

  let cancelled = false;
  const provider = window.ethereum;

  const autoReconnect = async () => {
   try {
    const accounts = (await provider.request({
     method: "eth_accounts",
    })) as string[];

    if (cancelled) {
     return;
    }

    if (accounts[0]) {
     await syncSignerWithAddress(accounts[0]);
    } else {
     setDisconnected();
    }
   } catch {
    if (!cancelled) {
     setDisconnected();
    }
   }
  };

  const handleAccountsChanged = (accounts: string[]) => {
   const nextAddress = accounts[0] ?? "";
   if (!nextAddress) {
    setDisconnected();
    return;
   }
   void syncSignerWithAddress(nextAddress);
  };

  const handleChainChanged = () => {
   window.location.reload();
  };

  void autoReconnect();
  provider.on("accountsChanged", handleAccountsChanged);
  provider.on("chainChanged", handleChainChanged);

  return () => {
   cancelled = true;
   provider.removeListener("accountsChanged", handleAccountsChanged);
   provider.removeListener("chainChanged", handleChainChanged);
  };
 }, [setDisconnected, syncSignerWithAddress]);

 const disconnect = useCallback(() => {
  setDisconnected();
 }, [setDisconnected]);

 return { address, signer, isConnecting, connectWallet, disconnect };
}
