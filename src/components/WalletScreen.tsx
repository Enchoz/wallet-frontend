import type { Wallet } from "../api/types";

type WalletScreenProps = {
  wallet: Wallet;
  onClose: () => void;
};

export function WalletScreen({ wallet, onClose }: WalletScreenProps) {
  return (
    <section className="card">
      <h2>{wallet.fullName}</h2>
      <dl>
        <div>
          <dt>Balance</dt>
          <dd>
            {wallet.balance} {wallet.currency}
          </dd>
        </div>
        <div>
          <dt>Wallet id</dt>
          <dd className="mono">{wallet.id}</dd>
        </div>
        <div>
          <dt>Username</dt>
          <dd>{wallet.username}</dd>
        </div>
        <div>
          <dt>Full name</dt>
          <dd>{wallet.fullName}</dd>
        </div>
      </dl>
      <div className="actions">
        <button type="button" className="secondary" onClick={onClose}>
          Close wallet
        </button>
      </div>
    </section>
  );
}
