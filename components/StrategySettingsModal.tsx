import React from 'react';
import { StrategyConfig } from '../lib/types';
import { X, Check } from 'lucide-react';

interface StrategySettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: StrategyConfig;
  onUpdateConfig: (newConfig: Partial<StrategyConfig>) => void;
}

const STRATEGIES: { id: StrategyConfig['activeStrategy']; title: string; detail: string }[] = [
  {
    id: 'WEIGHTED',
    title: 'Weighted book',
    detail: 'Twenty scripts. Direction 30, trigger 25, structure 20, higher timeframe 15, participation 10.',
  },
  { id: 'ORDER_BLOCKS_EMA', title: 'Order blocks', detail: 'EMA 10/30 with volumetric order blocks.' },
  { id: 'VWAP_EMA', title: 'VWAP and EMA', detail: 'EMA 9/21, 200 EMA, and session VWAP.' },
  { id: 'HYBRID_CONFLUENCE', title: 'Hybrid', detail: 'Either order-block or VWAP engine can fire.' },
  { id: 'LEO_2_1', title: 'Leo 2:1', detail: 'Supertrend, MACD, EMA 150/250, and risk sizing.' },
];

const TIMEFRAMES = ['1m', '3m', '5m', '15m', '30m', '1h', '4h', '1d'];

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs text-muted">{label}</span>
      {children}
    </label>
  );
}

const inputClass = 'min-h-11 w-full rounded-xl border border-line bg-fill px-3 text-sm text-fg';

export const StrategySettingsModal: React.FC<StrategySettingsModalProps> = ({
  isOpen,
  onClose,
  config,
  onUpdateConfig,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-0 sm:items-center sm:p-4">
      <div className="flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl border border-line bg-surface sm:rounded-3xl">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <div>
            <p className="text-xs text-muted">Scanner</p>
            <h3 className="text-lg font-semibold">Settings</h3>
          </div>
          <button type="button" onClick={onClose} className="grid h-11 w-11 place-items-center rounded-xl bg-fill" aria-label="Close">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-6 overflow-y-auto px-5 py-5">
          <div className="space-y-2">
            <p className="text-sm font-medium">Engine</p>
            {STRATEGIES.map((item) => {
              const on = config.activeStrategy === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onUpdateConfig({ activeStrategy: item.id })}
                  className={`flex w-full items-start gap-3 rounded-2xl border px-4 py-3 text-left ${on ? 'border-fg bg-fill' : 'border-line bg-surface'}`}
                >
                  <span className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border ${on ? 'border-fg bg-fg text-bg' : 'border-line'}`}>
                    {on && <Check className="h-3 w-3" />}
                  </span>
                  <span>
                    <span className="block text-sm font-medium">{item.title}</span>
                    <span className="mt-0.5 block text-xs leading-5 text-muted">{item.detail}</span>
                  </span>
                </button>
              );
            })}
          </div>

          <div>
            <p className="mb-2 text-sm font-medium">Timeframe</p>
            <div className="flex flex-wrap gap-2">
              {TIMEFRAMES.map((tf) => (
                <button
                  key={tf}
                  type="button"
                  onClick={() => onUpdateConfig({ scannerTimeframe: tf })}
                  className={`min-h-11 rounded-xl px-3 text-sm font-medium ${(config.scannerTimeframe || '5m') === tf ? 'bg-fg text-bg' : 'bg-fill text-muted'}`}
                >
                  {tf}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Fast EMA">
              <input className={inputClass} type="number" value={config.fastMA} onChange={(e) => onUpdateConfig({ fastMA: Number(e.target.value) })} />
            </Field>
            <Field label="Slow EMA">
              <input className={inputClass} type="number" value={config.slowMA} onChange={(e) => onUpdateConfig({ slowMA: Number(e.target.value) })} />
            </Field>
            <Field label="ATR length">
              <input className={inputClass} type="number" value={config.atrLength} onChange={(e) => onUpdateConfig({ atrLength: Number(e.target.value) })} />
            </Field>
            <Field label="Stop multiplier">
              <input className={inputClass} type="number" step="0.1" value={config.atrMultiplierSL} onChange={(e) => onUpdateConfig({ atrMultiplierSL: Number(e.target.value) })} />
            </Field>
            <Field label="TP1 × ATR">
              <input className={inputClass} type="number" step="0.1" value={config.tp1Multiplier} onChange={(e) => onUpdateConfig({ tp1Multiplier: Number(e.target.value) })} />
            </Field>
            <Field label="TP2 × ATR">
              <input className={inputClass} type="number" step="0.1" value={config.tp2Multiplier} onChange={(e) => onUpdateConfig({ tp2Multiplier: Number(e.target.value) })} />
            </Field>
            <Field label="TP3 × ATR">
              <input className={inputClass} type="number" step="0.1" value={config.tp3Multiplier} onChange={(e) => onUpdateConfig({ tp3Multiplier: Number(e.target.value) })} />
            </Field>
            <Field label="Auto-fill above">
              <input className={inputClass} type="number" min="40" max="95" value={config.minScoreToExecute} onChange={(e) => onUpdateConfig({ minScoreToExecute: Number(e.target.value) })} />
            </Field>
          </div>
          <p className="text-xs leading-5 text-muted">
            Weighted fills only when a script group is not flat and the absolute score clears this line. Stars come from the score. Agreement is display-only.
          </p>

          <div className="space-y-3">
            <Toggle on={config.useOB} label="Require an order block" onClick={() => onUpdateConfig({ useOB: !config.useOB })} />
            <Toggle on={config.useRSI} label="Use the RSI filter" onClick={() => onUpdateConfig({ useRSI: !config.useRSI })} />
            <Toggle on={config.useVol} label="Require a volume spike" onClick={() => onUpdateConfig({ useVol: !config.useVol })} />
            <Toggle on={config.soundEnabled} label="Sound on fills" onClick={() => onUpdateConfig({ soundEnabled: !config.soundEnabled })} />
          </div>
        </div>

        <div className="border-t border-line p-4">
          <button type="button" onClick={onClose} className="min-h-11 w-full rounded-xl bg-fg text-sm font-medium text-bg">
            Done
          </button>
        </div>
      </div>
    </div>
  );
};

function Toggle({ on, label, onClick }: { on: boolean; label: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="flex min-h-11 w-full items-center justify-between rounded-2xl bg-fill px-4 text-sm">
      <span>{label}</span>
      <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${on ? 'bg-fg text-bg' : 'bg-surface text-muted'}`}>{on ? 'On' : 'Off'}</span>
    </button>
  );
}
