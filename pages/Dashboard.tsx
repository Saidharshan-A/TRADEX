import React, { useState, useEffect } from 'react';
import { GlassCard } from '../components/GlassCard';
import { Button } from '../components/Button';
import { TradeModal } from '../components/TradeModal';
import { Trade, TradeStatus, TradeSide } from '../types';
import { tradesApi } from '../api';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const Dashboard: React.FC = () => {
  const [trades, setTrades] = useState<Trade[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTrade, setEditingTrade] = useState<Trade | null>(null);

  useEffect(() => { fetchTrades(); }, []);

  const fetchTrades = async () => {
    try {
      setLoading(true);
      const data = await tradesApi.getAll();
      setTrades(data.map((t: any) => ({
        id: t.id, symbol: t.symbol, side: t.side as TradeSide,
        entryPrice: t.entryPrice, exitPrice: t.exitPrice || 0, quantity: t.quantity,
        pnl: t.pnl || 0, status: t.status as TradeStatus || TradeStatus.BREAK_EVEN,
        date: t.date, notes: t.notes || '', stopLoss: t.stopLoss,
        targetProfit: t.targetProfit, lotSize: t.lotSize, imageUrl: t.imageUrl
      })));
    } catch (e) { console.error('Failed to fetch trades:', e); }
    finally { setLoading(false); }
  };

  const totalPnL = trades.reduce((sum, t) => sum + t.pnl, 0);
  const winRate = trades.length > 0 ? (trades.filter(t => t.status === TradeStatus.WIN).length / trades.length) * 100 : 0;
  const chartData = [...trades].reverse().map((t, i) => {
    const runningPnL = [...trades].reverse().slice(0, i + 1).reduce((sum, trade) => sum + trade.pnl, 0);
    return { name: t.date, pnl: runningPnL };
  });

  const handleDeleteTrade = async (id: string) => {
    if (confirm("Permanently archive this record?")) {
      try { await tradesApi.delete(id); setTrades(prev => prev.filter(t => t.id !== id)); }
      catch (e) { console.error('Failed to delete:', e); }
    }
  };

  const handleSaveTrade = async (tradeData: Trade) => {
    try {
      const apiData = { symbol: tradeData.symbol, side: tradeData.side, entryPrice: tradeData.entryPrice,
        exitPrice: tradeData.exitPrice, quantity: tradeData.quantity, stopLoss: tradeData.stopLoss,
        targetProfit: tradeData.targetProfit, lotSize: tradeData.lotSize, notes: tradeData.notes,
        imageUrl: tradeData.imageUrl, date: tradeData.date };
      if (editingTrade) {
        const updated = await tradesApi.update(tradeData.id, apiData);
        setTrades(prev => prev.map(t => t.id === tradeData.id ? { ...tradeData, pnl: updated.pnl, status: updated.status } : t));
      } else {
        const c = await tradesApi.create(apiData);
        setTrades(prev => [{ id: c.id, symbol: c.symbol, side: c.side, entryPrice: c.entryPrice,
          exitPrice: c.exitPrice || 0, quantity: c.quantity, pnl: c.pnl || 0,
          status: c.status || TradeStatus.BREAK_EVEN, date: c.date, notes: c.notes || '',
          stopLoss: c.stopLoss, targetProfit: c.targetProfit, lotSize: c.lotSize, imageUrl: c.imageUrl }, ...prev]);
      }
    } catch (e) { console.error('Failed to save:', e); }
    setEditingTrade(null); setIsModalOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#030303] text-white/90 p-4 md:p-8 animate-fade-in">
      <div className="max-w-[1440px] mx-auto space-y-8">
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-light tracking-widest uppercase text-white">Executive Dashboard</h1>
              <span className="px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-[8px] uppercase tracking-[0.2em] text-white/60 font-bold">Elite Tier</span>
            </div>
            <p className="text-white/40 text-xs tracking-[0.2em] mt-2 uppercase font-medium">System Online • Global Markets Integrated</p>
          </div>
          <div className="flex gap-4">
            <Button variant="secondary" className="px-5 border-white/5 group">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
              Export Analytics
            </Button>
            <Button onClick={() => { setEditingTrade(null); setIsModalOpen(true); }} variant="primary" className="px-8 shadow-xl shadow-white/5">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
              Execute Entry
            </Button>
          </div>
        </header>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <GlassCard className="space-y-2 border-white/5 bg-white/[0.01] relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 blur-[40px] rounded-full group-hover:bg-emerald-500/10 transition-all"></div>
            <p className="text-white/40 text-[10px] uppercase tracking-widest font-bold">Realized Wealth</p>
            <h3 className={`text-3xl font-light tracking-tight ${totalPnL >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>{totalPnL >= 0 ? '+' : ''}${totalPnL.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</h3>
          </GlassCard>
          <GlassCard className="space-y-2 border-white/5 bg-white/[0.01]">
            <p className="text-white/40 text-[10px] uppercase tracking-widest font-bold">Execution Accuracy</p>
            <h3 className="text-3xl font-light tracking-tight">{winRate.toFixed(1)}%</h3>
          </GlassCard>
          <GlassCard className="space-y-2 border-white/5 bg-white/[0.01]">
            <p className="text-white/40 text-[10px] uppercase tracking-widest font-bold">Session Volume</p>
            <h3 className="text-3xl font-light tracking-tight">{trades.length} Operations</h3>
          </GlassCard>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <GlassCard className="lg:col-span-2 h-[450px] flex flex-col border-white/5 bg-white/[0.01]">
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-sm uppercase tracking-widest font-medium text-white/60">Equity Trajectory</h2>
              <div className="flex gap-2">{['1W', '1M', '3M', 'ALL'].map(t => (<button key={t} className={`text-[10px] px-2 py-1 rounded transition-colors ${t === 'ALL' ? 'bg-white/10 text-white' : 'text-white/30 hover:text-white'}`}>{t}</button>))}</div>
            </div>
            <div className="flex-1 w-full">
              {loading ? <div className="flex items-center justify-center h-full text-white/40">Loading...</div> :
               chartData.length === 0 ? <div className="flex items-center justify-center h-full text-white/40">No trades yet</div> :
               <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs><linearGradient id="colorPnL" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#ffffff" stopOpacity={0.1}/><stop offset="95%" stopColor="#ffffff" stopOpacity={0}/></linearGradient></defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.02)" />
                  <XAxis dataKey="name" hide /><YAxis stroke="rgba(255,255,255,0.2)" fontSize={10} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ backgroundColor: '#0a0a0a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', fontSize: '11px', color: '#fff' }} />
                  <Area type="monotone" dataKey="pnl" stroke="#ffffff" strokeWidth={1.5} fillOpacity={1} fill="url(#colorPnL)" animationDuration={1500} />
                </AreaChart>
              </ResponsiveContainer>}
            </div>
          </GlassCard>
          <GlassCard className="flex flex-col bg-gradient-to-br from-white/[0.02] to-purple-500/[0.03] border-purple-500/10 h-[450px]">
            <h2 className="text-sm uppercase tracking-widest font-medium mb-6 text-white/60 flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-pulse"></div>Proprietary Insights</h2>
            <div className="space-y-8 overflow-y-auto pr-2 flex-1">
              <div className="space-y-3"><p className="text-[10px] text-white/30 uppercase tracking-widest font-bold">Portfolio Bias</p><p className="text-sm font-light leading-relaxed text-white/80 italic">Exposure heavily favors digital assets.</p></div>
              <div className="space-y-3"><p className="text-[10px] text-white/30 uppercase tracking-widest font-bold">Execution Timing</p><p className="text-sm font-light leading-relaxed text-white/80 italic">Session alpha is highest during London open.</p></div>
            </div>
          </GlassCard>
        </div>
        <GlassCard className="overflow-hidden border-white/5 bg-white/[0.01]">
          <div className="flex justify-between items-center mb-10 px-2">
            <h2 className="text-sm uppercase tracking-widest font-medium text-white/60">Institutional Journal</h2>
            <div className="relative group">
              <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-3 h-3 text-white/20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
              <input className="bg-white/5 border border-white/10 rounded-full pl-9 pr-4 py-2 text-[11px] focus:outline-none focus:border-white/30 placeholder-white/10 w-64" placeholder="SEARCH LEDGER..." />
            </div>
          </div>
          <div className="overflow-x-auto">
            {loading ? <div className="text-center py-12 text-white/40">Loading...</div> :
             trades.length === 0 ? <div className="text-center py-12 text-white/40">No trades recorded. Click "Execute Entry" to add your first trade.</div> :
            <table className="w-full text-left border-separate border-spacing-y-2">
              <thead><tr className="text-[10px] uppercase tracking-[0.2em] text-white/30 font-bold">
                <th className="pb-4 px-6">Asset</th><th className="pb-4 px-6 text-center">Side</th><th className="pb-4 px-6">Price Spectrum</th><th className="pb-4 px-6 text-center">Units</th><th className="pb-4 px-6">Realized PnL</th><th className="pb-4 px-6 text-right pr-10">Command</th>
              </tr></thead>
              <tbody>{trades.map((trade) => (
                <tr key={trade.id} className="group transition-all hover:bg-white/[0.03] cursor-pointer" onClick={() => { setEditingTrade(trade); setIsModalOpen(true); }}>
                  <td className="py-5 px-6 rounded-l-2xl border-y border-l border-white/5">
                    <div className="flex flex-col"><span className="font-medium text-sm">{trade.symbol}</span><span className="text-[9px] text-white/20 font-bold uppercase tracking-widest mt-0.5">{trade.date}</span></div>
                  </td>
                  <td className="py-5 px-6 border-y border-white/5 text-center">
                    <span className={`text-[9px] font-bold px-3 py-1 rounded-full border uppercase tracking-widest ${trade.side === 'LONG' ? 'text-emerald-400 border-emerald-400/20 bg-emerald-400/5' : 'text-orange-400 border-orange-400/20 bg-orange-400/5'}`}>{trade.side}</span>
                  </td>
                  <td className="py-5 px-6 border-y border-white/5 text-[11px] font-mono text-white/40">${trade.entryPrice.toLocaleString()} → ${trade.exitPrice.toLocaleString()}</td>
                  <td className="py-5 px-6 border-y border-white/5 text-sm font-light text-center">{trade.quantity}</td>
                  <td className="py-5 px-6 border-y border-white/5"><span className={`text-sm font-medium ${trade.pnl >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>{trade.pnl >= 0 ? '+' : ''}${Math.abs(trade.pnl).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span></td>
                  <td className="py-5 px-6 rounded-r-2xl border-y border-r border-white/5 text-right pr-8">
                    <div className="flex justify-end gap-3 opacity-0 group-hover:opacity-100 transition-all">
                      <button onClick={(e) => { e.stopPropagation(); setEditingTrade(trade); setIsModalOpen(true); }} className="text-white/30 hover:text-white p-2 bg-white/5 rounded-lg border border-white/5"><svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg></button>
                      <button onClick={(e) => { e.stopPropagation(); handleDeleteTrade(trade.id); }} className="text-white/30 hover:text-red-400 p-2 bg-white/5 rounded-lg border border-white/5"><svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg></button>
                    </div>
                  </td>
                </tr>
              ))}</tbody>
            </table>}
          </div>
        </GlassCard>
      </div>
      <TradeModal isOpen={isModalOpen} onClose={() => { setIsModalOpen(false); setEditingTrade(null); }} onSave={handleSaveTrade} initialData={editingTrade} />
    </div>
  );
};

export default Dashboard;
