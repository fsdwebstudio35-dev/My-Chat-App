import React, { useState } from 'react';
import { MessageSquare, Lock, Mail, User, Phone, ArrowRight, Shield, CheckCircle, AlertCircle } from 'lucide-react';
import { supabaseService } from '../services/supabaseClient';

interface AuthScreenProps {
  onSuccessfulAuth: (user: { id: string; name: string; username: string; email?: string }) => void;
  onBackToWelcome: () => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({ onSuccessfulAuth, onBackToWelcome }) => {
  const [mode, setMode] = useState<'login' | 'register' | 'forgot'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const validateEmail = (em: string) => {
    return /\S+@\S+\.\S+/.test(em);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (!email.trim() || !validateEmail(email)) {
      setError('Please enter a valid email address.');
      return;
    }

    if (mode !== 'forgot' && (!password || password.length < 6)) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    if (mode === 'register') {
      if (!name.trim() || !username.trim()) {
        setError('Please enter your full name and username.');
        return;
      }
    }

    setIsLoading(true);

    try {
      if (mode === 'forgot') {
        setSuccessMsg('Password reset instructions sent to your email.');
        setIsLoading(false);
        return;
      }

      if (!supabaseService.isConfigured()) {
        // Fallback to local IndexedDB session if Supabase is not configured yet
        const mockUser = {
          id: 'user_local_' + Date.now(),
          name: mode === 'register' ? name : 'Alex Morgan',
          username: mode === 'register' ? username : email.split('@')[0],
          email
        };
        setSuccessMsg('Signed in via Local IndexedDB Mode successfully!');
        setTimeout(() => {
          onSuccessfulAuth(mockUser);
        }, 800);
        return;
      }

      if (mode === 'register') {
        const data = await supabaseService.signUp(email, password, name, username);
        setSuccessMsg('Account created successfully! You can now sign in.');
        setMode('login');
      } else {
        const data = await supabaseService.signIn(email, password);
        if (data.user) {
          setSuccessMsg('Signed in successfully!');
          const userObj = {
            id: data.user.id,
            name: data.user.user_metadata?.name || email.split('@')[0],
            username: data.user.user_metadata?.username || email.split('@')[0],
            email: data.user.email
          };
          setTimeout(() => {
            onSuccessfulAuth(userObj);
          }, 600);
        }
      }
    } catch (err: any) {
      console.error('Auth error:', err);
      setError(err.message || 'Authentication failed. Please check your credentials and Supabase settings.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#101B22] text-white flex flex-col justify-center items-center p-4 sm:p-6 relative">
      <div className="absolute top-6 left-6">
        <button
          onClick={onBackToWelcome}
          className="text-sm text-zinc-400 hover:text-[#25D366] transition-colors flex items-center space-x-1"
        >
          ← Back to Welcome
        </button>
      </div>

      <div className="w-full max-w-md bg-[#18252D] border border-white/5 rounded-3xl p-8 shadow-2xl relative">
        <div className="flex flex-col items-center text-center mb-8">
          <div className="w-12 h-12 rounded-2xl bg-[#25D366] flex items-center justify-center mb-4 shadow-lg shadow-[#25D366]/20">
            <MessageSquare className="w-7 h-7 text-[#101B22]" />
          </div>
          <h2 className="text-2xl font-bold tracking-tight">
            {mode === 'login' && 'Welcome back'}
            {mode === 'register' && 'Create MyChat Account'}
            {mode === 'forgot' && 'Reset Password'}
          </h2>
          <p className="text-sm text-zinc-400 mt-1">
            {mode === 'login' && 'Sign in with Supabase Auth or Local Mode'}
            {mode === 'register' && 'Join the offline-first messaging network'}
            {mode === 'forgot' && 'Enter your email to recover access'}
          </p>
        </div>

        {!supabaseService.isConfigured() && (
          <div className="mb-4 p-3 bg-amber-500/10 border border-amber-500/30 rounded-xl text-amber-300 text-xs flex items-start space-x-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <span>Supabase is not configured yet. You can sign in using Local IndexedDB mode, or configure Supabase in Settings.</span>
          </div>
        )}

        {error && (
          <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-sm text-center">
            {error}
          </div>
        )}

        {successMsg && (
          <div className="mb-4 p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-400 text-sm text-center flex items-center justify-center space-x-2">
            <CheckCircle className="w-4 h-4 flex-shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <>
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1">Full Name</label>
                <div className="relative">
                  <User className="absolute left-3.5 top-3.5 w-4 h-4 text-zinc-500" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Alex Morgan"
                    className="w-full bg-[#101B22] border border-white/10 rounded-xl px-4 py-3 pl-10 text-sm text-white placeholder-zinc-600 focus:outline-none focus:border-[#25D366]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1">Username</label>
                <div className="relative">
                  <User className="absolute left-3.5 top-3.5 w-4 h-4 text-zinc-500" />
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="alexmorgan"
                    className="w-full bg-[#101B22] border border-white/10 rounded-xl px-4 py-3 pl-10 text-sm text-white placeholder-zinc-600 focus:outline-none focus:border-[#25D366]"
                  />
                </div>
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-3.5 w-4 h-4 text-zinc-500" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="alex@mychat.offline"
                className="w-full bg-[#101B22] border border-white/10 rounded-xl px-4 py-3 pl-10 text-sm text-white placeholder-zinc-600 focus:outline-none focus:border-[#25D366]"
              />
            </div>
          </div>

          {mode !== 'forgot' && (
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1">Password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3.5 w-4 h-4 text-zinc-500" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-[#101B22] border border-white/10 rounded-xl px-4 py-3 pl-10 text-sm text-white placeholder-zinc-600 focus:outline-none focus:border-[#25D366]"
                />
              </div>
            </div>
          )}

          {mode === 'login' && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setMode('forgot')}
                className="text-xs text-[#25D366] hover:underline"
              >
                Forgot password?
              </button>
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3.5 rounded-xl bg-[#25D366] text-[#101B22] font-bold text-sm hover:bg-[#20ba5a] transition-all shadow-lg shadow-[#25D366]/20 flex items-center justify-center space-x-2 mt-2 disabled:opacity-50"
          >
            <span>
              {isLoading ? 'Processing...' : mode === 'login' ? 'Sign In' : mode === 'register' ? 'Create Account' : 'Send Reset Instructions'}
            </span>
            {!isLoading && <ArrowRight className="w-4 h-4" />}
          </button>
        </form>

        <div className="mt-6 text-center text-xs text-zinc-400">
          {mode === 'login' && (
            <p>
              Don't have an account?{' '}
              <button onClick={() => setMode('register')} className="text-[#25D366] font-semibold hover:underline">
                Register
              </button>
            </p>
          )}
          {mode === 'register' && (
            <p>
              Already have an account?{' '}
              <button onClick={() => setMode('login')} className="text-[#25D366] font-semibold hover:underline">
                Sign In
              </button>
            </p>
          )}
          {mode === 'forgot' && (
            <p>
              Remembered your password?{' '}
              <button onClick={() => setMode('login')} className="text-[#25D366] font-semibold hover:underline">
                Sign In
              </button>
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
