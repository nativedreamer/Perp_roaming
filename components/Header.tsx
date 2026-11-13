import React, { useState, useEffect } from 'react';
import { PaperAccount, StrategyConfig } from '../lib/types';
import { Sliders, BarChart2, Volume2, VolumeX, Zap, Menu, X, Clock, Activity } from 'lucide-react';

interface HeaderProps { account: PaperAccount; config: StrategyConfig; onOpenSettings: () => void; onOpenBacktest: () => void; onOpenManualAnalysis: () => void; onToggleSound: () => void; onSelectTimeframe: (tf: string) => void; activeScanCount: number; }
const TIMEFRAMES = ['1m', '3m', '5m', '15m', '30m', '1h', '4h', '1d'];

export const Header: React.FC<HeaderProps> = ({ account, config, onOpenSettings, onOpenBacktest, onOpenManualAnalysis, onToggleSound, onSelectTimeframe, activeScanCount }) => {
  const [lagosTime, setLagosTime] = useState('');
  const [utcTime, setUtcTime] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const currentTf = config.scannerTimeframe || '5m';

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setLagosTime(new Intl.DateTimeFormat('en-NG', { timeZone: 'Africa/Lagos', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }).format(now));
      setUtcTime(now.toISOString().slice(11, 19));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return <header className="glass-chrome sticky top-0 z-40 border-b shadow-[0_12px_40px_rgba(0,0,0,.16)]">
    <div className="mx-auto flex max-w-[1720px] items-center justify-between gap-3 px-4 py-3 sm:px-7 lg:px-10">
      <div className="flex min-w-0 items-center gap-3">
        <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-[15px] border border-emerald-100/20 bg-emerald-100/10"><span className="live-pulse h-2 w-2 rounded-full bg-[#b9f6d0]" /></div>
        <div className="min-w-0"><div className="flex items-center gap-2"><a href="/" className="truncate text-[15px] font-semibold tracking-[-0.02em] text-white sm:text-[17px]">perp / roaming</a><span className="hidden rounded-full border border-emerald-100/15 bg-emerald-100/8 px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.16em] text-[#b9f6d0] sm:inline">Quant cockpit</span></div><p className="hidden text-[11px] text-[#9bb3a8] sm:block">Find the signal before the noise</p></div>
      </div>

      <div className="hidden items-center gap-2 text-[11px] text-[#9bb3a8] xl:flex"><span className="flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-[#67e69a]" />Scanning {activeScanCount} pairs</span><span className="h-1 w-1 rounded-full bg-emerald-100/30" /><span>Lagos {lagosTime}</span><span className="h-1 w-1 rounded-full bg-emerald-100/30" /><span>UTC {utcTime}</span></div>

      <div className="flex items-center gap-2">
        <div className="hidden rounded-full border border-white/10 bg-black/15 p-1 lg:flex" aria-label="Choose timeframe">{TIMEFRAMES.map((tf) => <button key={tf} onClick={() => onSelectTimeframe(tf)} className={`pressable rounded-full px-2.5 py-1.5 text-[10px] font-medium ${currentTf === tf ? 'bg-[#b9f6d0] text-[#0b1715]' : 'text-[#9bb3a8] hover:text-white'}`}>{tf}</button>)}</div>
        <div className="hidden items-center gap-2 rounded-full border border-white/10 bg-black/15 px-3 py-2 text-[11px] md:flex"><span className="text-[#9bb3a8]">Equity</span><strong className="text-[#b9f6d0]">${account.equity.toLocaleString('en-US', { maximumFractionDigits: 0 })}</strong></div>
        <button onClick={onToggleSound} className="pressable rounded-full border border-white/10 bg-white/5 p-2 text-[#9bb3a8] hover:text-white" title={config.soundEnabled ? 'Mute audio synthesizer' : 'Enable audio synthesizer'}>{config.soundEnabled ? <Volume2 className="h-3.5 w-3.5 text-[#b9f6d0]" /> : <VolumeX className="h-3.5 w-3.5" />}</button>
        <button onClick={onOpenSettings} className="pressable flex items-center gap-1.5 rounded-full bg-[#b9f6d0] px-3.5 py-2.5 text-xs font-semibold text-[#0b1715] hover:bg-white"><Sliders className="h-3.5 w-3.5" /><span className="hidden sm:inline">Configure</span></button>
        <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="pressable rounded-full border border-white/10 bg-white/5 p-2 text-[#9bb3a8] lg:hidden" aria-label="Toggle navigation menu">{mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}</button>
      </div>
    </div>

    {mobileMenuOpen && <div className="glass-chrome border-t px-4 py-4 lg:hidden"><div className="mb-4 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#9bb3a8]"><Clock className="h-3.5 w-3.5 text-[#b9f6d0]" />Scanner timeframe</div><div className="grid grid-cols-4 gap-2 sm:grid-cols-8">{TIMEFRAMES.map((tf) => <button key={tf} onClick={() => { onSelectTimeframe(tf); setMobileMenuOpen(false); }} className={`pressable rounded-full border py-2 text-xs font-semibold ${currentTf === tf ? 'border-[#b9f6d0]/30 bg-[#b9f6d0] text-[#0b1715]' : 'border-white/10 bg-white/5 text-[#9bb3a8]'}`}>{tf}</button>)}</div><div className="mt-4 grid grid-cols-2 gap-2 border-t border-white/10 pt-4"><button onClick={() => { onOpenManualAnalysis(); setMobileMenuOpen(false); }} className="pressable flex items-center justify-center gap-2 rounded-full border border-[#b9f6d0]/20 bg-[#b9f6d0]/10 py-2.5 text-xs font-semibold text-[#b9f6d0]"><Zap className="h-3.5 w-3.5" />Manual analysis</button><button onClick={() => { onOpenBacktest(); setMobileMenuOpen(false); }} className="pressable flex items-center justify-center gap-2 rounded-full border border-white/10 bg-white/5 py-2.5 text-xs font-semibold text-white"><BarChart2 className="h-3.5 w-3.5" />Backtest</button></div><div className="mt-4 flex items-center justify-between text-[11px] text-[#9bb3a8]"><span>Lagos {lagosTime}</span><span>UTC {utcTime}</span></div></div>}
  </header>;
};
