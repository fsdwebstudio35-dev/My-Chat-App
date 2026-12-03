import React from 'react';
import { MessageSquare, ShieldCheck, WifiOff, Smartphone, Laptop, Sparkles } from 'lucide-react';

interface SplashWelcomeProps {
  onGetStarted: () => void;
  onLogin: () => void;
}

export const SplashWelcome: React.FC<SplashWelcomeProps> = ({ onGetStarted, onLogin }) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#101B22] via-[#12242B] to-[#0A1014] text-white flex flex-col items-center justify-between p-6 sm:p-12 relative overflow-hidden">
      {/* Background glow effects */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-[#25D366]/10 rounded-full blur-3xl pointer-events-none" />

      {/* Top Header */}
      <div className="w-full max-w-5xl flex items-center justify-between z-10">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-[#25D366] flex items-center justify-center shadow-lg shadow-[#25D366]/30">
            <MessageSquare className="w-6 h-6 text-[#101B22] font-bold" />
          </div>
          <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-white via-zinc-200 to-[#25D366] bg-clip-text text-transparent">
            MyChat Offline
          </span>
        </div>
        <button
          onClick={onLogin}
          className="text-sm font-medium text-zinc-300 hover:text-[#25D366] transition-colors px-4 py-2 rounded-lg hover:bg-white/5"
        >
          Sign In
        </button>
      </div>

      {/* Hero Section */}
      <div className="w-full max-w-4xl text-center my-auto z-10 space-y-8 py-8">
        <div className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full bg-[#25D366]/10 border border-[#25D366]/20 text-[#25D366] text-xs font-semibold uppercase tracking-wider">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Offline-First Architecture</span>
        </div>

        <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight leading-tight">
          Chat Anytime. Anywhere. <br />
          <span className="bg-gradient-to-r from-[#25D366] to-emerald-400 bg-clip-text text-transparent">
            Even Offline.
          </span>
        </h1>

        <p className="text-lg sm:text-xl text-zinc-400 max-w-2xl mx-auto font-normal">
          A WhatsApp-inspired messaging platform powered by local IndexedDB storage, Wi-Fi P2P device pairing, Supabase cloud sync, and voice/video calling.
        </p>

        {/* Feature Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-6 text-left max-w-3xl mx-auto">
          <div className="bg-[#18252D]/80 backdrop-blur border border-white/5 rounded-2xl p-5 shadow-xl hover:border-[#25D366]/30 transition-all">
            <div className="w-10 h-10 rounded-lg bg-[#25D366]/20 text-[#25D366] flex items-center justify-center mb-4">
              <WifiOff className="w-5 h-5" />
            </div>
            <h3 className="font-semibold text-white mb-1">IndexedDB Offline First</h3>
            <p className="text-sm text-zinc-400">Never lose messages when offline. Outgoing messages queue securely and auto-sync when connection returns.</p>
          </div>

          <div className="bg-[#18252D]/80 backdrop-blur border border-white/5 rounded-2xl p-5 shadow-xl hover:border-[#25D366]/30 transition-all">
            <div className="w-10 h-10 rounded-lg bg-[#25D366]/20 text-[#25D366] flex items-center justify-center mb-4">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="font-semibold text-white mb-1">Local Wi-Fi P2P Pairing</h3>
            <p className="text-sm text-zinc-400">Direct WebRTC DataChannel connection between paired devices without internet reliance.</p>
          </div>

          <div className="bg-[#18252D]/80 backdrop-blur border border-white/5 rounded-2xl p-5 shadow-xl hover:border-[#25D366]/30 transition-all">
            <div className="w-10 h-10 rounded-lg bg-[#25D366]/20 text-[#25D366] flex items-center justify-center mb-4">
              <Laptop className="w-5 h-5" />
            </div>
            <h3 className="font-semibold text-white mb-1">Cross-Platform</h3>
            <p className="text-sm text-zinc-400">Progressive Web App, Android APK via Capacitor, and Windows desktop app via Electron.</p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
          <button
            onClick={onGetStarted}
            className="w-full sm:w-auto px-8 py-4 rounded-xl bg-[#25D366] text-[#101B22] font-bold text-base hover:bg-[#20ba5a] transition-all shadow-lg shadow-[#25D366]/20 flex items-center justify-center space-x-2"
          >
            <span>Launch MyChat App</span>
          </button>
          <button
            onClick={onLogin}
            className="w-full sm:w-auto px-8 py-4 rounded-xl bg-white/10 hover:bg-white/15 text-white font-semibold text-base transition-all border border-white/10 flex items-center justify-center space-x-2"
          >
            <span>Sign In / Connect Supabase</span>
          </button>
        </div>
      </div>

      {/* Footer */}
      <div className="w-full max-w-5xl flex flex-col sm:flex-row items-center justify-between text-xs text-zinc-500 z-10 pt-6 border-t border-white/5">
        <p>© 2026 MyChat Offline. All rights reserved.</p>
        <div className="flex items-center space-x-6 mt-2 sm:mt-0">
          <span>Privacy Policy</span>
          <span>Terms of Service</span>
          <span>Security & Encryption</span>
        </div>
      </div>
    </div>
  );
};
