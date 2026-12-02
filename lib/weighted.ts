import type { Candle } from "./types";
import { scoreConfluence, type ConfluenceRead } from "./weight/confluence";
import type { Timeframe } from "./weight/market-types";

function asTf(tf: string): Timeframe {
  if (tf === "15m" || tf === "1h" || tf === "4h" || tf === "5m") return tf;
  if (tf === "30m") return "15m";
  if (tf === "1d") return "4h";
  return "5m";
}

export function scoreWeighted(candles: Candle[], timeframe: string): ConfluenceRead | null {
  if (candles.length < 80) return null;
  const mapped = candles.map((c) => ({
    time: c.t > 1e12 ? Math.floor(c.t / 1000) : c.t,
    open: c.o,
    high: c.h,
    low: c.l,
    close: c.c,
    volume: c.v,
  }));
  const live = mapped[mapped.length - 1]?.close ?? 0;
  return scoreConfluence(mapped, live, asTf(timeframe));
}
