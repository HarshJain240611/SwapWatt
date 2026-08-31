"use client";

import { useState, useCallback, createContext, useContext, type ReactNode } from "react";
import {
  isConnected,
  isAllowed,
  requestAccess,
  getAddress,
  signTransaction,
} from "@stellar/freighter-api";
import { NETWORK_PASSPHRASE } from "@/lib/stellar";

interface WalletState {
  address: string | null;
  connected: boolean;
  connecting: boolean;
  error: string | null;
}

interface WalletContextType extends WalletState {
  connect: () => Promise<void>;
  disconnect: () => void;
  signXDR: (xdr: string) => Promise<string>;
}

const WalletContext = createContext<WalletContextType | null>(null);

export function useWallet(): WalletContextType {
  const ctx = useContext(WalletContext);
  if (!ctx) throw new Error("useWallet must be used within WalletProvider");
  return ctx;
}

export function WalletProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<WalletState>({
    address: null,
    connected: false,
    connecting: false,
    error: null,
  });

  const connect = useCallback(async () => {
    setState((s) => ({ ...s, connecting: true, error: null }));
    try {
      const conn = await isConnected();
      if (!conn.isConnected) {
        throw new Error("Freighter is not installed");
      }
      const allowed = await isAllowed();
      if (!allowed.isAllowed) {
        await requestAccess();
      }
      const { address } = await getAddress();
      setState({ address, connected: true, connecting: false, error: null });
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Failed to connect wallet";
      setState((s) => ({ ...s, connecting: false, error: msg }));
    }
  }, []);

  const disconnect = useCallback(() => {
    setState({ address: null, connected: false, connecting: false, error: null });
  }, []);

  const signXDR = useCallback(
    async (xdr: string) => {
      if (!state.address) throw new Error("Not connected");
      const result = await signTransaction(xdr, {
        networkPassphrase: NETWORK_PASSPHRASE,
      });
      return result.signedTxXdr;
    },
    [state.address],
  );

  return (
    <WalletContext.Provider value={{ ...state, connect, disconnect, signXDR }}>
      {children}
    </WalletContext.Provider>
  );
}
