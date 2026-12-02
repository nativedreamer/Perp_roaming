import React, { useState, useEffect, useRef } from 'react';
import { Bot, Terminal, ShieldAlert, Zap, Radio, CheckCircle2 } from 'lucide-react';
import { PaperOrder, QuantSignal } from '../lib/types';
import { formatPrice } from '../lib/indicators';

interface GrokLogEntry {
  id: string;
  timestamp: string;
  type: 'ANALYSIS' | 'ORDER_FILL' | 'STRATEGY' | 'RISK';
  symbol?: string;
  message: string;
  score?: number;
}

interface GrokQuantFeedProps {
  latestSignal: QuantSignal | null;
  latestFill: PaperOrder | null;
  strategyName: string;
}

export const GrokQuantFeed: React.FC<GrokQuantFeedProps> = ({
  latestSignal,
  latestFill,
  strategyName
}) => {
  const [logs, setLogs] = useState<GrokLogEntry[]>([
    {
      id: 'log-1',
      timestamp: new Date().toLocaleTimeString(),
      type: 'STRATEGY',
      message: 'Weighted book is on. Direction, trigger, structure, higher timeframe, and participation.'
    },
    {
      id: 'log-2',
      timestamp: new Date().toLocaleTimeString(),
      type: 'RISK',
      message: 'Paper account is ready at $10,000. Scale-outs stay at 33%, 33%, and 34%.'
    },
    {
      id: 'log-3',
      timestamp: new Date().toLocaleTimeString(),
      type: 'ANALYSIS',
      symbol: 'BTCUSDT',
      score: 84,
      message: 'Sweeping Binance USDT perpetuals. A flat read stays on the desk. Stars follow the score, not the vote count.'
    }
  ]);

  const feedRef = useRef<HTMLDivElement>(null);

  // When a new signal arrives, log Grok's quant observation
  useEffect(() => {
    if (!latestSignal) return;
    const time = new Date(latestSignal.timestamp).toLocaleTimeString();
    const isOB = latestSignal.metrics?.orderBlockNearby;
    const obText = isOB ? 'inside active Volumetric Order Block zone' : 'trend momentum expansion';

    const newEntry: GrokLogEntry = {
      id: `sig-${Date.now()}-${latestSignal.symbol}`,
      timestamp: time,
      type: 'ANALYSIS',
      symbol: latestSignal.symbol,
      score: latestSignal.strengthScore,
      message: `${latestSignal.direction} signal detected on ${latestSignal.timeframe} (${obText}). Score: ${latestSignal.strengthScore}/100. SL: $${formatPrice(latestSignal.slPrice)} | TP1: $${formatPrice(latestSignal.tp1Price)}`
    };

    setLogs(prev => [newEntry, ...prev.slice(0, 40)]);
  }, [latestSignal]);

  // When a paper order is filled, log execution confirmation
  useEffect(() => {
    if (!latestFill) return;
    const time = new Date(latestFill.executionTime).toLocaleTimeString();
    const newEntry: GrokLogEntry = {
      id: `fill-${latestFill.id}`,
      timestamp: time,
      type: 'ORDER_FILL',
      symbol: latestFill.symbol,
      message: `FILL CONFIRMED: ${latestFill.type} ${latestFill.direction} ${latestFill.symbol} @ $${formatPrice(latestFill.fillPrice)} (Margin: $${(latestFill.margin || 0).toFixed(2)} | ${latestFill.leverage}x). Order ID: #${(latestFill.id || '').slice(-6)}`
    };

    setLogs(prev => [newEntry, ...prev.slice(0, 40)]);
  }, [latestFill]);

  return (
    <div className="glass-surface flex h-[360px] flex-col rounded-3xl p-4">
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <div>
          <p className="text-xs text-muted">Weighted read</p>
          <p className="text-sm font-semibold">{latestSignal?.symbol || 'Waiting for a pair'}</p>
        </div>
        <p className="text-xs text-muted">{strategyName === 'WEIGHTED' ? '20 scripts' : strategyName}</p>
      </div>
      {latestSignal?.confluence && (
        <ul className="mb-3 space-y-2">
          {latestSignal.confluence.groups.map((group) => (
            <li key={group.id} className="flex items-center justify-between text-sm">
              <span>
                {group.label}
                <span className="text-muted"> · {group.weight}%</span>
              </span>
              <span className="font-medium tabular-nums">
                {group.score > 0 ? '+' : ''}
                {group.score}
              </span>
            </li>
          ))}
          <li className="text-xs leading-5 text-muted">{latestSignal.confluence.note}</li>
        </ul>
      )}

      {/* Log Feed */}
      <div
        ref={feedRef}
        className="flex-1 overflow-y-auto space-y-2 pr-1 text-[11px] leading-relaxed"
      >
        {logs.map((log) => {
          let badgeColor = 'text-fg border-line bg-fill';
          let icon = <Terminal className="w-3 h-3 text-fg shrink-0" />;

          if (log.type === 'ORDER_FILL') {
            badgeColor = 'text-green border-line bg-green-soft';
            icon = <CheckCircle2 className="w-3 h-3 text-green shrink-0" />;
          } else if (log.type === 'RISK') {
            badgeColor = 'text-muted border-amber-500/30 bg-fill';
            icon = <ShieldAlert className="w-3 h-3 text-muted shrink-0" />;
          }

          return (
            <div
              key={log.id}
              className="p-1.5 rounded bg-fill border border-line flex items-start gap-2 hover:border-line transition-colors"
            >
              <div className="mt-0.5">{icon}</div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="text-[10px] text-muted">{log.timestamp}</span>
                  {log.symbol && (
                    <span className="font-bold text-fg text-[11px]">{log.symbol}</span>
                  )}
                  {log.score !== undefined && (
                    <span className={`text-[9px] px-1 rounded border ${log.score >= 80 ? 'text-green border-line bg-green-soft' : 'text-muted border-amber-500/30 bg-fill'}`}>
                      {log.score}/100
                    </span>
                  )}
                  <span className={`text-[9px] px-1 rounded border uppercase font-medium ${badgeColor}`}>
                    {log.type}
                  </span>
                </div>
                <p className="text-muted break-words">{log.message}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
