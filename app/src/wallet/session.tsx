import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { Instruction } from "@solana/kit";
import { useConfig } from "../config/context";
import {
  connectSolana,
  connectSolanaSilent,
  disconnectSolana,
  solanaSigner,
  watchSolanaWallets,
  watchWalletAccountChanges,
  type SolanaSigner,
  type SolanaWalletLike,
} from "./solana";
import { friendlySolanaError, sendSolanaInstructions, signSolanaV0Base64 } from "./tx";

const SAVED_WALLET_KEY = "hlo.wallet";

function readSavedWallet(): string | null {
  try {
    return typeof window !== "undefined" && typeof window.localStorage?.getItem === "function"
      ? window.localStorage.getItem(SAVED_WALLET_KEY)
      : null;
  } catch {
    return null;
  }
}

function writeSavedWallet(name: string | null): void {
  try {
    if (typeof window === "undefined" || typeof window.localStorage?.setItem !== "function") return;
    if (name) window.localStorage.setItem(SAVED_WALLET_KEY, name);
    else window.localStorage.removeItem(SAVED_WALLET_KEY);
  } catch {
    // ignore storage errors in private/restricted modes
  }
}

export type Session =
  | { kind: "none" }
  | { kind: "wallet"; address: string; walletName: string; walletIcon: string; signer: SolanaSigner };

export interface SessionContextValue {
  session: Session;
  wallets: readonly SolanaWalletLike[];
  connecting: boolean;
  error: string | null;
  connect(wallet: SolanaWalletLike): Promise<void>;
  disconnect(): void;
  sendIxs(instructions: readonly Instruction[], opts?: { computeUnits?: number; priorityMicroLamports?: bigint }): Promise<string>;
  signV0Base64(instructions: readonly Instruction[]): Promise<string>;
}

const SessionCtx = createContext<SessionContextValue | null>(null);

function chainIdForCluster(cluster: "mainnet-beta" | "devnet" | "localnet"): string {
  if (cluster === "devnet") return "solana:devnet";
  if (cluster === "localnet") return "solana:localnet";
  return "solana:mainnet";
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const cfg = useConfig();
  const chain = chainIdForCluster(cfg.cluster);
  const [wallets, setWallets] = useState<SolanaWalletLike[]>([]);
  const [session, setSession] = useState<Session>({ kind: "none" });
  const [activeWallet, setActiveWallet] = useState<SolanaWalletLike | null>(null);
  const [connecting, setConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const autoTriedRef = useRef<string | null>(null);

  useEffect(() => watchSolanaWallets(chain, setWallets), [chain]);

  // Silent auto-reconnect on page refresh using previously connected wallet name
  useEffect(() => {
    if (session.kind !== "none" || wallets.length === 0) return;
    const saved = readSavedWallet();
    if (!saved || autoTriedRef.current === saved) return;
    const match = wallets.find((w) => w.name === saved);
    if (!match) return;

    autoTriedRef.current = saved;
    let alive = true;
    void connectSolanaSilent(match, chain).then((account) => {
      if (!alive) return;
      if (!account) {
        writeSavedWallet(null);
        return;
      }
      try {
        const signer = solanaSigner(match, account, chain);
        setActiveWallet(match);
        setSession({
          kind: "wallet",
          address: account.address,
          walletName: match.name,
          walletIcon: match.icon,
          signer,
        });
      } catch {
        writeSavedWallet(null);
      }
    });
    return () => {
      alive = false;
    };
  }, [wallets, session.kind, chain]);

  // Keep session in sync if user switches accounts or disconnects inside wallet extension
  useEffect(() => {
    if (!activeWallet || session.kind !== "wallet") return;
    return watchWalletAccountChanges(activeWallet, chain, (nextAccount) => {
      if (!nextAccount) {
        writeSavedWallet(null);
        setActiveWallet(null);
        setSession({ kind: "none" });
        return;
      }
      try {
        const signer = solanaSigner(activeWallet, nextAccount, chain);
        setSession({
          kind: "wallet",
          address: nextAccount.address,
          walletName: activeWallet.name,
          walletIcon: activeWallet.icon,
          signer,
        });
      } catch {
        writeSavedWallet(null);
        setActiveWallet(null);
        setSession({ kind: "none" });
      }
    });
  }, [activeWallet, session.kind, chain]);

  const connect = useCallback(
    async (wallet: SolanaWalletLike) => {
      setConnecting(true);
      setError(null);
      try {
        const account = await connectSolana(wallet, chain);
        const signer = solanaSigner(wallet, account, chain);
        autoTriedRef.current = wallet.name;
        writeSavedWallet(wallet.name);
        setActiveWallet(wallet);
        setSession({
          kind: "wallet",
          address: account.address,
          walletName: wallet.name,
          walletIcon: wallet.icon,
          signer,
        });
      } catch (e) {
        setError(friendlySolanaError(e));
      } finally {
        setConnecting(false);
      }
    },
    [chain],
  );

  const disconnect = useCallback(() => {
    writeSavedWallet(null);
    autoTriedRef.current = null;
    if (activeWallet) void disconnectSolana(activeWallet);
    setActiveWallet(null);
    setSession({ kind: "none" });
    setError(null);
  }, [activeWallet]);

  const sendIxs = useCallback(
    async (instructions: readonly Instruction[], opts?: { computeUnits?: number; priorityMicroLamports?: bigint }) => {
      if (session.kind !== "wallet") throw new Error("Connect a Solana wallet first.");
      return sendSolanaInstructions({
        rpcUrl: cfg.solanaRpc,
        signer: session.signer,
        instructions,
        computeUnits: opts?.computeUnits,
        priorityMicroLamports: opts?.priorityMicroLamports,
      });
    },
    [cfg.solanaRpc, session],
  );

  const signV0Base64 = useCallback(
    async (instructions: readonly Instruction[]) => {
      if (session.kind !== "wallet") throw new Error("Connect a Solana wallet first.");
      return signSolanaV0Base64({
        rpcUrl: cfg.solanaRpc,
        signer: session.signer,
        instructions,
      });
    },
    [cfg.solanaRpc, session],
  );

  const value = useMemo<SessionContextValue>(
    () => ({ session, wallets, connecting, error, connect, disconnect, sendIxs, signV0Base64 }),
    [session, wallets, connecting, error, connect, disconnect, sendIxs, signV0Base64],
  );

  return <SessionCtx.Provider value={value}>{children}</SessionCtx.Provider>;
}

export function useSession(): SessionContextValue {
  const ctx = useContext(SessionCtx);
  if (!ctx) throw new Error("useSession must be used inside SessionProvider");
  return ctx;
}
