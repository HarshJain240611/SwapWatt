import Dashboard from "@/components/Dashboard";
import { WalletProvider } from "@/hooks/useWallet";

export default function Home() {
  return (
    <WalletProvider>
      <main className="flex flex-1 flex-col bg-gray-950 py-10 px-6">
        <header className="mx-auto mb-10 w-full max-w-5xl">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-white">
                ⚡ P2P Energy Marketplace
              </h1>
              <p className="mt-1 text-sm text-gray-400">
                Decentralized energy trading on the Stellar network
              </p>
            </div>
            <div className="hidden rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-xs text-gray-400 sm:block">
              Soroban Smart Contract
            </div>
          </div>
        </header>
        <Dashboard />
      </main>
    </WalletProvider>
  );
}
