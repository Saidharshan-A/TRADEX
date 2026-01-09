
import React, { useState, useEffect, useRef } from 'react';
import { GlassCard } from '../components/GlassCard';
import { Button } from '../components/Button';
import { TradeSide, BacktestTrade } from '../types';

const BacktestPage: React.FC<{ onExit: () => void }> = ({ onExit }) => {
  const [status, setStatus] = useState<'SETUP' | 'ACTIVE' | 'FINISHED'>('SETUP');
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [candleCount, setCandleCount] = useState(0);
  const [activeTrade, setActiveTrade] = useState<BacktestTrade | null>(null);
  const [tradeLog, setTradeLog] = useState<BacktestTrade[]>([]);
  
  // Replay animation ref
  const intervalRef = useRef<number | null>(null);

  useEffect(() => {
    if (isPlaying && status === 'ACTIVE') {
      intervalRef.current = window.setInterval(() => {
        setCandleCount(prev => {
          if (prev >= 100) {
            setStatus('FINISHED');
            setIsPlaying(false);
            return prev;
          }
          return prev + 1;
        });
      }, 1000 / speed);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [isPlaying, speed, status]);

  const handleStart = () => setStatus('ACTIVE');
  const handleReset = () => {
    setStatus('SETUP');
    setCandleCount(0);
    setTradeLog([]);
    setActiveTrade(null);
  };

  const handleExecute = (type: TradeSide) => {
    const entryPrice = 45000 + Math.random() * 1000;
    const newTrade: BacktestTrade = { id: Date.now(), type, entry: entryPrice };
    setActiveTrade(newTrade);
  };

  const handleClose = () => {
    if (!activeTrade) return;
    const exitPrice = 45000 + Math.random() * 1000;
    const pnl = activeTrade.type === TradeSide.LONG ? exitPrice - activeTrade.entry : activeTrade.entry - exitPrice;
    const finalTrade: BacktestTrade = { 
      ...activeTrade, 
      exit: exitPrice, 
      pnl, 
      result: pnl > 0 ? 'WIN' : 'LOSS',
      rr: (Math.random() * 3 + 1)
    };
    setTradeLog([finalTrade, ...tradeLog]);
    setActiveTrade(null);
  };

  if (status === 'SETUP') {
    return (
      <div className="max-w-4xl mx-auto p-12 animate-fade-in">
        <GlassCard className="p-12 border-white/5 bg-white/[0.01]">
          <div className="flex justify-between items-start mb-12">
            <div className="space-y-1">
              <h1 className="text-3xl font-light tracking-[0.2em] uppercase">Simulation Setup</h1>
              <p className="text-white/30 text-[10px] tracking-widest uppercase">Temporal Parameters Architecture</p>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-8">
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-widest text-white/40 font-bold ml-1">Instrument</label>
                <select className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-white/20 appearance-none cursor-pointer">
                  <option className="bg-neutral-900">BTC/USDT</option>
                  <option className="bg-neutral-900">EUR/USD</option>
                  <option className="bg-neutral-900">XAU/USD</option>
                  <option className="bg-neutral-900">SPY/USD</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-widest text-white/40 font-bold ml-1">Timeframe</label>
                <div className="grid grid-cols-3 gap-2">
                  {['1m', '5m', '15m', '1h', '4h', '1D'].map(t => (
                    <button key={t} className={`py-2 border border-white/10 rounded-lg text-[10px] uppercase tracking-widest transition-all ${t === '1h' ? 'bg-white text-black font-bold' : 'bg-white/5 hover:bg-white/10'}`}>
                      {t}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-widest text-white/40 font-bold ml-1">Temporal Window</label>
                <div className="flex gap-2">
                  <input type="date" className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-3 text-[10px] text-white/60 focus:outline-none" defaultValue="2024-01-01" />
                  <input type="date" className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-3 text-[10px] text-white/60 focus:outline-none" defaultValue="2024-03-01" />
                </div>
              </div>
            </div>
          </div>
          <div className="mt-12 pt-8 border-t border-white/5 flex gap-4">
            <Button onClick={onExit} variant="ghost" className="flex-1 uppercase tracking-widest text-[10px]">Back to Dashboard</Button>
            <Button onClick={handleStart} variant="primary" className="flex-[2] uppercase tracking-widest text-xs font-bold py-4">Begin Simulation</Button>
          </div>
        </GlassCard>
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-6rem)] grid grid-cols-12 grid-rows-6 gap-4 p-4 animate-fade-in overflow-hidden">
      
      {/* Chart */}
      <div className="col-span-9 row-span-4 relative">
        <GlassCard className="h-full p-0 overflow-hidden border-white/5 bg-black rounded-xl border border-white/10">
          <div className="absolute top-4 left-6 z-10 flex items-center gap-4 text-[10px] uppercase tracking-widest font-bold text-white/40">
            <span>BTC/USDT • 1H</span>
            <div className="flex gap-2 items-center">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
              <span className="text-emerald-400 font-mono">43,124.50</span>
            </div>
          </div>
          
          <div className="w-full h-full flex items-center justify-center relative bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.01)_0,transparent_70%)]">
            <div className="w-full h-px bg-white/[0.02] absolute top-1/2"></div>
            <div className="h-full w-px bg-white/[0.02] absolute left-1/2"></div>
            
            <div className="flex gap-1 items-end h-64 overflow-hidden">
              {Array.from({ length: 40 }).map((_, i) => (
                <div 
                  key={i} 
                  className={`w-3.5 transition-all duration-300 ${i > candleCount ? 'opacity-0 translate-y-4' : 'opacity-100 translate-y-0'}`}
                  style={{ 
                    height: `${30 + Math.sin(i * 0.4) * 40 + Math.random() * 30}%`,
                    backgroundColor: i % 3 === 0 ? 'rgba(248,113,113,0.6)' : 'rgba(16,185,129,0.6)',
                    borderRadius: '1px'
                  }}
                ></div>
              ))}
            </div>

            {activeTrade && (
              <div className="absolute inset-0 pointer-events-none">
                <div className="absolute top-[45%] w-full border-t border-dashed border-white/10 flex justify-end pr-4">
                  <span className="text-[8px] bg-white text-black px-1.5 py-0.5 rounded-sm font-bold uppercase tracking-widest -translate-y-1/2">ENTRY ACTIVE</span>
                </div>
              </div>
            )}
          </div>
        </GlassCard>
      </div>

      {/* Controls */}
      <div className="col-span-3 row-span-4 space-y-4">
        <GlassCard className="h-full border-white/5 bg-white/[0.01] flex flex-col">
          <h2 className="text-[10px] uppercase tracking-widest font-bold text-white/40 mb-8">Simulation Controls</h2>
          
          <div className="space-y-6 flex-1">
            <div className="grid grid-cols-2 gap-4">
              <button 
                disabled={activeTrade !== null}
                onClick={() => handleExecute(TradeSide.LONG)}
                className="py-4 bg-emerald-500/5 border border-emerald-500/10 text-emerald-400 text-[10px] font-bold uppercase tracking-[0.2em] rounded-xl hover:bg-emerald-500/10 transition-all disabled:opacity-10"
              >
                Execute Long
              </button>
              <button 
                disabled={activeTrade !== null}
                onClick={() => handleExecute(TradeSide.SHORT)}
                className="py-4 bg-orange-500/5 border border-orange-500/10 text-orange-400 text-[10px] font-bold uppercase tracking-[0.2em] rounded-xl hover:bg-orange-500/10 transition-all disabled:opacity-10"
              >
                Execute Short
              </button>
            </div>
            
            <Button 
              disabled={!activeTrade}
              onClick={handleClose}
              variant="secondary" 
              className="w-full py-4 text-[10px] uppercase tracking-widest border-white/10 font-bold"
            >
              Liquidate Asset
            </Button>

            <div className="pt-8 border-t border-white/5 space-y-5">
              <div className="flex justify-between items-center">
                <span className="text-[10px] text-white/20 uppercase tracking-widest font-bold">State</span>
                <span className={`text-[10px] font-bold uppercase ${activeTrade ? 'text-white' : 'text-white/10'}`}>
                  {activeTrade ? activeTrade.type : 'Neutral'}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[10px] text-white/20 uppercase tracking-widest font-bold">Session PnL</span>
                <span className={`text-[10px] font-bold uppercase ${activeTrade ? 'text-emerald-400' : 'text-white/10'}`}>
                  {activeTrade ? '+$842.20' : '--'}
                </span>
              </div>
            </div>
          </div>
        </GlassCard>
      </div>

      {/* Bottom Control Bar */}
      <div className="col-span-9 row-span-1">
        <GlassCard className="h-full flex items-center justify-between px-8 border-white/5 bg-white/[0.01]">
          <div className="flex items-center gap-8">
            <button onClick={handleReset} className="text-white/20 hover:text-white transition-colors" title="Restart">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
            </button>
            <button 
              onClick={() => setIsPlaying(!isPlaying)} 
              className="w-12 h-12 rounded-full bg-white text-black flex items-center justify-center hover:scale-105 transition-all shadow-lg"
            >
              {isPlaying ? (
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z"/></svg>
              ) : (
                <svg className="w-5 h-5 ml-1" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
              )}
            </button>
            <button onClick={() => setCandleCount(c => c + 1)} className="text-white/20 hover:text-white transition-colors">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 5l7 7-7 7M5 5l7 7-7 7" /></svg>
            </button>
          </div>

          <div className="flex-1 max-w-2xl px-12">
            <div className="h-0.5 bg-white/5 rounded-full w-full relative">
              <div className="h-full bg-white transition-all duration-300" style={{ width: `${(candleCount / 100) * 100}%` }}></div>
            </div>
            <div className="flex justify-between mt-3 text-[8px] uppercase tracking-[0.3em] font-bold text-white/10">
              <span>{candleCount}% Temporal Completion</span>
            </div>
          </div>

          <div className="flex items-center gap-4">
             <div className="flex gap-2">
               {[1, 5, 20].map(s => (
                 <button 
                  key={s} 
                  onClick={() => setSpeed(s)}
                  className={`px-3 py-1 rounded-md text-[9px] font-bold tracking-widest transition-all ${speed === s ? 'bg-white/10 text-white' : 'text-white/20 hover:text-white'}`}
                 >
                   {s}x
                 </button>
               ))}
             </div>
          </div>
        </GlassCard>
      </div>

      {/* Log */}
      <div className="col-span-3 row-span-2 overflow-hidden">
        <GlassCard className="h-full flex flex-col border-white/5 bg-white/[0.01]">
          <h2 className="text-[10px] uppercase tracking-widest font-bold text-white/40 mb-4">Historical Sequence</h2>
          <div className="flex-1 overflow-y-auto custom-scrollbar pr-2 space-y-2">
            {tradeLog.map(trade => (
              <div key={trade.id} className="p-3 bg-white/[0.01] border border-white/5 rounded-lg flex justify-between items-center">
                <div>
                  <p className="text-[9px] font-bold uppercase tracking-widest text-white/80">{trade.type} EXECUTION</p>
                  <p className="text-[8px] text-white/20 font-mono">PNL FACTOR: {(trade.rr || 1).toFixed(2)}</p>
                </div>
                <div className={`text-[10px] font-bold ${trade.result === 'WIN' ? 'text-emerald-400' : 'text-red-400'}`}>
                  {trade.pnl && trade.pnl > 0 ? '+' : ''}${trade.pnl?.toFixed(2)}
                </div>
              </div>
            ))}
            {tradeLog.length === 0 && (
              <div className="h-full flex items-center justify-center text-[9px] uppercase tracking-widest text-white/10 font-bold italic">
                Awaiting sequence initialization
              </div>
            )}
          </div>
        </GlassCard>
      </div>

      {/* Finished Modal */}
      {status === 'FINISHED' && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/95 backdrop-blur-2xl animate-fade-in p-8">
           <GlassCard className="w-full max-w-2xl p-16 relative border-white/10 shadow-[0_0_100px_rgba(255,255,255,0.03)]">
              <button onClick={handleReset} className="absolute top-8 right-8 text-white/20 hover:text-white transition-colors">
                 <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
              <div className="text-center mb-16 space-y-2">
                <h1 className="text-4xl font-extralight tracking-[0.3em] uppercase">Session Analysis</h1>
                <p className="text-white/20 text-[10px] tracking-widest uppercase">Systematic breakdown complete</p>
              </div>
              <div className="grid grid-cols-3 gap-12 mb-16">
                 <div className="text-center space-y-2 border-r border-white/5">
                   <p className="text-[10px] text-white/30 uppercase tracking-widest font-bold">Accuracy</p>
                   <p className="text-3xl font-light tracking-tight text-white/90">72%</p>
                 </div>
                 <div className="text-center space-y-2 border-r border-white/5">
                   <p className="text-[10px] text-white/30 uppercase tracking-widest font-bold">Sharpe</p>
                   <p className="text-3xl font-light tracking-tight text-white/90">2.8</p>
                 </div>
                 <div className="text-center space-y-2">
                   <p className="text-[10px] text-white/30 uppercase tracking-widest font-bold">Return</p>
                   <p className="text-3xl font-light tracking-tight text-emerald-400">+$3.1k</p>
                 </div>
              </div>
              <div className="flex gap-4">
                 <Button onClick={handleReset} variant="secondary" className="flex-1 uppercase tracking-widest text-[10px] font-bold py-4">New Sequence</Button>
                 <Button onClick={onExit} variant="primary" className="flex-1 uppercase tracking-widest text-[10px] font-bold py-4">Exit Analysis</Button>
              </div>
           </GlassCard>
        </div>
      )}

    </div>
  );
};

export default BacktestPage;
