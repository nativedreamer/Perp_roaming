import { Candle } from './types';

// Curated starting list used before Bybit's live instrument discovery completes.
export const INITIAL_POPULAR_PAIRS: string[] = [
  'BTCUSDT', 'ETHUSDT', 'SOLUSDT', 'BNBUSDT', 'XRPUSDT', 'DOGEUSDT', 'SUIUSDT',
  'PEPEUSDT', 'NEARUSDT', 'AVAXUSDT', 'LINKUSDT', 'ADAUSDT', 'SHIBUSDT', 'TIAUSDT',
  'INJUSDT', 'APTUSDT', 'ARBUSDT', 'OPUSDT', 'DOTUSDT', 'ATOMUSDT', 'RENDERUSDT',
  'ICPUSDT', 'KASUSDT', 'FETUSDT', 'WIFUSDT', 'FLOKIUSDT', 'BONKUSDT', 'TONUSDT',
  'TAOUSDT', 'SEIUSDT', 'JUPUSDT', 'PYTHUSDT', 'STRKUSDT', 'STXUSDT', 'AAVEUSDT',
  'MKRUSDT', 'UNIUSDT', 'LTCUSDT', 'BCHUSDT', 'ETCUSDT', 'FILUSDT', 'LDOUSDT',
  'PENDLEUSDT', 'ONDOUSDT', 'CRVUSDT', 'DYDXUSDT', 'RUNEUSDT', 'GALAUSDT',
  'SANDUSDT', 'MANAUSDT', 'AXSUSDT', 'BLURUSDT', 'ENSUSDT', 'BEAMUSDT', 'IMXUSDT',
  'CHZUSDT', 'APEUSDT', 'WLDUSDT', 'BOMEUSDT', 'MEWUSDT', 'POPCATUSDT', 'NEIROUSDT',
  'TURBOUSDT', 'ORDIUSDT', 'MEMEUSDT', 'JASMYUSDT', 'BIGTIMEUSDT', 'NOTUSDT',
  'SUPERUSDT', 'GMXUSDT', 'SNXUSDT', 'WOOUSDT', 'KAVAUSDT', 'FLOWUSDT', 'MINAUSDT',
  'CFXUSDT', 'THETAUSDT', 'ALGOUSDT', 'EGLDUSDT', 'EOSUSDT', 'XTZUSDT', 'ZILUSDT',
  'IOTAUSDT', 'ROSEUSDT', 'GMTUSDT', 'MASKUSDT', 'QNTUSDT', 'WAVESUSDT', 'FXSUSDT',
  'KSMUSDT', '1INCHUSDT', 'ACHUSDT', 'AGLDUSDT', 'AKROUSDT', 'ALICEUSDT', 'ALPHAUSDT',
  'AMBUSDT', 'ANKRUSDT', 'API3USDT', 'ARUSDT', 'ARKMUSDT', 'ASTRUSDT', 'AUDIOUSDT',
  'BAKEUSDT', 'BALUSDT', 'BANDUSDT', 'BATUSDT', 'BICOUSDT', 'BLZUSDT', 'BNTUSDT',
  'CELOUSDT', 'CKBUSDT', 'COMPUSDT', 'COTIUSDT', 'CTKUSDT', 'DARUSDT', 'DENTUSDT',
  'DGBUSDT', 'DUSKUSDT', 'DYMUSDT'
];

export const POPULAR_PERP_PAIRS = INITIAL_POPULAR_PAIRS;

const BYBIT_ENDPOINTS = ['https://api.bybit.com'];
const STABLE_EXCLUSIONS = new Set([
  'USDCUSDT', 'FDUSDUSDT', 'TUSDUSDT', 'BUSDUSDT', 'EURUSDT', 'GBPUSDT',
  'DAIUSDT', 'AEURUSDT', 'USD1USDT', 'USDEUSDT'
]);
const LEVERAGED_SUFFIXES = ['UPUSDT', 'DOWNUSDT', 'BULLUSDT', 'BEARUSDT'];

type BybitEnvelope<T> = {
  retCode: number;
  retMsg: string;
  result?: T;
};

function normalizeSymbol(symbol: string): string {
  const value = symbol.trim().toUpperCase();
  if (value.startsWith('1000PEPE')) return '1000PEPEUSDT';
  if (value.startsWith('1000BONK')) return '1000BONKUSDT';
  if (value.startsWith('1000SATS')) return '1000SATSUSDT';
  if (value.startsWith('1000FLOKI')) return '1000FLOKIUSDT';
  return value;
}

export { normalizeSymbol };

function bybitInterval(interval: string): string {
  const intervals: Record<string, string> = {
    '1m': '1', '3m': '3', '5m': '5', '15m': '15', '30m': '30',
    '1h': '60', '2h': '120', '4h': '240', '6h': '360', '12h': '720',
    '1d': 'D', '1w': 'W', '1M': 'M'
  };
  const value = intervals[interval];
  if (!value) throw new Error(`Unsupported Bybit interval: ${interval}`);
  return value;
}

async function requestBybit<T>(path: string, params: Record<string, string | number>, timeoutMs = 7000): Promise<T> {
  const query = new URLSearchParams({ category: 'linear' });
  for (const [key, value] of Object.entries(params)) query.set(key, String(value));

  let lastError: unknown;
  for (const endpoint of BYBIT_ENDPOINTS) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const response = await fetch(`${endpoint}${path}?${query.toString()}`, {
        signal: controller.signal,
        headers: { Accept: 'application/json' }
      });
      const payload = await response.json() as BybitEnvelope<T>;
      if (!response.ok) throw new Error(`Bybit returned HTTP ${response.status}`);
      if (payload.retCode !== 0 || !payload.result) {
        throw new Error(`Bybit error ${payload.retCode}: ${payload.retMsg || 'unknown error'}`);
      }
      return payload.result;
    } catch (error) {
      lastError = error;
    } finally {
      clearTimeout(timeout);
    }
  }
  throw lastError instanceof Error ? lastError : new Error('Unable to reach Bybit market data');
}

function isUsdtPerpetual(symbol: string, instrument: any): boolean {
  if (instrument.status !== 'Trading') return false;
  if (instrument.contractType !== 'LinearPerpetual') return false;
  if (instrument.quoteCoin !== 'USDT' || !symbol.endsWith('USDT')) return false;
  if (STABLE_EXCLUSIONS.has(symbol)) return false;
  return !LEVERAGED_SUFFIXES.some((suffix) => symbol.endsWith(suffix));
}

/** Fetch all currently trading USDT linear perpetual instruments and sort by live turnover. */
export async function fetchAllAvailablePerpPairs(): Promise<string[]> {
  const instruments: string[] = [];
  let cursor = '';
  do {
    const result = await requestBybit<{ list: any[]; nextPageCursor?: string }>(
      '/v5/market/instruments-info',
      { limit: 1000, ...(cursor ? { cursor } : {}) }
    );
    for (const instrument of result.list || []) {
      if (isUsdtPerpetual(instrument.symbol, instrument)) instruments.push(instrument.symbol);
    }
    cursor = result.nextPageCursor || '';
  } while (cursor);

  const tickers = await fetch24hTickers();
  return instruments
    .filter((symbol) => Number.isFinite(tickers[symbol]?.volume) && tickers[symbol].volume > 0)
    .sort((a, b) => tickers[b].volume - tickers[a].volume);
}

/** Fetches real Bybit linear perpetual candles. Errors are propagated; no synthetic candles are returned. */
export async function fetchKlines(symbol: string, interval = '5m', limit = 200): Promise<Candle[]> {
  const result = await requestBybit<{ list: string[][] }>('/v5/market/kline', {
    symbol: normalizeSymbol(symbol), interval: bybitInterval(interval), limit: Math.min(1000, Math.max(1, limit))
  });
  const candles = (result.list || []).map((k) => ({
    t: Number(k[0]), o: Number(k[1]), h: Number(k[2]), l: Number(k[3]), c: Number(k[4]), v: Number(k[5])
  })).filter((c) => [c.t, c.o, c.h, c.l, c.c, c.v].every((value) => Number.isFinite(value) && value >= 0));
  if (!candles.length) throw new Error(`Bybit returned no candles for ${normalizeSymbol(symbol)}`);
  return candles.sort((a, b) => a.t - b.t);
}

export async function fetchFundingRate(symbol: string): Promise<number> {
  const result = await requestBybit<{ list: Array<{ fundingRate?: string }> }>(
    '/v5/market/funding/history', { symbol: normalizeSymbol(symbol), limit: 1 }
  );
  const rate = Number(result.list?.[0]?.fundingRate);
  if (!Number.isFinite(rate)) throw new Error(`Bybit returned no funding rate for ${normalizeSymbol(symbol)}`);
  return rate;
}

export interface Ticker24h {
  price: number;
  change24h: number;
  high: number;
  low: number;
  volume: number;
}

/** Fetches only real Bybit ticker snapshots. A failed request returns no map, never fabricated values. */
export async function fetch24hTickers(): Promise<Record<string, Ticker24h>> {
  const result = await requestBybit<{ list: any[] }>('/v5/market/tickers', {});
  const map: Record<string, Ticker24h> = {};
  for (const item of result.list || []) {
    const symbol = String(item.symbol || '');
    const values = {
      price: Number(item.lastPrice),
      change24h: Number(item.price24hPcnt) * 100,
      high: Number(item.highPrice24h),
      low: Number(item.lowPrice24h),
      volume: Number(item.turnover24h)
    };
    if (isUsdtPerpetual(symbol, { status: 'Trading', contractType: 'LinearPerpetual', quoteCoin: 'USDT' }) &&
      Object.values(values).every((value) => Number.isFinite(value))) {
      map[symbol] = values;
    }
  }
  return map;
}

/** Fetch the current Bybit mark price for one linear perpetual. */
export async function fetchLivePrice(symbol: string): Promise<number> {
  const result = await requestBybit<{ list: Array<{ markPrice?: string; lastPrice?: string }> }>(
    '/v5/market/tickers', { symbol: normalizeSymbol(symbol) }, 5000
  );
  const price = Number(result.list?.[0]?.markPrice || result.list?.[0]?.lastPrice);
  if (!Number.isFinite(price) || price <= 0) throw new Error(`Bybit returned no live price for ${normalizeSymbol(symbol)}`);
  return price;
}
