import React, { useEffect, useState } from 'react';
import { PaperAccount, StrategyConfig } from '../lib/types';
import { Sliders, BarChart2, Volume2, VolumeX, Zap } from 'lucide-react';

interface HeaderProps {
  account: PaperAccount;
  config: StrategyConfig;
  onOpenSettings: () => void;
  onOpenBacktest: () => void;
  onOpenManualAnalysis: () => void;
  onToggleSound: () => void;
  onSelectTimeframe: (tf: string) => void;
  activeScanCount: number;
}

const TIMEFRAMES = ['1m', '3m', '5m', '15m', '30m', '1h', '4h', '1d'];

export const Header: React.FC<HeaderProps> = ({
  account,
  config,
  onOpenSettings,
  onOpenBacktest,
  onOpenManualAnalysis,
  onToggleSound,
  onSelectTimeframe,
  activeScanCount,
}) => {
  const [clock, setClock] = useState('');
  const [dark, setDark] = useState(false);
  const currentTf = config.scannerTimeframe || '5m';

  useEffect(() => {
    const tick = () =>
      setClock(
        new Intl.DateTimeFormat('en-NG', {
          timeZone: 'Africa/Lagos',
          hour: '2-digit',
          minute: '2-digit',
        }).format(new Date()),
      );
    tick();
    const id = setInterval(tick, 1000);
    setDark(document.documentElement.classList.contains('dark'));
    return () => clearInterval(id);
  }, []);

  function toggleTheme() {
    const next = !document.documentElement.classList.contains('dark');
    document.documentElement.classList.toggle('dark', next);
    localStorage.setItem('perp.theme', next ? 'dark' : 'light');
    setDark(next);
  }

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs text-muted">Perpetual radar</p>
            <h1 className="text-xl font-semibold tracking-tight">Perp Roaming</h1>
          </div>
          <div className="flex items-center gap-2">
            <span className="hidden text-sm text-muted sm:inline">
              {activeScanCount} pairs · Lagos {clock}
            </span>
            <span className="hidden rounded-full bg-fill px-3 py-1 text-sm font-medium tabular-nums md:inline">
              ${account.equity.toLocaleString('en-US', { maximumFractionDigits: 0 })}
            </span>
            <button type="button" onClick={toggleTheme} className="min-h-11 rounded-xl bg-fill px-3 text-sm font-medium">
              {dark ? 'Light' : 'Dark'}
            </button>
            <button type="button" onClick={onToggleSound} className="grid h-11 w-11 place-items-center rounded-xl bg-fill" aria-label="Sound">
              {config.soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4 text-muted" />}
            </button>
            <button type="button" onClick={onOpenSettings} className="flex min-h-11 items-center gap-1.5 rounded-xl bg-fg px-3 text-sm font-medium text-bg">
              <Sliders className="h-4 w-4" />
              <span className="hidden sm:inline">Settings</span>
            </button>
          </div>
        </div>
        <div className="flex gap-1 overflow-x-auto">
          {TIMEFRAMES.map((tf) => (
            <button
              key={tf}
              type="button"
              onClick={() => onSelectTimeframe(tf)}
              className={`min-h-11 shrink-0 rounded-xl px-3 text-sm font-medium ${currentTf === tf ? 'bg-fg text-bg' : 'bg-fill text-muted'}`}
            >
              {tf}
            </button>
          ))}
          <button type="button" onClick={onOpenManualAnalysis} className="min-h-11 shrink-0 rounded-xl bg-fill px-3 text-sm font-medium">
            <Zap className="mr-1 inline h-3.5 w-3.5" />
            Analyse
          </button>
          <button type="button" onClick={onOpenBacktest} className="min-h-11 shrink-0 rounded-xl bg-fill px-3 text-sm font-medium">
            <BarChart2 className="mr-1 inline h-3.5 w-3.5" />
            Backtest
          </button>
        </div>
      </div>
    </header>
  );
};
