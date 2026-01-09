
import React from 'react';
import { MAX_FREE_TRADES } from '../constants.tsx';

interface UsageMeterProps {
  count: number;
}

export const UsageMeter: React.FC<UsageMeterProps> = ({ count }) => {
  const percentage = Math.min((count / MAX_FREE_TRADES) * 100, 100);
  
  return (
    <div className="space-y-3">
      <div className="flex justify-between items-end">
        <div>
          <p className="text-white/40 text-[10px] uppercase tracking-widest font-bold">Usage Meter</p>
          <p className="text-white font-medium text-sm">{count} / {MAX_FREE_TRADES} Trades</p>
        </div>
        <span className="text-white/40 text-xs">{Math.round(percentage)}%</span>
      </div>
      <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
        <div 
          className="h-full bg-white transition-all duration-1000 ease-out" 
          style={{ width: `${percentage}%` }}
        />
      </div>
      {percentage >= 80 && (
        <p className="text-yellow-400/80 text-[10px] animate-pulse">Running low on free credits.</p>
      )}
    </div>
  );
};
