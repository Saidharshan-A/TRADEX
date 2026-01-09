
import React, { useState } from 'react';
import LandingPage from './pages/LandingPage';
import AuthPage from './pages/AuthPage';
import Dashboard from './pages/Dashboard';
import { AppView } from './types';

const App: React.FC = () => {
  const [view, setView] = useState<AppView>('LANDING');

  const renderView = () => {
    switch (view) {
      case 'LANDING':
        return <LandingPage onGetStarted={() => setView('AUTH')} />;
      case 'AUTH':
        return <AuthPage onSuccess={() => setView('DASHBOARD')} onBack={() => setView('LANDING')} />;
      case 'DASHBOARD':
        return <Dashboard />;
      default:
        return <LandingPage onGetStarted={() => setView('AUTH')} />;
    }
  };

  const isInternal = view === 'DASHBOARD';

  return (
    <div className="min-h-screen bg-[#030303] selection:bg-white/10 selection:text-white">
      {/* Global Navbar */}
      <nav className="fixed top-0 left-0 w-full z-50 p-6 flex justify-between items-center bg-black/40 backdrop-blur-sm pointer-events-none">
        <div 
          className="text-2xl font-light tracking-[0.3em] uppercase text-white pointer-events-auto cursor-pointer select-none"
          onClick={() => setView('LANDING')}
        >
          TRADEX
        </div>
        
        {isInternal && (
          <div className="flex gap-8 items-center pointer-events-auto">
             <div className="hidden md:flex gap-8 text-[10px] uppercase tracking-widest text-white/40 font-bold">
               <span 
                className={`${view === 'DASHBOARD' ? 'text-white' : ''} hover:text-white transition-colors cursor-pointer`}
                onClick={() => setView('DASHBOARD')}
               >
                 Journal
               </span>
             </div>
             <div className="w-8 h-8 rounded-full bg-white/10 border border-white/20 flex items-center justify-center text-[10px] font-bold">
               JW
             </div>
          </div>
        )}
      </nav>

      <main className={isInternal ? "pt-24" : "pt-0"}>
        {renderView()}
      </main>

      {/* Footer (Conditional) */}
      {!isInternal && (
        <footer className="py-12 px-6 flex flex-col md:flex-row justify-between items-center text-[10px] uppercase tracking-widest text-white/20 border-t border-white/5 bg-black/40">
           <div className="mb-4 md:mb-0">© 2024 Tradex Global Capital. All rights reserved.</div>
           <div className="flex gap-6">
             <a href="#" className="hover:text-white transition-colors">Privacy Charter</a>
             <a href="#" className="hover:text-white transition-colors">Terms of Engagement</a>
           </div>
        </footer>
      )}
    </div>
  );
};

export default App;
