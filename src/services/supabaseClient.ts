import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { AppSettings, Conversation, Message, UserProfile } from '../types';
import { db } from '../db/db';

class SupabaseService {
  private client: SupabaseClient | null = null;
  private url: string = '';
  private anonKey: string = '';

  constructor() {
    this.initFromStorageOrEnv();
  }

  public initFromStorageOrEnv() {
    const envUrl = (import.meta as any).env?.VITE_SUPABASE_URL || '';
    const envKey = (import.meta as any).env?.VITE_SUPABASE_ANON_KEY || '';
    
    // Also check localStorage / IndexedDB settings
    const storedUrl = localStorage.getItem('mychat_supabase_url') || envUrl;
    const storedKey = localStorage.getItem('mychat_supabase_key') || envKey;

    if (storedUrl && storedKey && storedUrl !== 'https://your-project-id.supabase.co') {
      this.url = storedUrl;
      this.anonKey = storedKey;
      try {
        this.client = createClient(storedUrl, storedKey);
      } catch (e) {
        console.error('Failed to initialize Supabase client:', e);
        this.client = null;
      }
    } else {
      this.client = null;
    }
  }

  public updateCredentials(url: string, key: string) {
    this.url = url;
    this.anonKey = key;
    localStorage.setItem('mychat_supabase_url', url);
    localStorage.setItem('mychat_supabase_key', key);
    if (url && key) {
      try {
        this.client = createClient(url, key);
      } catch (e) {
        console.error('Failed to init Supabase with new credentials:', e);
        this.client = null;
      }
    } else {
      this.client = null;
    }
  }

  public isConfigured(): boolean {
    return Boolean(this.client && this.url && this.anonKey);
  }

  public getClient(): SupabaseClient | null {
    return this.client;
  }

  // Auth Methods
  public async signUp(email: string, pass: string, name: string, username: string) {
    if (!this.client) {
      throw new Error('Supabase is not configured. Please enter your Supabase URL & Anon Key in Settings, or use Offline IndexedDB mode.');
    }

    const { data, error } = await this.client.auth.signUp({
      email,
      password: pass,
      options: {
        data: { name, username }
      }
    });

    if (error) throw error;
    if (data.user) {
      // Create profile record in public.profiles
      await this.client.from('profiles').upsert({
        id: data.user.id,
        name,
        username,
        phone: '',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
        about: 'Available on MyChat Offline',
        status: 'online',
        is_online: true
      });
    }
    return data;
  }

  public async signIn(email: string, pass: string) {
    if (!this.client) {
      throw new Error('Supabase is not configured. Please enter your Supabase URL & Anon Key in Settings.');
    }

    const { data, error } = await this.client.auth.signInWithPassword({
      email,
      password: pass
    });

    if (error) throw error;
    return data;
  }

  public async signOut() {
    if (this.client) {
      await this.client.auth.signOut();
    }
    localStorage.removeItem('mychat_current_user');
  }

  public async getSession() {
    if (!this.client) return null;
    const { data } = await this.client.auth.getSession();
    return data.session;
  }

  // Database / Messaging Methods
  public async fetchConversations(userId: string) {
    if (!this.client) return [];
    const { data, error } = await this.client
      .from('conversation_members')
      .select('conversation_id, conversations(*)')
      .eq('user_id', userId);

    if (error) {
      console.error('Error fetching Supabase conversations:', error);
      return [];
    }
    return data?.map((item: any) => item.conversations) || [];
  }

  public async fetchMessages(conversationId: string) {
    if (!this.client) return [];
    const { data, error } = await this.client
      .from('messages')
      .select('*')
      .eq('conversation_id', conversationId)
      .order('timestamp', { ascending: true });

    if (error) {
      console.error('Error fetching Supabase messages:', error);
      return [];
    }
    return data || [];
  }

  public async sendMessage(message: {
    conversationId: string;
    senderId: string;
    type: string;
    content: string;
    fileName?: string;
    fileSize?: string;
  }) {
    if (!this.client) throw new Error('Supabase client not initialized');

    const { data, error } = await this.client
      .from('messages')
      .insert({
        conversation_id: message.conversationId,
        sender_id: message.senderId,
        type: message.type,
        content: message.content,
        file_name: message.fileName,
        file_size: message.fileSize,
        status: 'sent'
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  }
}

export const supabaseService = new SupabaseService();
