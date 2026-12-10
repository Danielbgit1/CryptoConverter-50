import { useEffect, useRef, useState } from "react";
import { fetchConversion } from "../api";
import { parseAmount } from "../format";
import type { ConvertResponse } from "../types";

type ConversionState = {
  data: ConvertResponse | null;
  loading: boolean;
  error: string | null;
};

export function useConversion(
  source: string,
  target: string,
  amountInput: string,
) {
  const [state, setState] = useState<ConversionState>({
    data: null,
    loading: true,
    error: null,
  });
  const controller = useRef<AbortController | null>(null);

  useEffect(() => {
    const amount = parseAmount(amountInput);

    if (amount === null) {
      setState((current) => ({
        ...current,
        loading: false,
        error: "Enter a valid amount",
      }));
      return;
    }

    const timer = window.setTimeout(() => {
      controller.current?.abort();
      controller.current = new AbortController();

      setState((current) => ({ ...current, loading: true, error: null }));

      fetchConversion(source, target, amount, controller.current.signal)
        .then((data) => {
          setState({ data, loading: false, error: null });
        })
        .catch((error: unknown) => {
          if (error instanceof DOMException && error.name === "AbortError") return;

          setState((current) => ({
            ...current,
            loading: false,
            error: error instanceof Error ? error.message : "Could not convert the amount",
          }));
        });
    }, 260);

    return () => {
      window.clearTimeout(timer);
      controller.current?.abort();
    };
  }, [source, target, amountInput]);

  return state;
}
