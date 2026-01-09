import React, { useState, useEffect, useRef } from 'react';
import { GlassCard } from '../components/GlassCard';
import { Button } from '../components/Button';
import { authApi } from '../api';

interface AuthPageProps {
  onSuccess: () => void;
  onBack: () => void;
}

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: any) => void;
          renderButton: (element: HTMLElement, config: any) => void;
          prompt: () => void;
        };
      };
    };
  }
}

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';

const AuthPage: React.FC<AuthPageProps> = ({ onSuccess, onBack }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const googleButtonRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID) return;
    
    const loadGoogleScript = () => {
      if (document.getElementById('google-gsi-script')) {
        initializeGoogle();
        return;
      }
      const script = document.createElement('script');
      script.id = 'google-gsi-script';
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      script.defer = true;
      script.onload = initializeGoogle;
      document.body.appendChild(script);
    };

    loadGoogleScript();
  }, [isLogin]);

  const initializeGoogle = () => {
    if (!window.google || !googleButtonRef.current) {
      setTimeout(initializeGoogle, 100);
      return;
    }
    
    window.google.accounts.id.initialize({
      client_id: GOOGLE_CLIENT_ID,
      callback: handleGoogleResponse,
    });

    // Clear previous button
    googleButtonRef.current.innerHTML = '';
    
    window.google.accounts.id.renderButton(googleButtonRef.current, {
      theme: 'filled_black',
      size: 'large',
      width: '100%',
      text: isLogin ? 'signin_with' : 'signup_with',
    });
  };

  const handleGoogleResponse = async (response: any) => {
    setError('');
    setLoading(true);
    try {
      await authApi.googleAuth(response.credential);
      onSuccess();
    } catch (err: any) {
      setError(err.message || 'Google authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    
    try {
      if (isLogin) {
        await authApi.signin(email, password);
      } else {
        await authApi.signup(email, password, name || undefined);
      }
      onSuccess();
    } catch (err: any) {
      setError(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-[#030303] relative overflow-hidden">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[150%] h-[150%] bg-radial-gradient from-white/5 to-transparent blur-[150px] pointer-events-none"></div>
      
      <div className="w-full max-w-md animate-fade-in z-10">
        <div className="mb-12 text-center">
          <button onClick={onBack} className="text-white/40 hover:text-white transition-colors mb-8 group flex items-center gap-2 mx-auto uppercase text-[10px] tracking-widest font-bold">
            <svg className="w-4 h-4 transition-transform group-hover:-translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to Hub
          </button>
          <h2 className="text-4xl font-extralight tracking-widest text-white uppercase">
            {isLogin ? 'Access Portal' : 'Initialize Account'}
          </h2>
        </div>

        <GlassCard className="p-10 shadow-2xl">
          <form onSubmit={handleSubmit} className="space-y-6">
            {!isLogin && (
              <div className="space-y-1.5">
                <label className="text-[10px] uppercase tracking-widest text-white/40 font-bold ml-1">Full Identity</label>
                <input 
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3.5 text-sm focus:outline-none focus:border-white/20 transition-all placeholder-white/20"
                  placeholder="James Winston"
                />
              </div>
            )}
            
            <div className="space-y-1.5">
              <label className="text-[10px] uppercase tracking-widest text-white/40 font-bold ml-1">Encrypted Email</label>
              <input 
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3.5 text-sm focus:outline-none focus:border-white/20 transition-all placeholder-white/20"
                placeholder="james@private.com"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] uppercase tracking-widest text-white/40 font-bold ml-1">Passphrase</label>
              <input 
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3.5 text-sm focus:outline-none focus:border-white/20 transition-all placeholder-white/20"
                placeholder="••••••••••••"
              />
            </div>

            {error && (
              <div className="text-red-400 text-sm text-center py-2 px-4 bg-red-400/10 rounded-lg border border-red-400/20">
                {error}
              </div>
            )}

            <div className="pt-4">
              <Button className="w-full py-4 text-base" variant="primary" disabled={loading}>
                {loading ? 'Processing...' : isLogin ? 'Establish Session' : 'Register Signature'}
              </Button>
            </div>
          </form>

          {GOOGLE_CLIENT_ID && (
            <>
              <div className="flex items-center gap-4 my-8">
                <div className="flex-1 h-px bg-white/10"></div>
                <span className="text-[10px] uppercase tracking-widest text-white/30 font-bold">Or Continue With</span>
                <div className="flex-1 h-px bg-white/10"></div>
              </div>

              <div ref={googleButtonRef} className="flex justify-center"></div>
            </>
          )}

          <div className="mt-10 pt-8 border-t border-white/5 text-center">
            <button 
              onClick={() => { setIsLogin(!isLogin); setError(''); }}
              className="text-white/40 hover:text-white transition-all text-xs tracking-widest uppercase font-medium"
            >
              {isLogin ? 'New operative? Request Access' : 'Existing operative? Login'}
            </button>
          </div>
        </GlassCard>
      </div>
    </div>
  );
};

export default AuthPage;
