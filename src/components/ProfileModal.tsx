import React, { useState } from 'react';
import { X, User, CheckCircle, Camera } from 'lucide-react';
import { UserProfile } from '../types';

interface ProfileModalProps {
  userProfile: UserProfile | null;
  onClose: () => void;
  onUpdateProfile: (updated: UserProfile) => void;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({
  userProfile,
  onClose,
  onUpdateProfile
}) => {
  const [name, setName] = useState(userProfile?.name || '');
  const [about, setAbout] = useState(userProfile?.about || '');
  const [phone, setPhone] = useState(userProfile?.phone || '');
  const [saved, setSaved] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userProfile) return;
    onUpdateProfile({
      ...userProfile,
      name,
      about,
      phone
    });
    setSaved(true);
    setTimeout(() => {
      setSaved(false);
      onClose();
    }, 1200);
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-[#18252D] border border-white/10 rounded-3xl overflow-hidden flex flex-col text-white shadow-2xl relative">
        <div className="h-20 bg-[#202C33] px-6 flex items-center justify-between border-b border-[#222D34]">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-[#25D366]/20 text-[#25D366] flex items-center justify-center">
              <User className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold">Profile & Account</h2>
              <p className="text-xs text-zinc-400">Manage your MyChat identity</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-zinc-400 hover:text-white rounded-full hover:bg-white/5">
            <X className="w-5 h-5" />
          </button>
        </div>

        {saved && (
          <div className="m-4 p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-400 text-sm flex items-center justify-center space-x-2">
            <CheckCircle className="w-4 h-4" />
            <span>Profile updated successfully!</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="flex flex-col items-center mb-4">
            <div className="relative group cursor-pointer">
              <img src={userProfile?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'} alt="Avatar" className="w-24 h-24 rounded-full object-cover border-2 border-[#25D366]" />
              <div className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <Camera className="w-6 h-6 text-white" />
              </div>
            </div>
            <span className="text-xs text-zinc-400 mt-2">@{userProfile?.username}</span>
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1">Display Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-[#101B22] border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#25D366]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1">About / Status Bio</label>
            <input
              type="text"
              value={about}
              onChange={(e) => setAbout(e.target.value)}
              className="w-full bg-[#101B22] border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#25D366]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1">Phone Number</label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full bg-[#101B22] border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#25D366]"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3.5 bg-[#25D366] text-[#101B22] font-bold text-sm rounded-xl hover:bg-[#20ba5a] transition-all shadow-lg"
          >
            Save Changes
          </button>
        </form>
      </div>
    </div>
  );
};
