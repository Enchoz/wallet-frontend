import { useState } from "react";
import type { Wallet } from "./api/types";
import { HomeScreen } from "./components/HomeScreen";
import { WalletScreen } from "./components/WalletScreen";

export function App() {
  const [wallet, setWallet] = useState<Wallet | null>(null);

  return (
    <main className="page">
      <header>
        <h1>Mini Wallet</h1>
      </header>
      {wallet ? (
        <WalletScreen wallet={wallet} onClose={() => setWallet(null)} />
      ) : (
        <HomeScreen onOpen={setWallet} />
      )}
    </main>
  );
}
