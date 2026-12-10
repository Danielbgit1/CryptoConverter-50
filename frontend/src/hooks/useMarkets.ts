import { useCallback, useEffect, useRef, useState } from "react";
import { fetchMarkets } from "../api";
import type { Coin } from "../types";

type MarketState = {
  coins: Coin[];
  updatedAt: string | null;
  stale: boolean;
  loading: boolean;
  refreshing: boolean;
  error: string | null;
};

const initialState: MarketState = {
  coins: [],
  updatedAt: null,
  stale: false,
  loading: true,
  refreshing: false,
  error: null,
};

export function useMarkets() {
  const [state, setState] = useState<MarketState>(initialState);
  const controller = useRef<AbortController | null>(null);

  const load = useCallback(async (force = false) => {
    controller.current?.abort();
    controller.current = new AbortController();

    setState((current) => ({
      ...current,
      loading: current.coins.length === 0,
      refreshing: current.coins.length > 0,
      error: null,
    }));

    try {
      const data = await fetchMarkets(force, controller.current.signal);

      setState({
        coins: data.coins,
        updatedAt: data.updatedAt,
        stale: data.stale,
        loading: false,
        refreshing: false,
        error: null,
      });
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;

      setState((current) => ({
        ...current,
        loading: false,
        refreshing: false,
        error: error instanceof Error ? error.message : "Something went wrong",
      }));
    }
  }, []);

  useEffect(() => {
    void load();

    const timer = window.setInterval(() => {
      if (!document.hidden) void load();
    }, 90_000);

    const onVisible = () => {
      if (!document.hidden) void load();
    };

    document.addEventListener("visibilitychange", onVisible);

    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
      controller.current?.abort();
    };
  }, [load]);

  return {
    ...state,
    refresh: () => load(true),
  };
}
