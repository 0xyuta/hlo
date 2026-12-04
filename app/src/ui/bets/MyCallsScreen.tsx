import { useEffect, useMemo, useState } from "react";
import { fmtTimeLeft, fmtUsdChip, useBetsFeed, type BetView } from "../../bets/useBets";
import { useSession } from "../../wallet/session";
import { fmtPx } from "../format";

type PositionsTab = "all" | "active" | "past" | "referee";

export interface UserBetEntry {
  bet: BetView;
  side: "yes" | "no" | null;
  amount: bigint;
  claimed: boolean;
  isReferee: boolean;
  isFinished: boolean;
  won: boolean;
  missed: boolean;
  refunded: boolean;
  payoutMicro: bigint;
  needsAction: string | null;
}

export function deriveUserBetEntry(bet: BetView, user: string, nowSec: number): UserBetEntry | null {
  const pos = bet.positions.find((p) => p.user === user) ?? null;
  const isReferee = bet.referees.includes(user);

  let side: "yes" | "no" | null = pos ? pos.side : null;
  let amount = pos ? pos.amount : 0n;
  let claimed = pos ? pos.claimed : false;

  // Fallback for 1-on-1 matchups if R2 summary loaded before full Position RPC accounts
  if (!pos && bet.format === "duel") {
    if (bet.creator === user) {
      side = bet.creatorSide;
      amount = bet.duelStake;
      claimed = bet.status === "settled" && bet.payoutPool > 0n && bet.totalPaidOut >= bet.payoutPool;
    } else if (bet.duelCounterparty === user) {
      side = bet.creatorSide === "yes" ? "no" : "yes";
      amount = bet.duelStake;
      claimed = bet.status === "settled" && bet.payoutPool > 0n && bet.totalPaidOut >= bet.payoutPool;
    }
  }

  if (!side && !isReferee) return null;

  const isFinished = bet.status === "settled" || bet.status === "refunded";
  const won = Boolean(side && bet.status === "settled" && bet.winningSide === side);
  const missed = Boolean(side && bet.status === "settled" && bet.winningSide !== "none" && bet.winningSide !== side);
  const refunded = Boolean(side && bet.status === "refunded");

  let payoutMicro = 0n;
  if (won && side) {
    const winTotal = side === "yes" ? bet.yesTotal : bet.noTotal;
    const pool = bet.payoutPool > 0n ? bet.payoutPool : (bet.totalPot * 98n) / 100n;
    if (winTotal > 0n) payoutMicro = (pool * amount) / winTotal;
  } else if (refunded) {
    payoutMicro = (amount * 99n) / 100n;
  }

  // Highlight actionable states so the user never misses a step
  let needsAction: string | null = null;
  const hasBothSides = bet.yesTotal > 0n && bet.noTotal > 0n;
  const refIdx = bet.referees.indexOf(user);
  const refVoted = refIdx >= 0 && bet.refereeVotes[refIdx] !== "none";

  if ((won || refunded) && !claimed && amount > 0n) {
    needsAction = refunded ? "Withdraw Refund" : "Withdraw Payout";
  } else if (
    isReferee &&
    !refVoted &&
    hasBothSides &&
    (bet.status === "disputed" ||
      ((bet.yesCount > 1 || bet.noCount > 1) &&
        nowSec >= bet.expiryTime &&
        (bet.status === "open" || bet.status === "locked" || bet.status === "proposed")))
  ) {
    needsAction = "Referee Vote Needed";
  } else if (
    bet.mode === "referee" &&
    bet.status === "proposed" &&
    side &&
    bet.proposer !== user
  ) {
    needsAction = "Confirm or Disagree";
  } else if (
    bet.mode === "referee" &&
    (bet.status === "open" || bet.status === "locked") &&
    hasBothSides &&
    nowSec >= bet.expiryTime &&
    side
  ) {
    needsAction = "Report Result";
  }

  return {
    bet,
    side,
    amount,
    claimed,
    isReferee,
    isFinished,
    won,
    missed,
    refunded,
    payoutMicro,
    needsAction,
  };
}

function outcomeBadge(entry: UserBetEntry, nowSec: number): { cls: string; text: string } {
  const { bet } = entry;
  if (entry.won) {
    return {
      cls: "pill-ok",
      text: entry.claimed
        ? `Won · ${fmtUsdChip(entry.payoutMicro)}`
        : `Won · Claim ${fmtUsdChip(entry.payoutMicro)}`,
    };
  }
  if (entry.missed) {
    return { cls: "pill-brand", text: "Missed · Mines HLO" };
  }
  if (entry.refunded) {
    return {
      cls: "pill-plain",
      text: entry.claimed
        ? `Refunded · ${fmtUsdChip(entry.payoutMicro)}`
        : `Refund Ready · ${fmtUsdChip(entry.payoutMicro)}`,
    };
  }
  if (entry.needsAction) {
    return { cls: "pill-warn", text: entry.needsAction };
  }
  if (bet.status === "open") {
    return {
      cls: "pill-brand",
      text: nowSec < bet.lockTime ? "Waiting for Friend" : "Checking Result",
    };
  }
  if (bet.status === "locked") return { cls: "pill-brand", text: "Locked In" };
  if (bet.status === "proposed") return { cls: "pill-warn", text: "Result Proposed" };
  if (bet.status === "disputed") return { cls: "pill-warn", text: "Referee Reviewing" };
  return { cls: "pill-plain", text: bet.status };
}

export function MyCallsScreen({
  onOpenBet,
  onStartCreate,
  onOpenRewards,
}: {
  onOpenBet(betId: bigint): void;
  onStartCreate(): void;
  onOpenRewards(): void;
}) {
  const { session, wallets, connect, connecting } = useSession();
  const user = session.kind === "wallet" ? session.address : null;
  const { bets, loading, error, reload } = useBetsFeed();

  const [view, setView] = useState<PositionsTab>("all");
  const [nowSec, setNowSec] = useState(() => Math.floor(Date.now() / 1000));

  useEffect(() => {
    const t = setInterval(() => setNowSec(Math.floor(Date.now() / 1000)), 10_000);
    return () => clearInterval(t);
  }, []);

  const entries = useMemo(() => {
    if (!user) return [];
    const out: UserBetEntry[] = [];
    for (const bet of bets) {
      const e = deriveUserBetEntry(bet, user, nowSec);
      if (e) out.push(e);
    }
    return out;
  }, [bets, user, nowSec]);

  const activeEntries = useMemo(() => entries.filter((e) => !e.isFinished), [entries]);
  const pastEntries = useMemo(() => entries.filter((e) => e.isFinished), [entries]);
  const refEntries = useMemo(() => entries.filter((e) => e.isReferee), [entries]);

  const stats = useMemo(() => {
    let wonCount = 0;
    let missedCount = 0;
    let totalStaked = 0n;
    for (const e of entries) {
      if (e.won) wonCount++;
      if (e.missed) missedCount++;
      totalStaked += e.amount;
    }
    return {
      activeCount: activeEntries.length,
      wonCount,
      missedCount,
      totalStaked,
    };
  }, [entries, activeEntries.length]);

  const renderCard = (entry: UserBetEntry) => {
    const { bet } = entry;
    const badge = outcomeBadge(entry, nowSec);
    return (
      <article
        key={bet.betId.toString()}
        className="card pos-card"
        onClick={() => onOpenBet(bet.betId)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onOpenBet(bet.betId);
          }
        }}
      >
        <div className="row between wrap" style={{ marginBottom: 8 }}>
          <div className="row wrap">
            <span className="pill pill-plain">#{bet.betId.toString()}</span>
            <span className="pill pill-brand">
              {bet.format === "duel" ? "1-on-1 Matchup" : "Group Pool"}
            </span>
            <span className="pill pill-plain">
              {bet.mode === "price" ? bet.marketSymbol || "Live Price" : "With Friends"}
            </span>
          </div>
          <span className={`pill ${badge.cls}`}>{badge.text}</span>
        </div>

        <h3 className="pos-card-title">{bet.title}</h3>

        {bet.mode === "price" && (
          <div className="pos-price-meta muted small">
            <span>
              Goal: {bet.marketSymbol} {bet.comparator === "gte" ? "≥" : "<"} $
              {fmtPx(Number(bet.targetPrice1e6) / 1e6)}
            </span>
            {bet.settledPrice1e6 > 0n && (
              <span className="mono">Final: ${fmtPx(Number(bet.settledPrice1e6) / 1e6)}</span>
            )}
          </div>
        )}

        <div className="row between wrap pos-card-foot">
          <div className="row wrap small">
            {entry.side ? (
              <span className="pos-your-side">
                Your call:{" "}
                <strong className={entry.side === "yes" ? "up-tag" : "down-tag"}>
                  {entry.side.toUpperCase()} · {fmtUsdChip(entry.amount)}
                </strong>
              </span>
            ) : (
              <span className="pos-your-side">
                Role: <strong>Trusted Referee</strong>
              </span>
            )}
            <span className="muted">·</span>
            <span className="muted">{fmtUsdChip(bet.totalPot)} pot</span>
            {!entry.isFinished && (
              <>
                <span className="muted">·</span>
                <span className="muted">
                  {bet.status === "open" && nowSec < bet.lockTime
                    ? fmtTimeLeft(bet.lockTime, nowSec)
                    : fmtTimeLeft(bet.expiryTime, nowSec)}
                </span>
              </>
            )}
            {entry.isFinished && bet.status === "settled" && (
              <>
                <span className="muted">·</span>
                <span className="muted">{bet.winningSide.toUpperCase()} won</span>
              </>
            )}
          </div>

          <div className="row">
            {entry.missed && (
              <button
                type="button"
                className="btn small"
                onClick={(ev) => {
                  ev.stopPropagation();
                  onOpenRewards();
                }}
              >
                Rewards
              </button>
            )}
            <button
              type="button"
              className={`btn small ${entry.needsAction ? "primary" : ""}`}
              onClick={(ev) => {
                ev.stopPropagation();
                onOpenBet(bet.betId);
              }}
            >
              {entry.needsAction ? `${entry.needsAction} ›` : "Details ›"}
            </button>
          </div>
        </div>
      </article>
    );
  };

  return (
    <section className="positions-page">
      <div className="row between wrap" style={{ marginBottom: 16 }}>
        <div>
          <h1 className="page-title" style={{ marginBottom: 4 }}>My Positions</h1>
          <p className="muted small" style={{ margin: 0 }}>
            Track your active calls, past results, payouts, and missed-call HLO mining.
          </p>
        </div>
        <div className="row wrap">
          <button type="button" className="btn small" onClick={() => void reload()}>
            Refresh
          </button>
          <button type="button" className="btn small primary" onClick={onStartCreate}>
            + New Prediction
          </button>
        </div>
      </div>

      {!user ? (
        <div className="card empty-state">
          <h3 style={{ margin: "0 0 8px" }}>Connect your wallet to see your positions</h3>
          <p className="muted" style={{ margin: "0 0 16px" }}>
            View every active matchup, settled win, missed-call HLO mining record, and referee duty tied to your Solana address.
          </p>
          {wallets.length > 0 ? (
            <div className="row wrap" style={{ justifyContent: "center" }}>
              {wallets.map((w) => (
                <button
                  key={w.name}
                  type="button"
                  className="btn primary"
                  disabled={connecting}
                  onClick={() => void connect(w)}
                >
                  Connect {w.name}
                </button>
              ))}
            </div>
          ) : (
            <p className="muted small" style={{ margin: 0 }}>
              Install Solflare, Phantom, or Backpack on Devnet, then click Connect in the top bar.
            </p>
          )}
        </div>
      ) : (
        <>
          <div className="pos-stats-grid" aria-label="Position summary">
            <div className="card pos-stat-card">
              <span className="muted small">Active</span>
              <strong className="pos-stat-val">{stats.activeCount}</strong>
            </div>
            <div className="card pos-stat-card">
              <span className="muted small">Won</span>
              <strong className="pos-stat-val up-tag">{stats.wonCount}</strong>
            </div>
            <div className="card pos-stat-card">
              <span className="muted small">Missed (HLO)</span>
              <strong className="pos-stat-val brand-tag">{stats.missedCount}</strong>
            </div>
            <div className="card pos-stat-card">
              <span className="muted small">Total Staked</span>
              <strong className="pos-stat-val mono">{fmtUsdChip(stats.totalStaked)}</strong>
            </div>
          </div>

          <div className="filter-pills" role="tablist" aria-label="Filter your positions" style={{ marginBottom: 16 }}>
            <button
              type="button"
              role="tab"
              aria-selected={view === "all"}
              className={`filter-pill ${view === "all" ? "on" : ""}`}
              onClick={() => setView("all")}
            >
              All ({entries.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={view === "active"}
              className={`filter-pill ${view === "active" ? "on" : ""}`}
              onClick={() => setView("active")}
            >
              Active ({activeEntries.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={view === "past"}
              className={`filter-pill ${view === "past" ? "on" : ""}`}
              onClick={() => setView("past")}
            >
              Past Results ({pastEntries.length})
            </button>
            {refEntries.length > 0 && (
              <button
                type="button"
                role="tab"
                aria-selected={view === "referee"}
                className={`filter-pill ${view === "referee" ? "on" : ""}`}
                onClick={() => setView("referee")}
              >
                Referee ({refEntries.length})
              </button>
            )}
          </div>

          {error && <p className="error">{error}</p>}

          {loading && entries.length === 0 ? (
            <div className="card empty-state">
              <p className="muted" style={{ margin: 0 }}>Loading your Solana positions…</p>
            </div>
          ) : entries.length === 0 ? (
            <div className="card empty-state">
              <h3 style={{ margin: "0 0 6px" }}>No positions yet</h3>
              <p className="muted" style={{ margin: "0 0 14px" }}>
                Create a 1-on-1 matchup or join an open prediction — your active calls and past results will show up here automatically.
              </p>
              <button type="button" className="btn primary" onClick={onStartCreate}>
                + New Prediction
              </button>
            </div>
          ) : view === "all" ? (
            <div className="pos-sections">
              {activeEntries.length > 0 && (
                <div>
                  <h2 className="pos-section-h">Active Positions ({activeEntries.length})</h2>
                  <div className="pos-list">{activeEntries.map(renderCard)}</div>
                </div>
              )}
              {pastEntries.length > 0 && (
                <div>
                  <h2 className="pos-section-h">Past Results ({pastEntries.length})</h2>
                  <div className="pos-list">{pastEntries.map(renderCard)}</div>
                </div>
              )}
            </div>
          ) : (
            (() => {
              const list =
                view === "active" ? activeEntries : view === "past" ? pastEntries : refEntries;
              if (list.length === 0) {
                return (
                  <div className="card empty-state">
                    <p className="muted" style={{ margin: 0 }}>
                      {view === "active"
                        ? "No active positions right now."
                        : view === "past"
                          ? "No settled or refunded predictions yet."
                          : "You aren't listed as a referee on any predictions."}
                    </p>
                  </div>
                );
              }
              return <div className="pos-list">{list.map(renderCard)}</div>;
            })()
          )}
        </>
      )}
    </section>
  );
}
