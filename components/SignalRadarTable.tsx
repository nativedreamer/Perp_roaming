import React, { useState } from 'react';
import { QuantSignal } from '../lib/types';
import { formatPrice } from '../lib/indicators';
import {
  TrendingUp,
  TrendingDown,
  Search,
  Zap,
  Filter,
  CheckCircle2,
  Layers,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';

interface SignalRadarTableProps {
  signals: QuantSignal[];
  onSelectPair: (symbol: string) => void;
  onInstantTrade: (signal: QuantSignal) => void;
  onOpenManualAnalysis?: (symbol: string) => void;
  selectedSymbol: string;
  isScanning: boolean;
  scanProgress: number;
  totalMonitoredPairs?: number;
  currentScanningSymbol?: string;
  timeframe?: string;
  onSelectTimeframe?: (tf: string) => void;
}

export const SignalRadarTable: React.FC<SignalRadarTableProps> = ({
  signals,
  onSelectPair,
  onInstantTrade,
  onOpenManualAnalysis,
  selectedSymbol,
  isScanning,
  scanProgress,
  totalMonitoredPairs = 120,
  currentScanningSymbol,
  timeframe = '5m',
  onSelectTimeframe
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'ALL' | 'LONG' | 'SHORT' | 'OB' | 'HIGH_SCORE'>('ALL');

  const TIMEFRAMES = ['1m', '3m', '5m', '15m', '30m', '1h', '4h', '1d'];

  const filteredSignals = signals.filter(sig => {
    if (searchQuery && !sig.symbol.toLowerCase().includes(searchQuery.toLowerCase())) {
      return false;
    }
    if (filterType === 'LONG' && sig.direction !== 'LONG') return false;
    if (filterType === 'SHORT' && sig.direction !== 'SHORT') return false;
    if (filterType === 'OB' && !sig.metrics.orderBlockNearby) return false;
    if (filterType === 'HIGH_SCORE' && sig.strengthScore < 80) return false;
    return true;
  });

  return (
    <div className="glass-surface rounded-3xl p-3 sm:p-5 shadow-xl flex flex-col gap-3">
      {/* Top Controls Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5 pb-2 border-b border-line">
        <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
          <div className="relative w-full sm:w-auto">
            <Search className="w-3.5 h-3.5 text-muted absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search perpetual pair (e.g. BTC, SOL)..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="bg-fill border border-line rounded-lg pl-8 pr-3 py-1.5 text-xs text-fg placeholder-slate-500 focus:border-fg outline-none w-full sm:w-56"
            />
          </div>

          {/* Timeframe Selector Pill in Scanner Table */}
          {onSelectTimeframe && (
            <div className="flex items-center bg-fill rounded-lg p-0.5 border border-line text-xs">
              <span className="text-[10px] text-muted px-1.5 uppercase font-bold hidden sm:inline">Scanner TF:</span>
              <div className="flex items-center gap-0.5">
                {TIMEFRAMES.map((tf) => (
                  <button
                    key={tf}
                    onClick={() => onSelectTimeframe(tf)}
                    className={`px-1.5 py-0.5 rounded text-[11px] font-bold transition-all ${
                      timeframe === tf
                        ? 'bg-fg text-bg '
                        : 'text-muted hover:text-fg'
                    }`}
                  >
                    {tf}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Continuous Sweep Progress & Status */}
          <div className="hidden xl:flex items-center gap-2 text-[11px] text-muted">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 " />
            <span>
              {signals.length} live · {totalMonitoredPairs} perps · {timeframe}
              {currentScanningSymbol ? ` · ${currentScanningSymbol}` : ''}
            </span>
            <div className="w-16 h-1.5 bg-fill rounded-full overflow-hidden">
              <div
                className="h-full bg-fg transition-all"
                style={{ width: `${Math.max(scanProgress, 10)}%` }}
              />
            </div>
          </div>
        </div>

        {/* Filter buttons & Manual Analysis CTA */}
        <div className="flex items-center gap-1.5 text-xs overflow-x-auto pb-1 lg:pb-0">
          {onOpenManualAnalysis && (
            <button
              onClick={() => onOpenManualAnalysis(selectedSymbol)}
              className="px-2.5 py-1 rounded text-[11px] font-bold text-fg bg-fill border border-line hover:bg-fill flex items-center gap-1 transition-colors whitespace-nowrap "
            >
              <Zap className="w-3 h-3 text-fg" />
              Manual Analyses
            </button>
          )}
          {(['ALL', 'LONG', 'SHORT', 'OB', 'HIGH_SCORE'] as const).map(f => (
            <button
              key={f}
              onClick={() => setFilterType(f)}
              className={`px-2.5 py-1 rounded text-[11px] font-medium whitespace-nowrap transition-colors ${
                filterType === f
                  ? 'bg-fill text-fg border border-line'
                  : 'text-muted hover:text-fg bg-fill border border-line'
              }`}
            >
              {f === 'ALL' && 'All Pairs'}
              {f === 'LONG' && 'Longs Only'}
              {f === 'SHORT' && 'Shorts Only'}
              {f === 'OB' && 'OB Confluence'}
              {f === 'HIGH_SCORE' && 'Score ≥ 80'}
            </button>
          ))}
        </div>
      </div>

      {/* Signals Table */}
      <div className="overflow-x-auto">
        {filteredSignals.length === 0 ? (
          <div className="p-8 text-center bg-fill rounded-lg border border-line text-xs text-muted">
            {isScanning ? 'Radar is actively sweeping Binance Perpetual order books...' : 'No active pairs matching this filter.'}
          </div>
        ) : (
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-line text-muted text-[10px] uppercase">
                <th className="py-2 px-2.5">Pair</th>
                <th className="py-2 px-2.5">Signal</th>
                <th className="py-2 px-2.5">Entry Price</th>
                <th className="py-2 px-2.5">Score</th>
                <th className="py-2 px-2.5">Agree</th>
                <th className="py-2 px-2.5">Rel Vol</th>
                <th className="py-2 px-2.5">TP1 Target</th>
                <th className="py-2 px-2.5">Stop Loss</th>
                <th className="py-2 px-2.5 text-right">Instant Fill Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {filteredSignals.map(sig => {
                const isSelected = sig.symbol === selectedSymbol;
                const isLong = sig.direction === 'LONG';
                return (
                  <tr
                    key={sig.id}
                    onClick={() => onSelectPair(sig.symbol)}
                    className={`cursor-pointer transition-colors ${
                      isSelected ? 'bg-fill' : 'hover:bg-fill'
                    }`}
                  >
                    {/* Symbol */}
                    <td className="py-2.5 px-2.5 font-bold text-fg flex items-center gap-1.5">
                      <span className="text-fg">{sig.symbol}</span>
                      <span className="text-[10px] text-muted font-normal">PERP</span>
                    </td>

                    {/* Direction */}
                    <td className="py-2.5 px-2.5">
                      {sig.confluence?.entryState === 'flat' ? (
                        <span className="rounded-full bg-fill px-2 py-1 text-[10px] font-semibold text-muted">FLAT</span>
                      ) : (
                        <span className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-semibold ${isLong ? 'bg-green-soft text-green' : 'bg-red-soft text-red'}`}>
                          {isLong ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                          {sig.direction}
                        </span>
                      )}
                    </td>

                    {/* Entry */}
                    <td className="py-2.5 px-2.5 text-fg">
                      ${formatPrice(sig.entryPrice)}
                    </td>

                    {/* Strength Score with visual bar */}
                    <td className="py-2.5 px-2.5 font-semibold tabular-nums">
                      {sig.confluence ? (
                        <span>
                          {sig.confluence.score > 0 ? '+' : ''}
                          {sig.confluence.score}
                          <span className="ml-2 text-muted">{'●'.repeat(sig.confluence.stars)}{'○'.repeat(5 - sig.confluence.stars)}</span>
                        </span>
                      ) : (
                        <span>{sig.strengthScore}</span>
                      )}
                    </td>
                    <td className="py-2.5 px-2.5 text-muted tabular-nums">
                      {sig.confluence ? `${sig.confluence.agree} of ${sig.confluence.scripts || 20}` : sig.metrics.orderBlockNearby ? 'OB' : '—'}
                    </td>

                    {/* Rel Vol */}
                    <td className="py-2.5 px-2.5 text-muted">
                      {sig.metrics.relVolumePct}%
                    </td>

                    {/* TP1 */}
                    <td className="py-2.5 px-2.5 text-green font-medium">
                      ${formatPrice(sig.tp1Price)}
                    </td>

                    {/* SL */}
                    <td className="py-2.5 px-2.5 text-red font-medium">
                      ${formatPrice(sig.slPrice)}
                    </td>

                    {/* Actions */}
                    <td className="py-2.5 px-2.5 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {onOpenManualAnalysis && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onOpenManualAnalysis(sig.symbol);
                            }}
                            className="py-1 px-2 rounded bg-fill hover:bg-fill border border-line text-muted hover:text-fg text-[11px] font-medium transition-all"
                            title="Open Manual Deep Quant Analysis"
                          >
                            Analyze
                          </button>
                        )}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onInstantTrade(sig);
                          }}
                          className="py-1 px-2.5 rounded bg-fill hover:bg-cyan-900 border border-line text-fg text-[11px] font-semibold flex items-center gap-1  transition-all whitespace-nowrap"
                        >
                          <Zap className="w-3 h-3 text-fg" />
                          1-Click Fill
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};
