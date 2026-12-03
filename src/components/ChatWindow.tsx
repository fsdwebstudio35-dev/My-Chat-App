import React, { useState, useRef, useEffect } from 'react';
import { 
  Phone, Video, Search, MoreVertical, Paperclip, Smile, Mic, Send, 
  Check, CheckCheck, Image as ImageIcon, FileText, X, Reply, Trash2, Edit2, CornerDownRight, Square, Play, Pause
} from 'lucide-react';
import { Conversation, Message, Contact, UserProfile } from '../types';

interface ChatWindowProps {
  conversation: Conversation;
  userProfile: UserProfile | null;
  contacts: Contact[];
  messages: Message[];
  onSendMessage: (content: string, type?: 'text' | 'image' | 'audio' | 'document', replyToId?: string) => void;
  onStartCall: (type: 'audio' | 'video') => void;
  onDeleteMessage: (messageId: string) => void;
  onReactMessage: (messageId: string, emoji: string) => void;
}

export const ChatWindow: React.FC<ChatWindowProps> = ({
  conversation,
  userProfile,
  contacts,
  messages,
  onSendMessage,
  onStartCall,
  onDeleteMessage,
  onReactMessage
}) => {
  const [inputText, setInputText] = useState('');
  const [replyingTo, setReplyingTo] = useState<Message | null>(null);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showAttachmentMenu, setShowAttachmentMenu] = useState(false);
  const [isRecordingAudio, setIsRecordingAudio] = useState(false);
  const [recordingTimer, setRecordingTimer] = useState(0);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const otherParticipantId = conversation.participants.find(p => p !== userProfile?.id);
  const contact = contacts.find(c => c.userId === otherParticipantId);
  const chatName = conversation.name || contact?.name || 'Chat';
  const chatAvatar = conversation.avatar || contact?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150';

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputText.trim()) return;

    onSendMessage(inputText.trim(), 'text', replyingTo?.id);
    setInputText('');
    setReplyingTo(null);
  };

  const handleSimulateAttachment = (type: 'image' | 'document') => {
    setShowAttachmentMenu(false);
    if (type === 'image') {
      onSendMessage('https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600', 'image');
    } else {
      onSendMessage('Project_Architecture_Specification.pdf', 'document');
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-[#0b141a] relative">
      {/* Background pattern */}
      <div className="absolute inset-0 opacity-5 pointer-events-none bg-[radial-gradient(#25D366_1px,transparent_1px)] [background-size:16px_16px]" />

      {/* Header */}
      <div className="h-16 bg-[#202C33] px-4 flex items-center justify-between border-b border-[#222D34] z-10">
        <div className="flex items-center space-x-3 cursor-pointer">
          <img src={chatAvatar} alt={chatName} className="w-10 h-10 rounded-full object-cover" />
          <div>
            <h3 className="text-sm font-semibold text-zinc-100">{chatName}</h3>
            <span className="text-[11px] text-zinc-400">
              {contact?.isOnline ? 'Online' : contact?.lastSeen ? `Last seen ${new Date(contact.lastSeen).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}` : 'Offline (IndexedDB Synced)'}
            </span>
          </div>
        </div>

        <div className="flex items-center space-x-3 text-zinc-300">
          <button 
            onClick={() => onStartCall('audio')}
            title="Voice Call"
            className="p-2 hover:bg-[#374248] rounded-full transition-colors text-[#25D366]"
          >
            <Phone className="w-5 h-5" />
          </button>
          <button 
            onClick={() => onStartCall('video')}
            title="Video Call"
            className="p-2 hover:bg-[#374248] rounded-full transition-colors text-[#25D366]"
          >
            <Video className="w-5 h-5" />
          </button>
          <button className="p-2 hover:bg-[#374248] rounded-full transition-colors">
            <Search className="w-5 h-5" />
          </button>
          <button className="p-2 hover:bg-[#374248] rounded-full transition-colors">
            <MoreVertical className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Messages list */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-3 z-10">
        <div className="flex justify-center mb-4">
          <span className="bg-[#182229] text-zinc-400 text-[11px] px-3 py-1 rounded-lg border border-white/5 shadow-sm">
            🔒 Messages are stored locally in IndexedDB & synced securely
          </span>
        </div>

        {messages.map((msg) => {
          const isMe = msg.senderId === userProfile?.id;
          return (
            <div 
              key={msg.id}
              className={`flex flex-col ${isMe ? 'items-end' : 'items-start'} group`}
            >
              <div className={`max-w-[80%] sm:max-w-md rounded-2xl px-4 py-2.5 relative shadow-md ${
                isMe ? 'bg-[#005c4b] text-[#e9edef] rounded-tr-none' : 'bg-[#202C33] text-zinc-100 rounded-tl-none'
              }`}>
                {msg.replyTo && (
                  <div className="mb-2 p-2 bg-black/20 rounded-lg border-l-2 border-[#25D366] text-xs">
                    <span className="font-semibold text-[#25D366]">{msg.replyTo.senderName}</span>
                    <p className="truncate text-zinc-300">{msg.replyTo.content}</p>
                  </div>
                )}

                {msg.type === 'text' && (
                  <p className="text-sm whitespace-pre-wrap break-words">{msg.content}</p>
                )}

                {msg.type === 'image' && (
                  <div className="rounded-xl overflow-hidden mb-1">
                    <img src={msg.content} alt="Attachment" className="max-h-64 object-cover w-full rounded-lg" />
                  </div>
                )}

                {msg.type === 'document' && (
                  <div className="flex items-center space-x-3 bg-black/20 p-3 rounded-xl">
                    <FileText className="w-8 h-8 text-[#25D366] flex-shrink-0" />
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate">{msg.content}</p>
                      <span className="text-[10px] text-zinc-400">PDF Document • 2.4 MB</span>
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-end space-x-1.5 mt-1 text-[10px] text-zinc-400">
                  <span>{new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  {isMe && (
                    <span title={msg.status}>
                      {msg.status === 'read' ? (
                        <CheckCheck className="w-3.5 h-3.5 text-[#53bdeb]" />
                      ) : msg.status === 'delivered' ? (
                        <CheckCheck className="w-3.5 h-3.5 text-zinc-400" />
                      ) : (
                        <Check className="w-3.5 h-3.5 text-zinc-400" />
                      )}
                    </span>
                  )}
                </div>

                {/* Message action buttons on hover */}
                <div className="absolute right-2 top-2 hidden group-hover:flex items-center space-x-1 bg-[#111B21]/90 backdrop-blur rounded-lg px-2 py-1 shadow">
                  <button onClick={() => setReplyingTo(msg)} title="Reply" className="text-zinc-400 hover:text-white">
                    <Reply className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => onReactMessage(msg.id, '❤️')} title="Love" className="text-zinc-400 hover:text-red-400">
                    ❤️
                  </button>
                  <button onClick={() => onReactMessage(msg.id, '👍')} title="Thumbs up" className="text-zinc-400 hover:text-[#25D366]">
                    👍
                  </button>
                  {isMe && (
                    <button onClick={() => onDeleteMessage(msg.id)} title="Delete" className="text-zinc-400 hover:text-red-400">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Reactions display */}
              {msg.reactions && Object.keys(msg.reactions).length > 0 && (
                <div className="flex items-center space-x-1 mt-1">
                  {Object.entries(msg.reactions).map(([emoji, users]) => (
                    <span key={emoji} className="bg-[#202C33] border border-white/10 text-xs px-2 py-0.5 rounded-full flex items-center space-x-1 text-zinc-300">
                      <span>{emoji}</span>
                      <span className="text-[10px]">{users.length}</span>
                    </span>
                  ))}
                </div>
              )}
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Replying banner */}
      {replyingTo && (
        <div className="bg-[#202C33] px-4 py-2 border-t border-[#222D34] flex items-center justify-between z-10">
          <div className="flex items-center space-x-2 text-xs">
            <CornerDownRight className="w-4 h-4 text-[#25D366]" />
            <div>
              <span className="font-semibold text-[#25D366]">Replying to {replyingTo.senderName || 'User'}</span>
              <p className="text-zinc-300 truncate">{replyingTo.content}</p>
            </div>
          </div>
          <button onClick={() => setReplyingTo(null)} className="text-zinc-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Input Footer */}
      <div className="p-3 bg-[#202C33] border-t border-[#222D34] relative z-10">
        {showAttachmentMenu && (
          <div className="absolute bottom-20 left-4 bg-[#233138] border border-[#374248] rounded-2xl p-3 shadow-2xl flex flex-col space-y-2 z-50">
            <button 
              onClick={() => handleSimulateAttachment('image')}
              className="flex items-center space-x-3 text-sm text-zinc-200 hover:bg-[#374248] px-3 py-2 rounded-xl transition-colors"
            >
              <ImageIcon className="w-4 h-4 text-[#25D366]" />
              <span>Photos & Videos</span>
            </button>
            <button 
              onClick={() => handleSimulateAttachment('document')}
              className="flex items-center space-x-3 text-sm text-zinc-200 hover:bg-[#374248] px-3 py-2 rounded-xl transition-colors"
            >
              <FileText className="w-4 h-4 text-[#53bdeb]" />
              <span>Document File</span>
            </button>
          </div>
        )}

        <form onSubmit={handleSend} className="flex items-center space-x-2">
          <div className="relative flex items-center space-x-1 text-zinc-400">
            <button
              type="button"
              onClick={() => setShowEmojiPicker(!showEmojiPicker)}
              className="p-2 hover:bg-[#374248] rounded-full transition-colors"
            >
              <Smile className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => setShowAttachmentMenu(!showAttachmentMenu)}
              className="p-2 hover:bg-[#374248] rounded-full transition-colors"
            >
              <Paperclip className="w-5 h-5" />
            </button>
          </div>

          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Type a message"
            className="flex-1 bg-[#2a3942] text-zinc-100 placeholder-zinc-500 text-sm rounded-xl px-4 py-3 focus:outline-none focus:ring-1 focus:ring-[#25D366]"
          />

          {inputText.trim() ? (
            <button
              type="submit"
              className="p-3 bg-[#25D366] text-[#111B21] rounded-xl hover:bg-[#20ba5a] transition-colors shadow-md"
            >
              <Send className="w-5 h-5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onSendMessage('🎤 Voice Message (0:04)', 'audio')}
              title="Record Voice Note"
              className="p-3 bg-[#2a3942] hover:bg-[#374248] text-zinc-300 hover:text-[#25D366] rounded-xl transition-colors"
            >
              <Mic className="w-5 h-5" />
            </button>
          )}
        </form>
      </div>
    </div>
  );
};
