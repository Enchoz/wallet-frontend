import { type FormEvent, useState } from "react";
import { asApiError } from "../api/errors";
import type { ApiError, Wallet } from "../api/types";
import { createWallet, getWalletByUsername } from "../api/wallets";
import { ErrorAlert } from "./ErrorAlert";

type HomeScreenProps = {
  onOpen: (wallet: Wallet) => void;
};

export function HomeScreen({ onOpen }: HomeScreenProps) {
  return (
    <>
      <p className="lede">Create a wallet, or open one that already exists.</p>
      <CreateWalletForm onOpen={onOpen} />
      <OpenWalletForm onOpen={onOpen} />
    </>
  );
}

function CreateWalletForm({ onOpen }: HomeScreenProps) {
  const [username, setUsername] = useState("");
  const [fullName, setFullName] = useState("");
  const [clientMessage, setClientMessage] = useState<string | null>(null);
  const [error, setError] = useState<ApiError | null>(null);
  const [inFlight, setInFlight] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight) {
      return;
    }

    const trimmedUsername = username.trim();
    const trimmedFullName = fullName.trim();
    setError(null);
    if (trimmedUsername.length === 0 || trimmedFullName.length === 0) {
      setClientMessage("Username and full name are required.");
      return;
    }

    setClientMessage(null);
    setInFlight(true);
    try {
      onOpen(await createWallet({ username: trimmedUsername, fullName: trimmedFullName }));
    } catch (caught) {
      setError(asApiError(caught));
    } finally {
      setInFlight(false);
    }
  }

  return (
    <section className="card">
      <h2>Create a wallet</h2>
      {clientMessage ? (
        <p className="error" role="alert">
          {clientMessage}
        </p>
      ) : null}
      {error ? <ErrorAlert error={error} /> : null}
      <form onSubmit={onSubmit} aria-busy={inFlight}>
        <label>
          Username
          <input
            name="username"
            value={username}
            autoComplete="username"
            onChange={(event) => setUsername(event.target.value)}
          />
        </label>
        <label>
          Full name
          <input
            name="fullName"
            value={fullName}
            autoComplete="name"
            onChange={(event) => setFullName(event.target.value)}
          />
        </label>
        <button type="submit" disabled={inFlight}>
          {inFlight ? "Creating…" : "Create wallet"}
        </button>
      </form>
    </section>
  );
}

function OpenWalletForm({ onOpen }: HomeScreenProps) {
  const [username, setUsername] = useState("");
  const [clientMessage, setClientMessage] = useState<string | null>(null);
  const [error, setError] = useState<ApiError | null>(null);
  const [inFlight, setInFlight] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight) {
      return;
    }

    const trimmedUsername = username.trim();
    setError(null);
    if (trimmedUsername.length === 0) {
      setClientMessage("Username is required.");
      return;
    }

    setClientMessage(null);
    setInFlight(true);
    try {
      onOpen(await getWalletByUsername(trimmedUsername));
    } catch (caught) {
      setError(asApiError(caught));
    } finally {
      setInFlight(false);
    }
  }

  return (
    <section className="card">
      <h2>Open a wallet</h2>
      {clientMessage ? (
        <p className="error" role="alert">
          {clientMessage}
        </p>
      ) : null}
      {error ? <ErrorAlert error={error} /> : null}
      <form onSubmit={onSubmit} aria-busy={inFlight}>
        <label>
          Username
          <input
            name="username"
            value={username}
            autoComplete="username"
            onChange={(event) => setUsername(event.target.value)}
          />
        </label>
        <button type="submit" disabled={inFlight}>
          {inFlight ? "Opening…" : "Open wallet"}
        </button>
      </form>
    </section>
  );
}
