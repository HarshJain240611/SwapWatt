"use client";

import { useState, useEffect, useCallback } from "react";
import { useWallet } from "@/hooks/useWallet";
import { useContract } from "@/hooks/useContract";

// --- Stat Card ---
function StatCard({ label, value, unit }: { label: string; value: string | number; unit?: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-sm">
      <p className="text-xs font-medium uppercase tracking-wider text-emerald-400/80">{label}</p>
      <p className="mt-1 text-2xl font-bold text-white">
        {value}
        {unit && <span className="ml-1 text-sm font-normal text-gray-400">{unit}</span>}
      </p>
    </div>
  );
}

// --- Main Dashboard ---
export default function Dashboard() {
  const { address, connected, connect, disconnect, connecting: walletConnecting } = useWallet();
  const {
    loading, error, registerMeter, reportProduction, consumeEnergy,
    createAuction, placeBid, finalizeAuction, cancelAuction,
    getBalance, getCredit, getMeter,
  } = useContract();

  // Dashboard state
  const [balance, setBalance] = useState(0);
  const [credit, setCredit] = useState(0);
  const [meter, setMeter] = useState<{ owner: string; production: string; consumption: string; surplus: string } | null>(null);
  const [activeTab, setActiveTab] = useState<"overview" | "production" | "auctions">("overview");

  // Form states
  const [prodUnits, setProdUnits] = useState("");
  const [consumeUnits, setConsumeUnits] = useState("");
  const [auctionAmount, setAuctionAmount] = useState("");
  const [auctionMinPrice, setAuctionMinPrice] = useState("");
  const [auctionDuration, setAuctionDuration] = useState("");
  const [bidAuctionId, setBidAuctionId] = useState("");
  const [bidPrice, setBidPrice] = useState("");
  const [finalizeId, setFinalizeId] = useState("");
  const [cancelId, setCancelId] = useState("");

  const [txStatus, setTxStatus] = useState<string | null>(null);

  // Refresh user data
  const refresh = useCallback(async () => {
    if (!connected || !address) return;
    try {
      const [b, c, m] = await Promise.allSettled([getBalance(), getCredit(), getMeter()]);
      if (b.status === "fulfilled") setBalance(b.value);
      if (c.status === "fulfilled") setCredit(c.value);
      if (m.status === "fulfilled") setMeter(m.value);
    } catch { /* ignore */ }
  }, [connected, address, getBalance, getCredit, getMeter]);

  useEffect(() => {
    // Load on-chain data once the wallet connects. The fetches are async and
    // resolve to setState only after awaiting the RPC response, so this is
    // external-data loading, not synchronous setState.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    refresh();
  }, [refresh]);

  const handleAction = async (action: () => Promise<unknown>, successMsg: string) => {
    setTxStatus(null);
    try {
      await action();
      setTxStatus(successMsg);
      setTimeout(() => setTxStatus(null), 4000);
      await refresh();
    } catch { /* error already in hook */ }
  };

  // --- Not connected state ---
  if (!connected) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-6">
        <div className="rounded-3xl border border-white/10 bg-white/5 p-12 text-center backdrop-blur-sm">
          <div className="mb-4 text-5xl">⚡</div>
          <h1 className="text-2xl font-bold text-white">P2P Energy Marketplace</h1>
          <p className="mt-2 max-w-sm text-gray-400">
            Connect your Stellar wallet to trade surplus energy on the decentralized grid.
          </p>
          <button
            onClick={connect}
            disabled={walletConnecting}
            className="mt-6 rounded-full bg-emerald-500 px-8 py-3 text-sm font-semibold text-white transition-all hover:bg-emerald-400 disabled:opacity-50"
          >
            {walletConnecting ? "Connecting..." : "Connect Freighter Wallet"}
          </button>
        </div>
      </div>
    );
  }

  // --- Connected dashboard ---
  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Top bar */}
      <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-6 py-4 backdrop-blur-sm">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-500/20 text-sm font-bold text-emerald-400">
            ⚡
          </div>
          <div>
            <p className="text-xs text-gray-400">Connected as</p>
            <p className="font-mono text-sm text-white">{address?.slice(0, 8)}...{address?.slice(-6)}</p>
          </div>
        </div>
        <button
          onClick={disconnect}
          className="rounded-full border border-white/10 px-4 py-2 text-xs font-medium text-gray-400 transition-colors hover:border-red-500/50 hover:text-red-400"
        >
          Disconnect
        </button>
      </div>

      {/* Error / Status */}
      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}
      {txStatus && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
          {txStatus}
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="Energy Balance" value={balance} unit="kWh" />
        <StatCard label="Credits Earned" value={credit} unit="credits" />
        <StatCard
          label="Meter Surplus"
          value={meter ? meter.surplus : "Not registered"}
          unit={meter ? `kWh (${meter.production} produced)` : ""}
        />
      </div>

      {/* Tabs */}
      <div className="flex gap-1 rounded-xl border border-white/10 bg-white/5 p-1">
        {(["overview", "production", "auctions"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 rounded-lg px-4 py-2.5 text-sm font-medium transition-all ${
              activeTab === tab
                ? "bg-emerald-500/20 text-emerald-300"
                : "text-gray-400 hover:text-white"
            }`}
          >
            {tab === "overview" ? "Overview" : tab === "production" ? "Production" : "Auctions"}
          </button>
        ))}
      </div>

      {/* Overview Tab */}
      {activeTab === "overview" && (
        <div className="space-y-4">
          {!meter && (
            <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm">
              <h3 className="text-sm font-semibold text-white">Register Your Smart Meter</h3>
              <p className="mt-1 text-xs text-gray-400">
                Register your meter to start trading energy. Idempotent — safe to run again.
              </p>
              <button
                onClick={() => handleAction(() => registerMeter(), "Meter registered!")}
                disabled={loading}
                className="mt-4 rounded-lg bg-emerald-500 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-emerald-400 disabled:opacity-50"
              >
                Register Meter
              </button>
            </div>
          )}

          {meter && (
            <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm">
              <h3 className="text-sm font-semibold text-white">Quick Actions</h3>
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="flex gap-2">
                  <input
                    value={consumeUnits}
                    onChange={(e) => setConsumeUnits(e.target.value)}
                    placeholder="Units to consume"
                    className="flex-1 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder-gray-500 outline-none focus:border-emerald-500/50"
                  />
                  <button
                    onClick={() => handleAction(() => consumeEnergy(Number(consumeUnits)), "Energy consumed!")}
                    disabled={loading || !consumeUnits}
                    className="rounded-lg border border-white/10 px-4 py-2 text-sm font-medium text-gray-300 transition-colors hover:border-red-500/50 hover:text-red-400 disabled:opacity-50"
                  >
                    Consume
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Production Tab */}
      {activeTab === "production" && (
        <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm">
          <h3 className="text-sm font-semibold text-white">Report Energy Production</h3>
          <p className="mt-1 text-xs text-gray-400">Simulate smart-meter readings to add units to your balance.</p>
          <div className="mt-4 flex gap-3">
            <input
              value={prodUnits}
              onChange={(e) => setProdUnits(e.target.value)}
              placeholder="Units produced"
              type="number"
              className="flex-1 rounded-lg border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white placeholder-gray-500 outline-none focus:border-emerald-500/50"
            />
            <button
              onClick={() => handleAction(() => reportProduction(Number(prodUnits)), "Production reported!")}
              disabled={loading || !prodUnits || !meter}
              className="rounded-lg bg-emerald-500 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-emerald-400 disabled:opacity-50"
            >
              Report
            </button>
          </div>
          {!meter && (
            <p className="mt-2 text-xs text-amber-400/80">Register your meter first on the Overview tab.</p>
          )}
        </div>
      )}

      {/* Auctions Tab */}
      {activeTab === "auctions" && (
        <div className="space-y-4">
          {/* Create Auction */}
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm">
            <h3 className="text-sm font-semibold text-white">Create Auction</h3>
            <p className="mt-1 text-xs text-gray-400">Escrow surplus energy and set a minimum per-unit price.</p>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-4">
              <input
                value={auctionAmount}
                onChange={(e) => setAuctionAmount(e.target.value)}
                placeholder="Amount (kWh)"
                type="number"
                className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder-gray-500 outline-none focus:border-emerald-500/50"
              />
              <input
                value={auctionMinPrice}
                onChange={(e) => setAuctionMinPrice(e.target.value)}
                placeholder="Min price/unit"
                type="number"
                className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder-gray-500 outline-none focus:border-emerald-500/50"
              />
              <input
                value={auctionDuration}
                onChange={(e) => setAuctionDuration(e.target.value)}
                placeholder="Duration (secs)"
                type="number"
                className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder-gray-500 outline-none focus:border-emerald-500/50"
              />
              <button
                onClick={() =>
                  handleAction(
                    () =>
                      createAuction(
                        Number(auctionAmount),
                        Number(auctionMinPrice),
                        Number(auctionDuration),
                      ),
                    "Auction created!",
                  )
                }
                disabled={loading || !auctionAmount || !auctionMinPrice || !auctionDuration}
                className="rounded-lg bg-emerald-500 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-emerald-400 disabled:opacity-50"
              >
                Create
              </button>
            </div>
          </div>

          {/* Place Bid */}
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm">
            <h3 className="text-sm font-semibold text-white">Place Bid</h3>
            <p className="mt-1 text-xs text-gray-400">Bid on an active auction to buy energy at your offered price.</p>
            <div className="mt-4 flex gap-3">
              <input
                value={bidAuctionId}
                onChange={(e) => setBidAuctionId(e.target.value)}
                placeholder="Auction ID"
                className="w-32 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder-gray-500 outline-none focus:border-emerald-500/50"
              />
              <input
                value={bidPrice}
                onChange={(e) => setBidPrice(e.target.value)}
                placeholder="Price per unit"
                type="number"
                className="flex-1 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder-gray-500 outline-none focus:border-emerald-500/50"
              />
              <button
                onClick={() => handleAction(() => placeBid(bidAuctionId, Number(bidPrice)), "Bid placed!")}
                disabled={loading || !bidAuctionId || !bidPrice}
                className="rounded-lg bg-blue-500 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-400 disabled:opacity-50"
              >
                Bid
              </button>
            </div>
          </div>

          {/* Finalize / Cancel */}
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm">
            <h3 className="text-sm font-semibold text-white">Manage Auctions</h3>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="flex gap-2">
                <input
                  value={finalizeId}
                  onChange={(e) => setFinalizeId(e.target.value)}
                  placeholder="Auction ID"
                  className="flex-1 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder-gray-500 outline-none focus:border-emerald-500/50"
                />
                <button
                  onClick={() => handleAction(() => finalizeAuction(finalizeId), "Auction finalized!")}
                  disabled={loading || !finalizeId}
                  className="rounded-lg border border-emerald-500/50 px-4 py-2 text-sm font-medium text-emerald-300 transition-colors hover:bg-emerald-500/10 disabled:opacity-50"
                >
                  Finalize
                </button>
              </div>
              <div className="flex gap-2">
                <input
                  value={cancelId}
                  onChange={(e) => setCancelId(e.target.value)}
                  placeholder="Auction ID"
                  className="flex-1 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder-gray-500 outline-none focus:border-emerald-500/50"
                />
                <button
                  onClick={() => handleAction(() => cancelAuction(cancelId), "Auction cancelled!")}
                  disabled={loading || !cancelId}
                  className="rounded-lg border border-red-500/50 px-4 py-2 text-sm font-medium text-red-300 transition-colors hover:bg-red-500/10 disabled:opacity-50"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Loading overlay */}
      {loading && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="flex flex-col items-center gap-3">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-emerald-500 border-t-transparent" />
            <p className="text-sm text-gray-300">Processing transaction...</p>
          </div>
        </div>
      )}
    </div>
  );
}
