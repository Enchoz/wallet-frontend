import { request } from "./client";
import type { Wallet } from "./types";

export type CreateWalletInput = {
  username: string;
  fullName: string;
};

export function createWallet(input: CreateWalletInput): Promise<Wallet> {
  return request<Wallet>("/api/wallets", {
    method: "POST",
    body: {
      username: input.username.trim(),
      fullName: input.fullName.trim(),
    },
  });
}

export function getWalletByUsername(username: string): Promise<Wallet> {
  return request<Wallet>(`/api/wallets/by-username/${encodeURIComponent(username.trim())}`);
}
