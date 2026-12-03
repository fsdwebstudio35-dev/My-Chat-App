export type UserStatus = 'online' | 'offline' | 'away' | 'busy';

export interface UserProfile {
  id: string;
  name: string;
  username: string;
  phone: string;
  avatar: string;
  about: string;
  status: UserStatus;
  lastSeen?: string;
  isOnline: boolean;
  privacy: {
    lastSeenVisible: 'everyone' | 'contacts' | 'nobody';
    profilePhotoVisible: 'everyone' | 'contacts' | 'nobody';
    statusVisible: 'everyone' | 'contacts' | 'nobody';
    readReceipts: boolean;
  };
}

export type MessageType = 'text' | 'image' | 'video' | 'audio' | 'document';

export interface MessageReceipt {
  userId: string;
  status: 'sent' | 'delivered' | 'read';
  timestamp: string;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  senderName?: string;
  type: MessageType;
  content: string; // text or url/dataUri
  fileName?: string;
  fileSize?: string;
  timestamp: string;
  status: 'pending' | 'sent' | 'delivered' | 'read' | 'failed';
  replyTo?: {
    id: string;
    senderName: string;
    content: string;
  };
  reactions: { [emoji: string]: string[] }; // emoji -> array of userIds
  isEdited?: boolean;
  isDeleted?: boolean;
  syncStatus: 'synced' | 'pending_sync';
}

export interface Conversation {
  id: string;
  type: 'direct' | 'group' | 'local_wifi';
  name?: string;
  avatar?: string;
  participants: string[]; // userIds
  adminIds?: string[];
  lastMessage?: {
    content: string;
    timestamp: string;
    senderName?: string;
    type: MessageType;
  };
  unreadCount: number;
  isPinned?: boolean;
  isArchived?: boolean;
  createdAt: string;
}

export interface Contact {
  id: string;
  userId: string;
  name: string;
  username: string;
  phone: string;
  avatar: string;
  about: string;
  isOnline: boolean;
  lastSeen?: string;
}

export interface CallRecord {
  id: string;
  callerId: string;
  callerName: string;
  callerAvatar: string;
  recipientId: string;
  type: 'audio' | 'video';
  direction: 'incoming' | 'outgoing' | 'missed';
  startTime: string;
  durationSeconds?: number;
  status: 'completed' | 'missed' | 'rejected' | 'busy';
}

export interface SyncQueueItem {
  id?: number;
  action: 'send_message' | 'update_profile' | 'create_conversation';
  payload: any;
  createdAt: string;
  retryCount: number;
}

export interface PeerDevice {
  id: string;
  name: string;
  ipAddress: string;
  isConnected: boolean;
  lastSeen: string;
  signalStrength: 'strong' | 'medium' | 'weak';
}

export interface AppSettings {
  theme: 'light' | 'dark' | 'system';
  fontSize: 'small' | 'medium' | 'large';
  enterIsSend: boolean;
  soundEnabled: boolean;
  desktopNotifications: boolean;
  autoDownloadMedia: boolean;
  storageLimitMb: number;
  supabaseUrl: string;
  supabaseAnonKey: string;
  useSupabaseCloud: boolean;
}
