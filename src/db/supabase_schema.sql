-- MyChat Offline Supabase Schema & RLS Policies (Idempotent)
-- Execute this in your Supabase SQL Editor to set up cloud synchronization

create table if not exists public.profiles (
  id uuid references auth.users primary key,
  name text not null,
  username text unique not null,
  phone text,
  avatar text,
  about text,
  status text default 'online',
  last_seen timestamp with time zone default timezone('utc'::text, now()),
  is_online boolean default true,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('direct', 'group', 'local_wifi')),
  name text,
  avatar text,
  admin_ids text[],
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table if not exists public.conversation_members (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid references public.conversations(id) on delete cascade,
  user_id uuid references auth.users(id) on delete cascade,
  joined_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(conversation_id, user_id)
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid references public.conversations(id) on delete cascade,
  sender_id uuid references auth.users(id) on delete cascade,
  type text not null check (type in ('text', 'image', 'video', 'audio', 'document')),
  content text not null,
  file_name text,
  file_size text,
  timestamp timestamp with time zone default timezone('utc'::text, now()) not null,
  status text default 'sent',
  reactions jsonb default '{}'::jsonb,
  is_edited boolean default false,
  is_deleted boolean default false
);

create table if not exists public.call_history (
  id uuid primary key default gen_random_uuid(),
  caller_id uuid references auth.users(id),
  recipient_id uuid references auth.users(id),
  type text check (type in ('audio', 'video')),
  direction text check (direction in ('incoming', 'outgoing', 'missed')),
  start_time timestamp with time zone default timezone('utc'::text, now()),
  duration_seconds integer,
  status text
);

-- Enable Row Level Security (RLS)
alter table public.profiles enable row level security;
alter table public.conversations enable row level security;
alter table public.conversation_members enable row level security;
alter table public.messages enable row level security;
alter table public.call_history enable row level security;

-- Drop existing policies if any to ensure idempotency
drop policy if exists "Public profiles are viewable by everyone." on public.profiles;
drop policy if exists "Users can update own profile." on public.profiles;
drop policy if exists "Users can view conversations they belong to." on public.conversations;
drop policy if exists "Users can view members of their conversations." on public.conversation_members;
drop policy if exists "Users can view messages in their conversations." on public.messages;
drop policy if exists "Users can insert messages in their conversations." on public.messages;

-- Create Policies
create policy "Public profiles are viewable by everyone." on public.profiles for select using (true);
create policy "Users can update own profile." on public.profiles for update using (auth.uid() = id);

create policy "Users can view conversations they belong to." on public.conversations for select
using (exists (select 1 from public.conversation_members where conversation_id = id and user_id = auth.uid()));

create policy "Users can view members of their conversations." on public.conversation_members for select
using (exists (select 1 from public.conversation_members cm where cm.conversation_id = conversation_id and cm.user_id = auth.uid()));

create policy "Users can view messages in their conversations." on public.messages for select
using (exists (select 1 from public.conversation_members where conversation_id = messages.conversation_id and user_id = auth.uid()));

create policy "Users can insert messages in their conversations." on public.messages for insert
with check (auth.uid() = sender_id and exists (select 1 from public.conversation_members where conversation_id = messages.conversation_id and user_id = auth.uid()));
