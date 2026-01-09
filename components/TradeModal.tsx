
import React, { useState, useEffect, useRef } from 'react';
import { Button } from './Button';
import { GlassCard } from './GlassCard';
import { Trade, TradeSide, TradeStatus } from '../types';

interface TradeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (trade: any) => void;
  initialData?: Trade | null;
}

export const TradeModal: React.FC<TradeModalProps> = ({ isOpen, onClose, onSave, initialData }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [formData, setFormData] = useState({
    symbol: '',
    side: TradeSide.LONG,
    entryPrice: '',
    exitPrice: '',
    quantity: '',
    stopLoss: '',
    targetProfit: '',
    lotSize: '',
    notes: '',
    imageUrl: ''
  });

  useEffect(() => {
    if (initialData) {
      setFormData({
        symbol: initialData.symbol,
        side: initialData.side,
        entryPrice: initialData.entryPrice.toString(),
        exitPrice: initialData.exitPrice.toString(),
        quantity: initialData.quantity.toString(),
        stopLoss: initialData.stopLoss?.toString() || '',
        targetProfit: initialData.targetProfit?.toString() || '',
        lotSize: initialData.lotSize?.toString() || '',
        notes: initialData.notes,
        imageUrl: initialData.imageUrl || ''
      });
    } else {
      setFormData({
        symbol: '',
        side: TradeSide.LONG,
        entryPrice: '',
        exitPrice: '',
        quantity: '',
        stopLoss: '',
        targetProfit: '',
        lotSize: '',
        notes: '',
        imageUrl: ''
      });
    }
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, imageUrl: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setFormData(prev => ({ ...prev, imageUrl: '' }));
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const entry = parseFloat(formData.entryPrice);
    const exit = parseFloat(formData.exitPrice);
    const qty = parseFloat(formData.quantity);
    const pnl = formData.side === TradeSide.LONG ? (exit - entry) * qty : (entry - exit) * qty;

    onSave({
      id: initialData?.id || Math.random().toString(36).substr(2, 9),
      ...formData,
      entryPrice: entry,
      exitPrice: exit,
      quantity: qty,
      stopLoss: formData.stopLoss ? parseFloat(formData.stopLoss) : undefined,
      targetProfit: formData.targetProfit ? parseFloat(formData.targetProfit) : undefined,
      lotSize: formData.lotSize ? parseFloat(formData.lotSize) : undefined,
      pnl: pnl,
      status: pnl > 0 ? TradeStatus.WIN : pnl < 0 ? TradeStatus.LOSS : TradeStatus.BREAK_EVEN,
      date: initialData?.date || new Date().toISOString().split('T')[0]
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-xl animate-fade-in overflow-y-auto">
      <GlassCard className="w-full max-w-2xl p-8 shadow-2xl relative my-8 border-white/10 bg-black/40">
        <button 
          onClick={onClose}
          className="absolute top-6 right-6 text-white/40 hover:text-white transition-colors"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <div className="mb-8">
          <h2 className="text-2xl font-light tracking-[0.1em] uppercase text-white/90">
            {initialData ? 'Modify Record' : 'Execute Entry'}
          </h2>
          <p className="text-[10px] text-white/20 uppercase tracking-[0.2em] mt-1 font-bold">Protocol Alpha Sequence</p>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Main Specs */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[9px] uppercase tracking-widest text-white/40 font-bold ml-1">Asset Symbol</label>
                  <input 
                    required
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-white/20 transition-all placeholder-white/10"
                    placeholder="e.g. BTC/USDT"
                    value={formData.symbol}
                    onChange={e => setFormData({...formData, symbol: e.target.value})}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[9px] uppercase tracking-widest text-white/40 font-bold ml-1">Side</label>
                  <select 
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-white/20 transition-all appearance-none cursor-pointer"
                    value={formData.side}
                    onChange={e => setFormData({...formData, side: e.target.value as TradeSide})}
                  >
                    <option value={TradeSide.LONG} className="bg-neutral-900">LONG</option>
                    <option value={TradeSide.SHORT} className="bg-neutral-900">SHORT</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1.5">
                  <label className="text-[9px] uppercase tracking-widest text-white/40 font-bold ml-1">Entry</label>
                  <input 
                    required
                    type="number"
                    step="any"
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-3 text-sm focus:outline-none focus:border-white/20 transition-all"
                    value={formData.entryPrice}
                    onChange={e => setFormData({...formData, entryPrice: e.target.value})}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[9px] uppercase tracking-widest text-white/40 font-bold ml-1">Exit</label>
                  <input 
                    required
                    type="number"
                    step="any"
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-3 text-sm focus:outline-none focus:border-white/20 transition-all"
                    value={formData.exitPrice}
                    onChange={e => setFormData({...formData, exitPrice: e.target.value})}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[9px] uppercase tracking-widest text-white/40 font-bold ml-1">Units</label>
                  <input 
                    required
                    type="number"
                    step="any"
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-3 text-sm focus:outline-none focus:border-white/20 transition-all"
                    value={formData.quantity}
                    onChange={e => setFormData({...formData, quantity: e.target.value})}
                  />
                </div>
              </div>
            </div>

            {/* Visual Ledger (Image Upload) */}
            <div className="space-y-1.5">
              <label className="text-[9px] uppercase tracking-widest text-white/40 font-bold ml-1">Visual Ledger</label>
              <div 
                onClick={() => !formData.imageUrl && fileInputRef.current?.click()}
                className={`relative w-full h-32 rounded-2xl border border-dashed transition-all flex items-center justify-center overflow-hidden cursor-pointer ${
                  formData.imageUrl 
                  ? 'border-white/20' 
                  : 'border-white/10 hover:border-white/30 bg-white/[0.02]'
                }`}
              >
                {formData.imageUrl ? (
                  <>
                    <img src={formData.imageUrl} className="w-full h-full object-cover opacity-60" alt="Trade Chart" />
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                      <button 
                        type="button" 
                        onClick={(e) => { e.stopPropagation(); removeImage(); }}
                        className="p-2 rounded-full bg-red-500/20 text-red-400 border border-red-500/20 hover:bg-red-500/40"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="text-center space-y-2 px-4">
                    <svg className="w-6 h-6 mx-auto text-white/10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <p className="text-[9px] text-white/20 uppercase tracking-widest font-bold">Upload Setup Screenshot</p>
                  </div>
                )}
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  className="hidden" 
                  accept="image/*" 
                  onChange={handleImageUpload} 
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label className="text-[9px] uppercase tracking-widest text-white/40 font-bold ml-1">Invalidation (SL)</label>
              <input 
                type="number"
                step="any"
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-white/20 transition-all placeholder-white/10 text-red-400/80 font-mono"
                value={formData.stopLoss}
                onChange={e => setFormData({...formData, stopLoss: e.target.value})}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-[9px] uppercase tracking-widest text-white/40 font-bold ml-1">Objective (TP)</label>
              <input 
                type="number"
                step="any"
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-white/20 transition-all placeholder-white/10 text-emerald-400/80 font-mono"
                value={formData.targetProfit}
                onChange={e => setFormData({...formData, targetProfit: e.target.value})}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-[9px] uppercase tracking-widest text-white/40 font-bold ml-1">Lot Distribution</label>
              <input 
                type="number"
                step="any"
                placeholder="SIZE"
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-white/20 transition-all placeholder-white/10 font-mono"
                value={formData.lotSize}
                onChange={e => setFormData({...formData, lotSize: e.target.value})}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[9px] uppercase tracking-widest text-white/40 font-bold ml-1">Executive Commentary</label>
            <textarea 
              className="w-full bg-white/5 border border-white/10 rounded-2xl px-5 py-4 text-sm focus:outline-none focus:border-white/20 h-32 resize-none transition-all placeholder-white/10 italic font-light leading-relaxed"
              placeholder="Detail the thesis, emotional state, and post-execution reflections..."
              value={formData.notes}
              onChange={e => setFormData({...formData, notes: e.target.value})}
            />
          </div>

          <div className="pt-6">
            <Button className="w-full py-5 text-xs font-bold uppercase tracking-[0.3em] shadow-[0_20px_40px_rgba(255,255,255,0.05)] border-white/20" variant="primary">
              {initialData ? 'Update Record' : 'Commit to Ledger'}
            </Button>
          </div>
        </form>
      </GlassCard>
    </div>
  );
};
