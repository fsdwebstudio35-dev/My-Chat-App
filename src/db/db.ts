import Dexie, { type Table } from 'dexie';
import { Conversation, Message, Contact, CallRecord, SyncQueueItem, UserProfile, AppSettings } from '../types';

export class MyChatDatabase extends Dexie {
  conversations!: Table<Conversation, string>;
  messages!: Table<Message, string>;
  contacts!: Table<Contact, string>;
  callHistory!: Table<CallRecord, string>;
  syncQueue!: Table<SyncQueueItem, number>;
  userProfile!: Table<UserProfile, string>;
  settings!: Table<AppSettings & { id: string }, string>;

  constructor() {
    super('MyChatOfflineDB');
    this.version(1).stores({
      conversations: 'id, type, isPinned, isArchived, updatedAt',
      messages: 'id, conversationId, timestamp, syncStatus, status',
      contacts: 'id, userId, username, phone',
      callHistory: 'id, startTime, recipientId',
      syncQueue: '++id, createdAt, action',
      userProfile: 'id, username',
      settings: 'id'
    });
  }
}

export const db = new MyChatDatabase();

// Initial seed data for demo & offline usage
export const seedInitialData = async (currentUserId: string) => {
  const existingProfile = await db.userProfile.get(currentUserId);
  if (!existingProfile) {
    await db.userProfile.put({
      id: currentUserId,
      name: 'Alex Morgan',
      username: 'alexmorgan',
      phone: '+1 (555) 234-5678',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
      about: 'Available offline & online 🚀',
      status: 'online',
      isOnline: true,
      privacy: {
        lastSeenVisible: 'everyone',
        profilePhotoVisible: 'everyone',
        statusVisible: 'everyone',
        readReceipts: true
      }
    });
  }

  const existingSettings = await db.settings.get('main_settings');
  if (!existingSettings) {
    await db.settings.put({
      id: 'main_settings',
      theme: 'dark',
      fontSize: 'medium',
      enterIsSend: true,
      soundEnabled: true,
      desktopNotifications: true,
      autoDownloadMedia: true,
      storageLimitMb: 1024,
      supabaseUrl: '',
      supabaseAnonKey: '',
      useSupabaseCloud: false
    });
  }

  const contactCount = await db.contacts.count();
  if (contactCount === 0) {
    const seedContacts: Contact[] = [
      {
        id: 'contact_1',
        userId: 'user_sarah',
        name: 'Sarah Connor',
        username: 'sarahc',
        phone: '+1 (555) 987-6543',
        avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
        about: 'Protecting the future. 🛡️',
        isOnline: true,
        lastSeen: new Date().toISOString()
      },
      {
        id: 'contact_2',
        userId: 'user_neo',
        name: 'Thomas Anderson (Neo)',
        username: 'neo',
        phone: '+1 (555) 456-7890',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
        about: 'Following the white rabbit 🐇',
        isOnline: false,
        lastSeen: new Date(Date.now() - 3600000).toISOString()
      },
      {
        id: 'contact_3',
        userId: 'user_group_dev',
        name: 'Dev Squad & P2P Team',
        username: 'devsquad',
        phone: '+1 (555) 000-0000',
        avatar: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=150',
        about: 'Building offline-first WebRTC chat',
        isOnline: true
      }
    ];
    await db.contacts.bulkPut(seedContacts);

    const seedConversations: Conversation[] = [
      {
        id: 'conv_1',
        type: 'direct',
        participants: [currentUserId, 'user_sarah'],
        lastMessage: {
          content: 'Hey Alex! Are we testing the offline sync queue today?',
          timestamp: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
          senderName: 'Sarah Connor',
          type: 'text'
        },
        unreadCount: 1,
        isPinned: true,
        createdAt: new Date(Date.now() - 1000 * 3600 * 24).toISOString()
      },
      {
        id: 'conv_2',
        type: 'direct',
        participants: [currentUserId, 'user_neo'],
        lastMessage: {
          content: 'The Matrix has you... check the IndexedDB inspection.',
          timestamp: new Date(Date.now() - 1000 * 3600 * 3).toISOString(),
          senderName: 'Thomas Anderson',
          type: 'text'
        },
        unreadCount: 0,
        isPinned: false,
        createdAt: new Date(Date.now() - 1000 * 3600 * 48).toISOString()
      },
      {
        id: 'conv_3',
        type: 'group',
        name: 'Dev Squad & P2P Team',
        avatar: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=150',
        participants: [currentUserId, 'user_sarah', 'user_neo'],
        adminIds: [currentUserId],
        lastMessage: {
          content: 'WebRTC P2P DataChannel connection established successfully!',
          timestamp: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
          senderName: 'Alex Morgan',
          type: 'text'
        },
        unreadCount: 0,
        isPinned: true,
        createdAt: new Date(Date.now() - 1000 * 3600 * 72).toISOString()
      }
    ];
    await db.conversations.bulkPut(seedConversations);

    const seedMessages: Message[] = [
      {
        id: 'msg_1',
        conversationId: 'conv_1',
        senderId: 'user_sarah',
        senderName: 'Sarah Connor',
        type: 'text',
        content: 'Hey Alex! Are we testing the offline sync queue today?',
        timestamp: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
        status: 'delivered',
        reactions: { '👍': ['user_sarah'] },
        syncStatus: 'synced'
      },
      {
        id: 'msg_2',
        conversationId: 'conv_2',
        senderId: 'user_neo',
        senderName: 'Thomas Anderson',
        type: 'text',
        content: 'The Matrix has you... check the IndexedDB inspection.',
        timestamp: new Date(Date.now() - 1000 * 3600 * 3).toISOString(),
        status: 'read',
        reactions: { '🔥': ['user_neo'] },
        syncStatus: 'synced'
      },
      {
        id: 'msg_3',
        conversationId: 'conv_3',
        senderId: currentUserId,
        senderName: 'Alex Morgan',
        type: 'text',
        content: 'WebRTC P2P DataChannel connection established successfully!',
        timestamp: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
        status: 'sent',
        reactions: {},
        syncStatus: 'synced'
      }
    ];
    await db.messages.bulkPut(seedMessages);
  }
};
