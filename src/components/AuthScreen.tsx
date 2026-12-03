import React, { useState } from 'react';
import { MessageSquare, Lock, Mail, User, Phone, ArrowRight, Shield, CheckCircle } from 'lucide-react';

interface AuthScreenProps {
  onSuccessfulAuth: (user: { id: string; name: string; username: string }) => void;
  onBackToWelcome: () => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({ onSuccessfulAuth, onBackToWelcome }) => {
  const [mode, setMode] = useState<'login' | 'register' | 'forgot'>('login');
  const [email, setEmail] = useState('alex@mychat.offline');
  const [password, setPassword] = useState('password123');
  const [name, setName] = useState('Alex Morgan');
  const [username, setUsername] = useState('alexmorgan');
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (mode === 'forgot') {
      setSuccessMsg('Password reset instructions sent to your email (Mock Mode).');
      return;
    }

    if (!email || !password) {
      setError('Please fill in all required fields.');
      return;
    }

    // Simulate authentication success
    const user = {
      id: 'user_alex_' + Date.now(),
      name: mode === 'register' ? name : 'Alex Morgan',
      username: mode === 'register' ? username : 'alexmorgan'
    };

    onSuccessfulAuth(user);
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
            {mode === 'login' && 'Sign in to access your offline & cloud messages'}
            {mode === 'register' && 'Join the offline-first messaging network'}
            {mode === 'forgot' && 'Enter your email to recover access'}
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-sm text-center">
            {error}
          </div>
        )}

        {successMsg && (
          <div className="mb-4 p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-400 text-sm text-center flex items-center justify-center space-x-2">
            <CheckCircle className="w-4 h-4" />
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
            className="w-full py-3.5 rounded-xl bg-[#25D366] text-[#101B22] font-bold text-sm hover:bg-[#20ba5a] transition-all shadow-lg shadow-[#25D366]/20 flex items-center justify-center space-x-2 mt-2"
          >
            <span>
              {mode === 'login' && 'Sign In'}
              {mode === 'register' && 'Create Account'}
              {mode === 'forgot' && 'Send Reset Instructions'}
            </span>
            <ArrowRight className="w-4 h-4" />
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

        <div className="mt-8 pt-6 border-t border-white/5 flex items-center justify-center space-x-2 text-[11px] text-zinc-500">
          <Shield className="w-3.5 h-3.5 text-[#25D366]" />
          <span>Secured with IndexedDB Local Encryption & Supabase RLS</span>
        </div>
      </div>
    </div>
  );
};
