import { Component, lazy, useCallback, useState, type ComponentType, type ErrorInfo, type LazyExoticComponent, type ReactNode } from "react";
import type { Network } from "../config/validate";

/**
 * A render or effect error unmounts everything under the nearest boundary. Without one the page goes blank.
 * `scope="screen"` is used around each screen so a screen failure leaves the top bar working; the page-wide
 * boundary wraps the whole root. With `onRetry` (a lazily loaded part), the fallback offers "Try again" in
 * place so a chunk that failed to load over a dropped connection does not require a full page reload.
 */
export class ErrorBoundary extends Component<
  { children: ReactNode; network?: Network | null; scope?: "page" | "screen"; onRetry?: () => void; frame?: (body: ReactNode) => ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError(): { failed: boolean } {
    return { failed: true };
  }

  componentDidCatch(error: unknown, info: ErrorInfo) {
    // The message and component stack only, no props or state. React also logs the caught error itself; no error message
    // in this app carries a key.
    console.error("HLO: render error", error instanceof Error ? error.message : String(error), info.componentStack ?? "");
  }

  render() {
    if (!this.state.failed) return this.props.children;
    const onRetry = this.props.onRetry;
    if (onRetry) {
      const retry = (
        <div className="card" role="alert">
          <h1 className="card-h">Something went wrong</h1>
          <p>This part did not load, or it stopped working. Try again. If it keeps failing, reload the page.</p>
          <button
            className="btn primary wide"
            onClick={() => {
              onRetry();
              this.setState({ failed: false });
            }}
          >
            Try again
          </button>
        </div>
      );
      return this.props.frame ? this.props.frame(retry) : retry;
    }
    const body = (
      <div className="card" role="alert">
        <h1 className="card-h">Something went wrong</h1>
        <p>Reload the page. Your positions and balances stay safe on Solana, and after the reload they show here again.</p>
        <button className="btn primary wide" onClick={() => window.location.reload()}>
          Reload
        </button>
      </div>
    );
    if (this.props.scope === "screen") return body;
    return (
      <div className="app">
        <main className="main" style={{ maxWidth: 560 }}>
          {body}
        </main>
      </div>
    );
  }
}

/**
 * A lazily loaded component that can be made afresh: React keeps a failed lazy import's error for good, so "Try again"
 * (an ErrorBoundary's onRetry) needs a new lazy() around the same loader. `load` must be a stable (module-level) function.
 */
// `any` props: the same bound as React's own lazy().
export function useRetryableLazy<T extends ComponentType<any>>(load: () => Promise<{ default: T }>): [LazyExoticComponent<T>, () => void] {
  const [C, setC] = useState(() => lazy(load));
  const retry = useCallback(() => setC(() => lazy(load)), [load]);
  return [C, retry];
}
