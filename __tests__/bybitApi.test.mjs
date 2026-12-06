import { test, describe, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { fetchKlines, fetchLivePrice, fetchFundingRate, fetch24hTickers } from '../lib/bybitApi.ts';

const originalFetch = globalThis.fetch;
afterEach(() => { globalThis.fetch = originalFetch; });

function mockBybit(result, retCode = 0) {
  globalThis.fetch = async (url) => {
    assert.match(String(url), /^https:\/\/api\.bybit\.com\/v5\/market\//);
    return new Response(JSON.stringify({ retCode, retMsg: retCode === 0 ? 'OK' : 'error', result }), {
      status: retCode === 0 ? 200 : 400,
      headers: { 'content-type': 'application/json' }
    });
  };
}

describe('Bybit linear market adapter', () => {
  test('maps reverse-ordered Bybit klines into ascending real candles', async () => {
    mockBybit({ list: [['2000', '2', '3', '1', '2.5', '10'], ['1000', '1', '2', '0.5', '2', '20']] });
    const candles = await fetchKlines('BTCUSDT', '5m', 2);
    assert.deepEqual(candles[0], { t: 1000, o: 1, h: 2, l: 0.5, c: 2, v: 20 });
    assert.equal(candles[1].c, 2.5);
  });

  test('maps mark price from the live ticker response', async () => {
    mockBybit({ list: [{ symbol: 'BTCUSDT', markPrice: '43985.05', lastPrice: '43982.30' }] });
    assert.equal(await fetchLivePrice('BTCUSDT'), 43985.05);
  });

  test('maps funding history and 24-hour ticker fields', async () => {
    mockBybit({ list: [{ symbol: 'BTCUSDT', fundingRate: '0.0001' }] });
    assert.equal(await fetchFundingRate('BTCUSDT'), 0.0001);
    mockBybit({ list: [{ symbol: 'BTCUSDT', lastPrice: '100', price24hPcnt: '0.02', highPrice24h: '110', lowPrice24h: '90', turnover24h: '1234' }] });
    assert.deepEqual((await fetch24hTickers()).BTCUSDT, { price: 100, change24h: 2, high: 110, low: 90, volume: 1234 });
  });

  test('propagates API errors instead of returning a fabricated price', async () => {
    mockBybit({}, 10001);
    await assert.rejects(() => fetchLivePrice('BTCUSDT'), /Bybit returned HTTP 400/);
  });
});
