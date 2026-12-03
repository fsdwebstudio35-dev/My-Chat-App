import React, { useState } from 'react';
import { X, Users, Check } from 'lucide-react';
import { Contact } from '../types';

interface GroupCreateModalProps {
  contacts: Contact[];
  onClose: () => void;
  onCreateGroup: (name: string, selectedUserIds: string[]) => void;
}

export const GroupCreateModal: React.FC<GroupCreateModalProps> = ({
  contacts,
  onClose,
  onCreateGroup
}) => {
  const [groupName, setGroupName] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const toggleSelect = (id: string) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter(item => item !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!groupName.trim() || selectedIds.length === 0) return;
    onCreateGroup(groupName.trim(), selectedIds);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-[#18252D] border border-white/10 rounded-3xl overflow-hidden flex flex-col text-white shadow-2xl relative">
        <div className="h-20 bg-[#202C33] px-6 flex items-center justify-between border-b border-[#222D34]">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-[#25D366]/20 text-[#25D366] flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold">Create Group Chat</h2>
              <p className="text-xs text-zinc-400">Select participants for group messaging</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-zinc-400 hover:text-white rounded-full hover:bg-white/5">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1">Group Name</label>
            <input
              type="text"
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
              placeholder="e.g. Engineering & P2P Team"
              className="w-full bg-[#101B22] border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#25D366]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-2">Select Participants ({selectedIds.length} selected)</label>
            <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
              {contacts.map(c => {
                const isSelected = selectedIds.includes(c.userId);
                return (
                  <div
                    key={c.id}
                    onClick={() => toggleSelect(c.userId)}
                    className={`flex items-center justify-between p-3 rounded-2xl cursor-pointer transition-colors border ${
                      isSelected ? 'bg-[#25D366]/10 border-[#25D366]/30 text-white' : 'bg-[#202C33] border-white/5 text-zinc-300 hover:bg-[#2a3942]'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <img src={c.avatar} alt={c.name} className="w-10 h-10 rounded-full object-cover" />
                      <div>
                        <h4 className="text-sm font-medium">{c.name}</h4>
                        <span className="text-[11px] text-zinc-400">@{c.username}</span>
                      </div>
                    </div>
                    <div className={`w-5 h-5 rounded-full flex items-center justify-center border ${
                      isSelected ? 'bg-[#25D366] border-[#25D366] text-[#101B22]' : 'border-zinc-500'
                    }`}>
                      {isSelected && <Check className="w-3.5 h-3.5 font-bold" />}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <button
            type="submit"
            disabled={!groupName.trim() || selectedIds.length === 0}
            className="w-full py-3.5 bg-[#25D366] text-[#101B22] font-bold text-sm rounded-xl hover:bg-[#20ba5a] transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Create Group Chat
          </button>
        </form>
      </div>
    </div>
  );
};
