import React, { useState } from 'react';
import { X, Search, UserPlus, MessageSquare, Phone } from 'lucide-react';
import { Contact } from '../types';

interface ContactsModalProps {
  contacts: Contact[];
  onClose: () => void;
  onStartChatWithContact: (contact: Contact) => void;
  onAddContact: (name: string, phone: string, username: string) => void;
}

export const ContactsModal: React.FC<ContactsModalProps> = ({
  contacts,
  onClose,
  onStartChatWithContact,
  onAddContact
}) => {
  const [search, setSearch] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [username, setUsername] = useState('');

  const filtered = contacts.filter(c => c.name.toLowerCase().includes(search.toLowerCase()) || c.username.toLowerCase().includes(search.toLowerCase()));

  const handleAddNew = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone) return;
    onAddContact(name, phone, username || name.toLowerCase().replace(/\s+/g, ''));
    setName('');
    setPhone('');
    setUsername('');
    setShowAddForm(false);
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-[#18252D] border border-white/10 rounded-3xl overflow-hidden flex flex-col text-white shadow-2xl relative">
        <div className="h-20 bg-[#202C33] px-6 flex items-center justify-between border-b border-[#222D34]">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-[#25D366]/20 text-[#25D366] flex items-center justify-center">
              <UserPlus className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold">Contacts & Peers</h2>
              <p className="text-xs text-zinc-400">Start an online or offline chat</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-zinc-400 hover:text-white rounded-full hover:bg-white/5">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 bg-[#111B21] border-b border-[#222D34] flex items-center justify-between space-x-2">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-3 w-4 h-4 text-zinc-400" />
            <input 
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search contacts..."
              className="w-full bg-[#202C33] text-zinc-100 placeholder-zinc-500 text-sm rounded-xl pl-10 pr-4 py-2.5 focus:outline-none focus:ring-1 focus:ring-[#25D366]"
            />
          </div>
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="px-4 py-2.5 bg-[#25D366] text-[#111B21] font-bold text-xs rounded-xl hover:bg-[#20ba5a] transition-all flex items-center space-x-1"
          >
            <UserPlus className="w-4 h-4" />
            <span>Add</span>
          </button>
        </div>

        {showAddForm && (
          <form onSubmit={handleAddNew} className="p-4 bg-[#202C33] border-b border-[#222D34] space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#25D366]">Add New Contact</h4>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contact Name"
              className="w-full bg-[#101B22] border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
            />
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Phone Number"
              className="w-full bg-[#101B22] border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
            />
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Username"
              className="w-full bg-[#101B22] border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
            />
            <button
              type="submit"
              className="w-full py-2 bg-[#25D366] text-[#101B22] font-bold text-xs rounded-xl hover:bg-[#20ba5a]"
            >
              Save Contact
            </button>
          </form>
        )}

        <div className="flex-1 overflow-y-auto divide-y divide-[#222D34]/40 max-h-96">
          {filtered.map(contact => (
            <div
              key={contact.id}
              onClick={() => onStartChatWithContact(contact)}
              className="flex items-center justify-between px-6 py-3.5 hover:bg-[#202C33] cursor-pointer transition-colors"
            >
              <div className="flex items-center space-x-3">
                <div className="relative">
                  <img src={contact.avatar} alt={contact.name} className="w-11 h-11 rounded-full object-cover" />
                  {contact.isOnline && <span className="absolute bottom-0 right-0 w-3 h-3 bg-[#25D366] border-2 border-[#18252D] rounded-full" />}
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-zinc-100">{contact.name}</h4>
                  <p className="text-xs text-zinc-400">{contact.about || contact.phone}</p>
                </div>
              </div>
              <button className="p-2.5 bg-[#25D366]/20 text-[#25D366] rounded-xl hover:bg-[#25D366] hover:text-[#101B22] transition-colors">
                <MessageSquare className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
