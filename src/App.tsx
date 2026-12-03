import React, { useState, useEffect } from 'react';
import { db, seedInitialData } from './db/db';
import { UserProfile, Conversation, Message, Contact, AppSettings } from './types';
import { SplashWelcome } from './components/SplashWelcome';
import { AuthScreen } from './components/AuthScreen';
import { Sidebar } from './components/Sidebar';
import { ChatWindow } from './components/ChatWindow';
import { OfflineIndicator } from './components/OfflineIndicator';
import { CallModal } from './components/CallModal';
import { DevicePairingModal } from './components/DevicePairingModal';
import { SettingsView } from './components/SettingsView';
import { ContactsModal } from './components/ContactsModal';
import { ProfileModal } from './components/ProfileModal';
import { GroupCreateModal } from './components/GroupCreateModal';
import { MessageSquare } from 'lucide-react';
import { supabaseService } from './services/supabaseClient';

export default function App() {
  const [currentView, setCurrentView] = useState<'welcome' | 'auth' | 'app'>('welcome');
  const [currentUserId, setCurrentUserId] = useState<string>('user_alex_morgan');
  
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [activeConversationId, setActiveConversationId] = useState<string | null>('conv_1');

  // Modals
  const [showSettings, setShowSettings] = useState(false);
  const [showContacts, setShowContacts] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [showGroupModal, setShowGroupModal] = useState(false);
  const [showPairingModal, setShowPairingModal] = useState(false);
  const [activeCall, setActiveCall] = useState<{ type: 'audio' | 'video'; recipientName: string; recipientAvatar: string } | null>(null);

  useEffect(() => {
    const checkSessionAndInit = async () => {
      // Check Supabase session
      try {
        const session = await supabaseService.getSession();
        if (session?.user) {
          const uId = session.user.id;
          setCurrentUserId(uId);
          setUserProfile({
            id: uId,
            name: session.user.user_metadata?.name || 'User',
            username: session.user.user_metadata?.username || 'user',
            phone: '',
            avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
            about: 'Available',
            status: 'online',
            isOnline: true,
            privacy: { lastSeenVisible: 'everyone', profilePhotoVisible: 'everyone', statusVisible: 'everyone', readReceipts: true }
          });
          await seedInitialData(uId);
          await loadDbData();
          setCurrentView('app');
          return;
        }
      } catch (e) {
        console.error('Session check error:', e);
      }

      // Check local stored user session
      const storedUser = localStorage.getItem('mychat_current_user');
      if (storedUser) {
        try {
          const parsed = JSON.parse(storedUser);
          setCurrentUserId(parsed.id);
          await seedInitialData(parsed.id);
          await loadDbData();
          setCurrentView('app');
          return;
        } catch (e) {
          console.error(e);
        }
      }
    };

    checkSessionAndInit();
  }, []);

  const loadDbData = async () => {
    const profile = await db.userProfile.get(currentUserId);
    if (profile) setUserProfile(profile);

    const convs = await db.conversations.toArray();
    setConversations(convs);

    const conts = await db.contacts.toArray();
    setContacts(conts);

    const sets = await db.settings.get('main_settings');
    if (sets) {
      setSettings(sets);
      if (sets.supabaseUrl && sets.supabaseAnonKey) {
        supabaseService.updateCredentials(sets.supabaseUrl, sets.supabaseAnonKey);
      }
    }

    if (activeConversationId) {
      const msgs = await db.messages.where('conversationId').equals(activeConversationId).toArray();
      setMessages(msgs);
    }
  };

  useEffect(() => {
    if (activeConversationId) {
      db.messages.where('conversationId').equals(activeConversationId).toArray().then(setMessages);
    }
  }, [activeConversationId]);

  const handleSuccessfulAuth = async (user: { id: string; name: string; username: string }) => {
    setCurrentUserId(user.id);
    localStorage.setItem('mychat_current_user', JSON.stringify(user));
    await seedInitialData(user.id);
    await loadDbData();
    setCurrentView('app');
  };

  const handleSendMessage = async (content: string, type: 'text' | 'image' | 'audio' | 'document' = 'text', replyToId?: string) => {
    if (!activeConversationId || !userProfile) return;

    const replyMsg = replyToId ? messages.find(m => m.id === replyToId) : undefined;

    const newMessage: Message = {
      id: 'msg_' + Date.now() + Math.random().toString(36).substr(2, 5),
      conversationId: activeConversationId,
      senderId: userProfile.id,
      senderName: userProfile.name,
      type,
      content,
      timestamp: new Date().toISOString(),
      status: 'sent',
      reactions: {},
      syncStatus: navigator.onLine && supabaseService.isConfigured() ? 'synced' : 'pending_sync',
      replyTo: replyMsg ? { id: replyMsg.id, senderName: replyMsg.senderName || 'User', content: replyMsg.content } : undefined
    };

    // Save to local IndexedDB immediately for offline-first responsiveness
    await db.messages.add(newMessage);

    // If Supabase is configured and online, push to Supabase
    if (navigator.onLine && supabaseService.isConfigured()) {
      try {
        await supabaseService.sendMessage({
          conversationId: activeConversationId,
          senderId: userProfile.id,
          type,
          content
        });
      } catch (err) {
        console.error('Failed to sync message to Supabase, queued locally:', err);
        await db.syncQueue.add({
          action: 'send_message',
          payload: newMessage,
          createdAt: new Date().toISOString(),
          retryCount: 0
        });
      }
    } else {
      await db.syncQueue.add({
        action: 'send_message',
        payload: newMessage,
        createdAt: new Date().toISOString(),
        retryCount: 0
      });
    }

    // Update conversation last message
    await db.conversations.update(activeConversationId, {
      lastMessage: {
        content: type === 'text' ? content : `[${type.toUpperCase()}]`,
        timestamp: newMessage.timestamp,
        senderName: userProfile.name,
        type
      }
    });

    await loadDbData();
  };

  const handleDeleteMessage = async (messageId: string) => {
    await db.messages.delete(messageId);
    await loadDbData();
  };

  const handleReactMessage = async (messageId: string, emoji: string) => {
    const msg = await db.messages.get(messageId);
    if (!msg || !userProfile) return;

    const currentReactions = msg.reactions || {};
    const existingUsers = currentReactions[emoji] || [];
    
    if (existingUsers.includes(userProfile.id)) {
      currentReactions[emoji] = existingUsers.filter(id => id !== userProfile.id);
      if (currentReactions[emoji].length === 0) delete currentReactions[emoji];
    } else {
      currentReactions[emoji] = [...existingUsers, userProfile.id];
    }

    await db.messages.update(messageId, { reactions: currentReactions });
    await loadDbData();
  };

  const handleStartChatWithContact = async (contact: Contact) => {
    let existing = conversations.find(c => c.type === 'direct' && c.participants.includes(contact.userId));
    if (!existing) {
      const newConvId = 'conv_' + Date.now();
      const newConv: Conversation = {
        id: newConvId,
        type: 'direct',
        participants: [currentUserId, contact.userId],
        unreadCount: 0,
        createdAt: new Date().toISOString()
      };
      await db.conversations.add(newConv);
      setActiveConversationId(newConvId);
    } else {
      setActiveConversationId(existing.id);
    }
    setShowContacts(false);
    await loadDbData();
  };

  const handleAddContact = async (name: string, phone: string, username: string) => {
    const newContact: Contact = {
      id: 'contact_' + Date.now(),
      userId: 'user_' + Date.now(),
      name,
      username,
      phone,
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
      about: 'Available on MyChat Offline',
      isOnline: true
    };
    await db.contacts.add(newContact);
    await loadDbData();
  };

  const handleCreateGroup = async (name: string, selectedUserIds: string[]) => {
    const newConvId = 'conv_group_' + Date.now();
    const newConv: Conversation = {
      id: newConvId,
      type: 'group',
      name,
      avatar: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=150',
      participants: [currentUserId, ...selectedUserIds],
      adminIds: [currentUserId],
      unreadCount: 0,
      createdAt: new Date().toISOString(),
      lastMessage: {
        content: `Group "${name}" created successfully.`,
        timestamp: new Date().toISOString(),
        senderName: 'System',
        type: 'text'
      }
    };
    await db.conversations.add(newConv);
    setActiveConversationId(newConvId);
    await loadDbData();
  };

  if (currentView === 'welcome') {
    return (
      <SplashWelcome 
        onGetStarted={() => setCurrentView('app')} 
        onLogin={() => setCurrentView('auth')} 
      />
    );
  }

  if (currentView === 'auth') {
    return (
      <AuthScreen 
        onSuccessfulAuth={handleSuccessfulAuth} 
        onBackToWelcome={() => setCurrentView('welcome')} 
      />
    );
  }

  const activeConv = conversations.find(c => c.id === activeConversationId);

  return (
    <div className="h-screen w-screen flex flex-col bg-[#111B21] text-white overflow-hidden">
      <OfflineIndicator onOpenOfflineModal={() => setShowSettings(true)} />

      <div className="flex-1 flex overflow-hidden">
        <Sidebar
          userProfile={userProfile}
          conversations={conversations}
          contacts={contacts}
          activeConversationId={activeConversationId}
          onSelectConversation={(id) => setActiveConversationId(id)}
          onOpenSettings={() => setShowSettings(true)}
          onOpenContacts={() => setShowContacts(true)}
          onOpenNewGroup={() => setShowGroupModal(true)}
          onOpenPairing={() => setShowPairingModal(true)}
          onOpenProfile={() => setShowProfile(true)}
        />

        {activeConv ? (
          <ChatWindow
            conversation={activeConv}
            userProfile={userProfile}
            contacts={contacts}
            messages={messages}
            onSendMessage={handleSendMessage}
            onStartCall={(type) => {
              const otherId = activeConv.participants.find(p => p !== currentUserId);
              const contact = contacts.find(c => c.userId === otherId);
              setActiveCall({
                type,
                recipientName: activeConv.name || contact?.name || 'Contact',
                recipientAvatar: activeConv.avatar || contact?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'
              });
            }}
            onDeleteMessage={handleDeleteMessage}
            onReactMessage={handleReactMessage}
          />
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center bg-[#222d34] text-center p-8">
            <div className="w-20 h-20 bg-[#25D366]/20 text-[#25D366] rounded-3xl flex items-center justify-center mb-4">
              <MessageSquare className="w-10 h-10" />
            </div>
            <h2 className="text-2xl font-bold mb-2">MyChat Offline Dashboard</h2>
            <p className="text-sm text-zinc-400 max-w-md">
              Select a conversation from the sidebar or click '+' to start a new chat, group, or local Wi-Fi pairing session.
            </p>
          </div>
        )}
      </div>

      {showSettings && settings && (
        <SettingsView
          settings={settings}
          userProfile={userProfile}
          onClose={() => setShowSettings(false)}
          onUpdateSettings={(newSets) => {
            setSettings(newSets);
            db.settings.put({ id: 'main_settings', ...newSets });
            if (newSets.supabaseUrl && newSets.supabaseAnonKey) {
              supabaseService.updateCredentials(newSets.supabaseUrl, newSets.supabaseAnonKey);
            }
          }}
        />
      )}

      {showContacts && (
        <ContactsModal
          contacts={contacts}
          onClose={() => setShowContacts(false)}
          onStartChatWithContact={handleStartChatWithContact}
          onAddContact={handleAddContact}
        />
      )}

      {showProfile && (
        <ProfileModal
          userProfile={userProfile}
          onClose={() => setShowProfile(false)}
          onUpdateProfile={async (updated) => {
            setUserProfile(updated);
            await db.userProfile.put(updated);
          }}
        />
      )}

      {showGroupModal && (
        <GroupCreateModal
          contacts={contacts}
          onClose={() => setShowGroupModal(false)}
          onCreateGroup={handleCreateGroup}
        />
      )}

      {showPairingModal && (
        <DevicePairingModal
          onClose={() => setShowPairingModal(false)}
        />
      )}

      {activeCall && (
        <CallModal
          recipientName={activeCall.recipientName}
          recipientAvatar={activeCall.recipientAvatar}
          type={activeCall.type}
          onEndCall={() => setActiveCall(null)}
        />
      )}
    </div>
  );
}
