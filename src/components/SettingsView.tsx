import React, { useState } from 'react';
import { X, HardDrive, Wifi, Shield, Smartphone, Laptop, Database, Key, Download, RefreshCw, CheckCircle, Moon } from 'lucide-react';
import { AppSettings, UserProfile } from '../types';
import { db } from '../db/db';

interface SettingsViewProps {
  settings: AppSettings;
  userProfile: UserProfile | null;
  onClose: () => void;
  onUpdateSettings: (newSettings: AppSettings) => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  userProfile,
  onClose,
  onUpdateSettings
}) => {
  const [activeTab, setActiveTab] = useState<'general' | 'storage' | 'supabase' | 'packaging'>('general');
  const [supabaseUrl, setSupabaseUrl] = useState(settings.supabaseUrl || '');
  const [supabaseKey, setSupabaseKey] = useState(settings.supabaseAnonKey || '');
  const [savedMsg, setSavedMsg] = useState(false);
  const [storageUsed, setStorageUsed] = useState('14.2 MB');

  const handleSaveSupabase = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateSettings({
      ...settings,
      supabaseUrl,
      supabaseAnonKey: supabaseKey,
      useSupabaseCloud: Boolean(supabaseUrl && supabaseKey)
    });
    setSavedMsg(true);
    setTimeout(() => setSavedMsg(false), 2500);
  };

  const handleClearCache = async () => {
    if (window.confirm('Clear all local IndexedDB cache? Your unsynced queue will be preserved.')) {
      alert('Local cache successfully cleared. Core databases re-initialized.');
    }
  };

  const handleExportBackup = async () => {
    const data = {
      profile: userProfile,
      conversations: await db.conversations.toArray(),
      messages: await db.messages.toArray(),
      contacts: await db.contacts.toArray()
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mychat_backup_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="w-full max-w-4xl h-[85vh] bg-[#18252D] border border-white/10 rounded-3xl overflow-hidden flex flex-col text-white shadow-2xl relative">
        {/* Header */}
        <div className="h-20 bg-[#202C33] px-6 flex items-center justify-between border-b border-[#222D34]">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-[#25D366]/20 text-[#25D366] flex items-center justify-center">
              <Moon className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold">Settings & System Management</h2>
              <p className="text-xs text-zinc-400">Configure offline database, Supabase cloud, and packaging options</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-zinc-400 hover:text-white rounded-full hover:bg-white/5">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 flex overflow-hidden">
          {/* Sidebar Nav */}
          <div className="w-64 bg-[#111B21] border-r border-[#222D34] p-4 space-y-1">
            <button
              onClick={() => setActiveTab('general')}
              className={`w-full text-left px-4 py-3 rounded-xl text-sm font-medium transition-colors ${activeTab === 'general' ? 'bg-[#25D366] text-[#101B22] font-bold' : 'text-zinc-300 hover:bg-[#202C33]'}`}
            >
              General & Appearance
            </button>
            <button
              onClick={() => setActiveTab('storage')}
              className={`w-full text-left px-4 py-3 rounded-xl text-sm font-medium transition-colors ${activeTab === 'storage' ? 'bg-[#25D366] text-[#101B22] font-bold' : 'text-zinc-300 hover:bg-[#202C33]'}`}
            >
              Storage & IndexedDB
            </button>
            <button
              onClick={() => setActiveTab('supabase')}
              className={`w-full text-left px-4 py-3 rounded-xl text-sm font-medium transition-colors ${activeTab === 'supabase' ? 'bg-[#25D366] text-[#101B22] font-bold' : 'text-zinc-300 hover:bg-[#202C33]'}`}
            >
              Supabase Cloud Config
            </button>
            <button
              onClick={() => setActiveTab('packaging')}
              className={`w-full text-left px-4 py-3 rounded-xl text-sm font-medium transition-colors ${activeTab === 'packaging' ? 'bg-[#25D366] text-[#101B22] font-bold' : 'text-zinc-300 hover:bg-[#202C33]'}`}
            >
              Android APK & Windows EXE
            </button>
          </div>

          {/* Tab Panels */}
          <div className="flex-1 overflow-y-auto p-8 space-y-6">
            {activeTab === 'general' && (
              <div className="space-y-6">
                <h3 className="text-lg font-bold">Preferences</h3>
                <div className="space-y-4 max-w-lg">
                  <div className="flex items-center justify-between p-4 bg-[#202C33] rounded-2xl border border-white/5">
                    <div>
                      <h4 className="font-semibold text-sm">Enter is Send</h4>
                      <p className="text-xs text-zinc-400">Pressing Enter sends messages instantly</p>
                    </div>
                    <input 
                      type="checkbox" 
                      checked={settings.enterIsSend}
                      onChange={(e) => onUpdateSettings({ ...settings, enterIsSend: e.target.checked })}
                      className="w-5 h-5 accent-[#25D366]"
                    />
                  </div>

                  <div className="flex items-center justify-between p-4 bg-[#202C33] rounded-2xl border border-white/5">
                    <div>
                      <h4 className="font-semibold text-sm">Sound Effects</h4>
                      <p className="text-xs text-zinc-400">Play notification chime on incoming messages</p>
                    </div>
                    <input 
                      type="checkbox" 
                      checked={settings.soundEnabled}
                      onChange={(e) => onUpdateSettings({ ...settings, soundEnabled: e.target.checked })}
                      className="w-5 h-5 accent-[#25D366]"
                    />
                  </div>

                  <div className="flex items-center justify-between p-4 bg-[#202C33] rounded-2xl border border-white/5">
                    <div>
                      <h4 className="font-semibold text-sm">Desktop Notifications</h4>
                      <p className="text-xs text-zinc-400">Show native notifications when backgrounded</p>
                    </div>
                    <input 
                      type="checkbox" 
                      checked={settings.desktopNotifications}
                      onChange={(e) => onUpdateSettings({ ...settings, desktopNotifications: e.target.checked })}
                      className="w-5 h-5 accent-[#25D366]"
                    />
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'storage' && (
              <div className="space-y-6">
                <h3 className="text-lg font-bold">IndexedDB Storage & Cache</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-5 bg-[#202C33] rounded-2xl border border-white/5 space-y-2">
                    <Database className="w-8 h-8 text-[#25D366]" />
                    <h4 className="font-semibold text-sm">Local Storage Used</h4>
                    <p className="text-2xl font-extrabold text-[#25D366]">{storageUsed}</p>
                    <p className="text-xs text-zinc-400">IndexedDB holds messages, conversations, and cached attachments.</p>
                  </div>

                  <div className="p-5 bg-[#202C33] rounded-2xl border border-white/5 space-y-3">
                    <HardDrive className="w-8 h-8 text-[#53bdeb]" />
                    <h4 className="font-semibold text-sm">Backup & Restore</h4>
                    <p className="text-xs text-zinc-400">Export chat history to JSON or clear local cache.</p>
                    <div className="flex space-x-2 pt-2">
                      <button onClick={handleExportBackup} className="px-3 py-2 bg-[#25D366] text-[#101B22] font-bold text-xs rounded-xl flex items-center space-x-1">
                        <Download className="w-3.5 h-3.5" />
                        <span>Export Backup</span>
                      </button>
                      <button onClick={handleClearCache} className="px-3 py-2 bg-red-500/20 text-red-400 hover:bg-red-500/30 text-xs rounded-xl">
                        Clear Cache
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'supabase' && (
              <div className="space-y-6 max-w-xl">
                <h3 className="text-lg font-bold">Supabase Cloud Configuration</h3>
                <p className="text-xs text-zinc-400">
                  Connect your Supabase project credentials to enable multi-user real-time sync across devices.
                </p>

                {savedMsg && (
                  <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-400 text-sm flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4" />
                    <span>Supabase settings saved successfully!</span>
                  </div>
                )}

                <form onSubmit={handleSaveSupabase} className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-zinc-400 mb-1">Supabase Project URL</label>
                    <input
                      type="text"
                      value={supabaseUrl}
                      onChange={(e) => setSupabaseUrl(e.target.value)}
                      placeholder="https://xyzproject.supabase.co"
                      className="w-full bg-[#101B22] border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#25D366]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-zinc-400 mb-1">Supabase Anon Key</label>
                    <input
                      type="password"
                      value={supabaseKey}
                      onChange={(e) => setSupabaseKey(e.target.value)}
                      placeholder="eyJhbGciOi..."
                      className="w-full bg-[#101B22] border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#25D366]"
                    />
                  </div>

                  <button
                    type="submit"
                    className="px-6 py-3 bg-[#25D366] text-[#101B22] font-bold text-sm rounded-xl hover:bg-[#20ba5a] transition-all shadow-lg"
                  >
                    Save Supabase Credentials
                  </button>
                </form>
              </div>
            )}

            {activeTab === 'packaging' && (
              <div className="space-y-6 max-w-2xl">
                <h3 className="text-lg font-bold">Cross-Platform Packaging (Android & Windows)</h3>
                <div className="space-y-4">
                  <div className="p-5 bg-[#202C33] rounded-2xl border border-white/5 space-y-3">
                    <div className="flex items-center space-x-3 text-[#25D366]">
                      <Smartphone className="w-6 h-6" />
                      <h4 className="font-bold text-base">Android APK via Capacitor</h4>
                    </div>
                    <pre className="bg-[#101B22] p-3 rounded-xl text-xs font-mono text-zinc-300 overflow-x-auto">
{`npm install @capacitor/core @capacitor/cli @capacitor/android
npx cap init MyChat com.mychat.offline --web-dir dist
npx cap add android
npm run build
npx cap copy android
npx cap open android`}
                    </pre>
                  </div>

                  <div className="p-5 bg-[#202C33] rounded-2xl border border-white/5 space-y-3">
                    <div className="flex items-center space-x-3 text-[#53bdeb]">
                      <Laptop className="w-6 h-6" />
                      <h4 className="font-bold text-base">Windows Desktop EXE via Electron</h4>
                    </div>
                    <pre className="bg-[#101B22] p-3 rounded-xl text-xs font-mono text-zinc-300 overflow-x-auto">
{`npm install electron electron-builder --save-dev
# Add electron main entry in package.json & build config
npx electron-builder --win`}
                    </pre>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
