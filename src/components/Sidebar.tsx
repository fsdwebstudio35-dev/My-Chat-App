import React, { useState } from 'react';
import { 
  MessageSquare, Users, Phone, Settings, Search, Filter, Plus, 
  Wifi, Shield, CheckCheck, Circle, Pin, Archive, MoreVertical, Smartphone 
} from 'lucide-react';
import { Conversation, Contact, UserProfile } from '../types';

interface SidebarProps {
  userProfile: UserProfile | null;
  conversations: Conversation[];
  contacts: Contact[];
  activeConversationId: string | null;
  onSelectConversation: (id: string) => void;
  onOpenSettings: () => void;
  onOpenContacts: () => void;
  onOpenNewGroup: () => void;
  onOpenPairing: () => void;
  onOpenProfile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  userProfile,
  conversations,
  contacts,
  activeConversationId,
  onSelectConversation,
  onOpenSettings,
  onOpenContacts,
  onOpenNewGroup,
  onOpenPairing,
  onOpenProfile
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'all' | 'unread' | 'groups' | 'p2p'>('all');
  const [showMenu, setShowMenu] = useState(false);

  const filteredConversations = conversations.filter(conv => {
    const name = conv.name || contacts.find(c => conv.participants.includes(c.userId))?.name || 'Chat';
    const matchesSearch = name.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (!matchesSearch) return false;
    if (activeTab === 'unread') return conv.unreadCount > 0;
    if (activeTab === 'groups') return conv.type === 'group';
    if (activeTab === 'p2p') return conv.type === 'local_wifi';
    return true;
  });

  return (
    <aside className="w-full md:w-80 lg:w-96 bg-[#111B21] border-r border-[#222D34] flex flex-col h-full select-none">
      {/* Top Profile & Header */}
      <div className="h-16 bg-[#202C33] px-4 flex items-center justify-between border-b border-[#222D34]">
        <div 
          onClick={onOpenProfile}
          className="flex items-center space-x-3 cursor-pointer group"
        >
          <div className="relative">
            <img 
              src={userProfile?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'} 
              alt="Profile" 
              className="w-10 h-10 rounded-full object-cover border border-white/10 group-hover:border-[#25D366] transition-colors"
            />
            <span className="absolute bottom-0 right-0 w-3 h-3 bg-[#25D366] border-2 border-[#202C33] rounded-full" />
          </div>
          <div>
            <h4 className="text-sm font-semibold text-zinc-100 group-hover:text-[#25D366] transition-colors">
              {userProfile?.name || 'Alex Morgan'}
            </h4>
            <span className="text-[11px] text-zinc-400 capitalize flex items-center space-x-1">
              <span className="w-1.5 h-1.5 rounded-full bg-[#25D366]" />
              <span>{userProfile?.status || 'online'}</span>
            </span>
          </div>
        </div>

        <div className="flex items-center space-x-1 text-zinc-300">
          <button 
            onClick={onOpenPairing}
            title="Local Wi-Fi P2P Pairing"
            className="p-2 hover:bg-[#374248] rounded-full transition-colors relative"
          >
            <Smartphone className="w-5 h-5 text-[#25D366]" />
          </button>
          <button 
            onClick={onOpenNewGroup}
            title="New Group"
            className="p-2 hover:bg-[#374248] rounded-full transition-colors"
          >
            <Users className="w-5 h-5" />
          </button>
          <button 
            onClick={onOpenContacts}
            title="Contacts"
            className="p-2 hover:bg-[#374248] rounded-full transition-colors"
          >
            <Plus className="w-5 h-5" />
          </button>
          <div className="relative">
            <button 
              onClick={() => setShowMenu(!showMenu)}
              className="p-2 hover:bg-[#374248] rounded-full transition-colors"
            >
              <MoreVertical className="w-5 h-5" />
            </button>

            {showMenu && (
              <div className="absolute right-0 mt-2 w-48 bg-[#233138] border border-[#374248] rounded-xl shadow-2xl py-2 z-50 text-sm">
                <button 
                  onClick={() => { setShowMenu(false); onOpenProfile(); }}
                  className="w-full px-4 py-2 text-left hover:bg-[#374248] text-zinc-200"
                >
                  Profile Settings
                </button>
                <button 
                  onClick={() => { setShowMenu(false); onOpenPairing(); }}
                  className="w-full px-4 py-2 text-left hover:bg-[#374248] text-zinc-200 flex items-center justify-between"
                >
                  <span>P2P Device Pairing</span>
                  <span className="w-2 h-2 rounded-full bg-[#25D366]" />
                </button>
                <button 
                  onClick={() => { setShowMenu(false); onOpenSettings(); }}
                  className="w-full px-4 py-2 text-left hover:bg-[#374248] text-zinc-200"
                >
                  App Settings & Storage
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="p-3 bg-[#111B21] border-b border-[#222D34] space-y-2">
        <div className="relative">
          <Search className="absolute left-3.5 top-3 w-4 h-4 text-zinc-400" />
          <input 
            type="text" 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search or start new chat" 
            className="w-full bg-[#202C33] text-zinc-100 placeholder-zinc-500 text-sm rounded-lg pl-10 pr-4 py-2 focus:outline-none focus:ring-1 focus:ring-[#25D366]"
          />
        </div>

        <div className="flex items-center space-x-1.5 overflow-x-auto pb-1 text-xs scrollbar-none">
          <button 
            onClick={() => setActiveTab('all')}
            className={`px-3 py-1 rounded-full whitespace-nowrap transition-colors ${activeTab === 'all' ? 'bg-[#005c4b] text-[#e9edef]' : 'bg-[#202C33] text-zinc-400 hover:bg-[#2a3942]'}`}
          >
            All Chats
          </button>
          <button 
            onClick={() => setActiveTab('unread')}
            className={`px-3 py-1 rounded-full whitespace-nowrap transition-colors ${activeTab === 'unread' ? 'bg-[#005c4b] text-[#e9edef]' : 'bg-[#202C33] text-zinc-400 hover:bg-[#2a3942]'}`}
          >
            Unread
          </button>
          <button 
            onClick={() => setActiveTab('groups')}
            className={`px-3 py-1 rounded-full whitespace-nowrap transition-colors ${activeTab === 'groups' ? 'bg-[#005c4b] text-[#e9edef]' : 'bg-[#202C33] text-zinc-400 hover:bg-[#2a3942]'}`}
          >
            Groups
          </button>
          <button 
            onClick={() => setActiveTab('p2p')}
            className={`px-3 py-1 rounded-full whitespace-nowrap transition-colors ${activeTab === 'p2p' ? 'bg-[#005c4b] text-[#e9edef]' : 'bg-[#202C33] text-zinc-400 hover:bg-[#2a3942]'}`}
          >
            Wi-Fi P2P
          </button>
        </div>
      </div>

      {/* Conversations List */}
      <div className="flex-1 overflow-y-auto divide-y divide-[#222D34]/40">
        {filteredConversations.length === 0 ? (
          <div className="h-48 flex flex-col items-center justify-center text-zinc-500 text-xs p-6 text-center">
            <MessageSquare className="w-8 h-8 mb-2 opacity-40" />
            <p>No conversations found</p>
            <button onClick={onOpenContacts} className="mt-2 text-[#25D366] hover:underline">
              Start a new chat
            </button>
          </div>
        ) : (
          filteredConversations.map(conv => {
            const isSelected = conv.id === activeConversationId;
            const otherParticipantId = conv.participants.find(p => p !== userProfile?.id);
            const contact = contacts.find(c => c.userId === otherParticipantId);
            const chatName = conv.name || contact?.name || 'Unknown Contact';
            const chatAvatar = conv.avatar || contact?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150';
            const timeStr = conv.lastMessage?.timestamp ? new Date(conv.lastMessage.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '';

            return (
              <div
                key={conv.id}
                onClick={() => onSelectConversation(conv.id)}
                className={`flex items-center px-4 py-3 cursor-pointer transition-colors relative ${
                  isSelected ? 'bg-[#2a3942]' : 'hover:bg-[#202C33]/60'
                }`}
              >
                <div className="relative mr-3 flex-shrink-0">
                  <img 
                    src={chatAvatar} 
                    alt={chatName} 
                    className="w-12 h-12 rounded-full object-cover"
                  />
                  {contact?.isOnline && (
                    <span className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-[#25D366] border-2 border-[#111B21] rounded-full" />
                  )}
                  {conv.type === 'local_wifi' && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-[#00a884] text-white text-[10px] flex items-center justify-center rounded-full shadow" title="Wi-Fi P2P">
                      Wi
                    </span>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <h3 className="text-sm font-medium text-zinc-100 truncate">{chatName}</h3>
                    <span className="text-[11px] text-zinc-400 flex-shrink-0 ml-2">{timeStr}</span>
                  </div>

                  <div className="flex items-center justify-between text-xs text-zinc-400">
                    <p className="truncate pr-2">
                      {conv.lastMessage?.content || 'No messages yet'}
                    </p>
                    <div className="flex items-center space-x-1 flex-shrink-0">
                      {conv.isPinned && <Pin className="w-3 h-3 text-[#25D366] rotate-45" />}
                      {conv.unreadCount > 0 && (
                        <span className="w-5 h-5 bg-[#25D366] text-[#111B21] font-bold rounded-full flex items-center justify-center text-[10px]">
                          {conv.unreadCount}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Footer Settings shortcut */}
      <div className="p-3 bg-[#202C33] border-t border-[#222D34] flex items-center justify-between">
        <button
          onClick={onOpenSettings}
          className="flex items-center space-x-2 text-xs text-zinc-300 hover:text-[#25D366] transition-colors"
        >
          <Settings className="w-4 h-4" />
          <span>Settings & Storage</span>
        </button>
        <span className="text-[10px] text-zinc-500 font-mono">v1.2.0 Offline</span>
      </div>
    </aside>
  );
};
