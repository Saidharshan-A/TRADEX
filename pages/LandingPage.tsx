
import React from 'react';
import { Button } from '../components/Button';

interface LandingPageProps {
  onGetStarted: () => void;
}

const LandingPage: React.FC<LandingPageProps> = ({ onGetStarted }) => {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center relative overflow-hidden px-6">
      {/* Background Orbs */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-purple-500/10 blur-[120px] rounded-full pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-blue-500/10 blur-[120px] rounded-full pointer-events-none"></div>
      
      <div className="z-10 text-center space-y-8 max-w-4xl animate-fade-in">
        <h1 className="text-7xl md:text-9xl font-extralight tracking-[0.2em] uppercase text-white/90 drop-shadow-sm select-none">
          TRADEX
        </h1>
        
        <p className="text-white/40 text-lg md:text-xl font-light tracking-[0.15em] max-w-2xl mx-auto leading-relaxed uppercase">
          Precision analytics for the elite institutional trader.
        </p>
        
        <div className="flex flex-col md:flex-row gap-6 justify-center pt-10">
          <Button onClick={onGetStarted} variant="primary" className="min-w-[200px]">
            Begin Ascent
          </Button>
        </div>
      </div>
    </div>
  );
};

export default LandingPage;
