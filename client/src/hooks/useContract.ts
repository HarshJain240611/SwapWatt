"use client";

import { useCallback, useState } from "react";
import { Client as ContractClient, networks } from "contract";
import { useWallet } from "./useWallet";

// Contract address from env if provided, else the one embedded in the bindings.
const CONTRACT_ADDRESS =
  process.env.NEXT_PUBLIC_CONTRACT_ADDRESS ?? networks.testnet.contractId;
const RPC_URL =
  process.env.NEXT_PUBLIC_RPC_URL ?? "https://soroban-testnet.stellar.org";
const NETWORK_PASSPHRASE =
  process.env.NEXT_PUBLIC_NETWORK_PASSPHRASE ??
  "Test SDF Network ; September 2015";

// Read-only client (simulated calls, no wallet signing required).
const readClient = new ContractClient({
  rpcUrl: RPC_URL,
  networkPassphrase: NETWORK_PASSPHRASE,
  contractId: CONTRACT_ADDRESS,
});

// --- Types matching the contract ABI ---
export interface Meter {
  owner: string; // Address
  production: string; // i128
  consumption: string; // i128
  surplus: string; // i128
}

export interface Auction {
  id: string; // u64
  seller: string; // Address
  amount: string; // i128
  min_price: string; // i128
  end: string; // u64
  status: number; // 0=active, 1=settled, 2=cancelled
}

export function useContract() {
  const { address, signXDR } = useWallet();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Build a client that signs on behalf of the connected wallet.
  const signedClient = useCallback(() => {
    if (!address) throw new Error("Wallet not connected");
    return new ContractClient({
      rpcUrl: RPC_URL,
      networkPassphrase: NETWORK_PASSPHRASE,
      contractId: CONTRACT_ADDRESS,
      publicKey: address,
      signTransaction: async (xdr: string) => ({
        signedTxXdr: await signXDR(xdr),
      }),
    });
  }, [address, signXDR]);

  // Submit a state-changing call and wait for finalization.
  const executeTx = useCallback(
    async (run: (client: ContractClient) => Promise<unknown>) => {
      if (!address) throw new Error("Wallet not connected");
      setLoading(true);
      setError(null);
      try {
        const client = signedClient();
        // run() invokes a generated method + signAndSend(), which resolves on finalization.
        const result = await run(client);
        setLoading(false);
        return result;
      } catch (e: unknown) {
        const msg = e instanceof Error ? e.message : "Transaction failed";
        setError(msg);
        setLoading(false);
        throw e;
      }
    },
    [address, signedClient],
  );

  // --- State-changing methods ---
  const registerMeter = useCallback(
    () =>
      executeTx(async (c) => {
        const tx = await c.register_meter({ owner: address! });
        await tx.signAndSend();
      }),
    [executeTx, address],
  );

  const reportProduction = useCallback(
    (units: number) =>
      executeTx(async (c) => {
        const tx = await c.report_production({
          user: address!,
          produced: BigInt(units),
        });
        await tx.signAndSend();
      }),
    [executeTx, address],
  );

  const consumeEnergy = useCallback(
    (units: number) =>
      executeTx(async (c) => {
        const tx = await c.consume_energy({
          user: address!,
          units: BigInt(units),
        });
        await tx.signAndSend();
      }),
    [executeTx, address],
  );

  const createAuction = useCallback(
    (amount: number, minPrice: number, durationSecs: number) =>
      executeTx(async (c) => {
        const tx = await c.create_auction({
          seller: address!,
          amount: BigInt(amount),
          min_price: BigInt(minPrice),
          duration_secs: BigInt(durationSecs),
        });
        await tx.signAndSend();
        return tx.result;
      }),
    [executeTx, address],
  );

  const placeBid = useCallback(
    (auctionId: string | number, price: number) =>
      executeTx(async (c) => {
        const tx = await c.place_bid({
          bidder: address!,
          auction_id: BigInt(auctionId),
          price: BigInt(price),
        });
        await tx.signAndSend();
      }),
    [executeTx, address],
  );

  const finalizeAuction = useCallback(
    (auctionId: string | number) =>
      executeTx(async (c) => {
        const tx = await c.finalize_auction({ auction_id: BigInt(auctionId) });
        await tx.signAndSend();
      }),
    [executeTx],
  );

  const cancelAuction = useCallback(
    (auctionId: string | number) =>
      executeTx(async (c) => {
        const tx = await c.cancel_auction({ auction_id: BigInt(auctionId) });
        await tx.signAndSend();
      }),
    [executeTx],
  );

  // --- Read methods ---
  const getBalance = useCallback(
    async (user?: string): Promise<number> => {
      const addr = user ?? address;
      if (!addr) return 0;
      const tx = await readClient.get_balance({ user: addr });
      return Number(tx.result);
    },
    [address],
  );

  const getCredit = useCallback(
    async (user?: string): Promise<number> => {
      const addr = user ?? address;
      if (!addr) return 0;
      const tx = await readClient.get_credit({ user: addr });
      return Number(tx.result);
    },
    [address],
  );

  const getMeter = useCallback(
    async (user?: string): Promise<Meter | null> => {
      const addr = user ?? address;
      if (!addr) return null;
      const tx = await readClient.get_meter({ owner: addr });
      if (tx.result === null || tx.result === undefined) return null;
      const m = tx.result;
      return {
        owner: String(m.owner),
        production: m.production.toString(),
        consumption: m.consumption.toString(),
        surplus: m.surplus.toString(),
      };
    },
    [address],
  );

  const getAuction = useCallback(
    async (auctionId: string | number): Promise<Auction | null> => {
      const tx = await readClient.get_auction({ auction_id: BigInt(auctionId) });
      const a = tx.result;
      return {
        id: a.id.toString(),
        seller: String(a.seller),
        amount: a.amount.toString(),
        min_price: a.min_price.toString(),
        end: a.end.toString(),
        status: Number(a.status),
      };
    },
    [],
  );

  return {
    loading,
    error,
    contractAddress: CONTRACT_ADDRESS,
    registerMeter,
    reportProduction,
    consumeEnergy,
    createAuction,
    placeBid,
    finalizeAuction,
    cancelAuction,
    getBalance,
    getCredit,
    getMeter,
    getAuction,
  };
}
