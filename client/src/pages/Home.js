import React, { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../auth/AuthContext';
import { fetchMe, getChats, getMessages, getContacts, uploadMedia, createDirectChat, createGroupChat, searchUsers, addContact, sendMessage } from '../api';
import useSocket from '../hooks/useSocket';
import ChatSidebar from '../components/ChatSidebar';
import ChatWindow from '../components/ChatWindow';
import GroupCreator from '../components/GroupCreator';
import AddContactModal from '../components/AddContactModal';
import ThemeToggle from '../components/ThemeToggle';
import '../App.css';

function Home({ onLogout }) {
  const { token } = useAuth();

  const randomPhone = (seed = '') => {
    let hash = 0;
    for (let i = 0; i < seed.length; i += 1) {
      hash = (hash * 31 + seed.charCodeAt(i)) % 1000000000;
    }
    const digits = String(1000000000 + hash).slice(-10);
    return `+1 ${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}`;
  };

  const normalizeUser = (user) => ({
    ...user,
    _id: user._id || user.id,
  });

  const normalizeMessage = (message) => ({
    ...message,
    _id: message._id || message.id,
    sender: message.sender ? normalizeUser(message.sender) : null,
    replyTo: message.replyTo ? {
      ...message.replyTo,
      _id: message.replyTo._id || message.replyTo.id,
      sender: message.replyTo.sender ? normalizeUser(message.replyTo.sender) : null,
    } : null,
  });

  const normalizeChat = (chat) => ({
    ...chat,
    _id: chat._id || chat.id,
    participants: chat.participants?.map(normalizeUser) || [],
    latestMessage: chat.latestMessage ? normalizeMessage(chat.latestMessage) : null,
  });

  const fallbackContacts = [
    { _id: 'contact-1', name: 'Amelia Harper', status: 'Online', email: 'amelia@example.com', avatar: 'https://i.pravatar.cc/150?img=10', phone: randomPhone('Amelia Harper') },
    { _id: 'contact-2', name: 'Leo Martinez', status: 'Away', email: 'leo@example.com', avatar: 'https://i.pravatar.cc/150?img=25', phone: randomPhone('Leo Martinez') },
    { _id: 'contact-3', name: 'Nina Wallace', status: 'Available', email: 'nina@example.com', avatar: 'https://i.pravatar.cc/150?img=31', phone: randomPhone('Nina Wallace') },
    { _id: 'contact-4', name: 'Owen Brooks', status: 'Offline', email: 'owen@example.com', avatar: 'https://i.pravatar.cc/150?img=45', phone: randomPhone('Owen Brooks') },
    { _id: 'contact-5', name: 'Maya Singh', status: 'Online', email: 'maya@example.com', avatar: 'https://i.pravatar.cc/150?img=20', phone: randomPhone('Maya Singh') },
  ];

  const fallbackChats = [
    {
      _id: 'chat-1',
      isGroup: true,
      title: 'Creative Circle',
      avatar: 'https://i.pravatar.cc/150?img=65',
      participants: [fallbackContacts[0], fallbackContacts[1], fallbackContacts[2], fallbackContacts[3]],
      latestMessage: { content: 'Let’s sync on the new launch.' },
      unreadCount: 4,
    },
    {
      _id: 'chat-2',
      isGroup: false,
      participants: [fallbackContacts[4], { _id: 'me', name: 'You', avatar: 'https://i.pravatar.cc/150?img=50' }],
      latestMessage: { content: 'Got the files. Will review tonight.' },
      unreadCount: 1,
    },
    {
      _id: 'chat-3',
      isGroup: true,
      title: 'Design Sprint',
      avatar: 'https://i.pravatar.cc/150?img=66',
      participants: [fallbackContacts[1], fallbackContacts[2], fallbackContacts[4]],
      latestMessage: { content: 'Welcome to the group, everyone!' },
      unreadCount: 2,
    },
  ];

  const [user, setUser] = useState(null);
  const [chats, setChats] = useState(() => {
    const cache = localStorage.getItem('rtm_chats');
    return cache ? JSON.parse(cache) : fallbackChats;
  });
  const [activeChat, setActiveChat] = useState(() => {
    const cache = localStorage.getItem('rtm_active_chat');
    return cache ? JSON.parse(cache) : null;
  });
  const [messages, setMessages] = useState([]);
  const [contacts, setContacts] = useState(() => {
    const cache = localStorage.getItem('rtm_contacts');
    return cache ? JSON.parse(cache) : fallbackContacts;
  });
  const [search, setSearch] = useState('');
  const [messageQuery, setMessageQuery] = useState('');
  const [typingStatus, setTypingStatus] = useState(null);
  const [theme, setTheme] = useState('light');
  const [groupModalOpen, setGroupModalOpen] = useState(false);
  const [addContactModalOpen, setAddContactModalOpen] = useState(false);
  const [contactQuery, setContactQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [contactLoading, setContactLoading] = useState(false);
  const [contactError, setContactError] = useState(null);
  const [addingContactId, setAddingContactId] = useState(null);
  const { socket, emit, events } = useSocket(token);

  const openAddContactModal = () => {
    setAddContactModalOpen(true);
    setContactQuery('');
    setSearchResults([]);
    setContactError(null);
  };

  const handleContactSearch = async (query) => {
    setContactQuery(query);
    if (!query.trim()) {
      setSearchResults([]);
      setContactError(null);
      return;
    }

    setContactLoading(true);
    setContactError(null);

    try {
      const response = await searchUsers(query);
      const results = response.data ?? response;
      setSearchResults((results || []).map(normalizeUser));
    } catch (err) {
      setContactError(err.response?.data?.message || 'Search failed');
    } finally {
      setContactLoading(false);
    }
  };

  const handleAddContact = async (contactId) => {
    setAddingContactId(contactId);
    setContactError(null);
    try {
      await addContact(contactId);
      const contactsRes = await getContacts();
      setContacts(contactsRes.data.map(normalizeUser));
      setAddContactModalOpen(false);
      setContactQuery('');
      setSearchResults([]);
    } catch (err) {
      setContactError(err.response?.data?.message || 'Unable to add contact');
    } finally {
      setAddingContactId(null);
    }
  };

  useEffect(() => {
    document.body.className = theme === 'dark' ? 'dark' : '';
  }, [theme]);

  useEffect(() => {
    async function load() {
      try {
        const [meRes, chatsRes, contactsRes] = await Promise.all([fetchMe(), getChats(), getContacts()]);
        setUser(normalizeUser(meRes.data));
        setChats(chatsRes.data.map(normalizeChat));
        setContacts(contactsRes.data.map(normalizeUser));
      } catch (err) {
        console.error('Error loading data:', err);
      }
    }
    load();
  }, []);

  useEffect(() => {
    localStorage.setItem('rtm_chats', JSON.stringify(chats));
  }, [chats]);

  useEffect(() => {
    if (!activeChat) {
      localStorage.removeItem('rtm_active_chat');
      return;
    }
    localStorage.setItem('rtm_active_chat', JSON.stringify(activeChat));
  }, [activeChat]);

  useEffect(() => {
    if (!activeChat?._id) return;
    localStorage.setItem(`rtm_messages_${activeChat._id}`, JSON.stringify(messages));
  }, [messages, activeChat]);

  useEffect(() => {
    const event = events[events.length - 1];
    if (!event || !activeChat) return;

    const payload = ['message', 'edit', 'delete'].includes(event.type)
      ? normalizeMessage(event.payload)
      : event.payload;

    if (event.type === 'message' && payload.chat === activeChat._id) {
      setMessages((prev) => {
        if (payload.clientTempId) {
          const hasOptimistic = prev.some((msg) => msg.clientTempId === payload.clientTempId);
          if (hasOptimistic) {
            return prev.map((msg) => (msg.clientTempId === payload.clientTempId ? payload : msg));
          }
        }
        return [...prev, payload];
      });
    }
    if (event.type === 'edit' && payload.chat === activeChat._id) {
      setMessages((prev) => prev.map((msg) => (msg._id === payload._id ? payload : msg)));
    }
    if (event.type === 'delete' && payload.chat === activeChat._id) {
      setMessages((prev) => prev.map((msg) => (msg._id === payload._id ? payload : msg)));
    }
    if (event.type === 'typing' && event.payload.chatId === activeChat._id) {
      setTypingStatus(event.payload);
      setTimeout(() => setTypingStatus(null), 1500);
    }
    if (event.type === 'read' && event.payload.chatId === activeChat._id) {
      setMessages((prev) => prev.map((msg) => ({
        ...msg,
        seenBy: msg.seenBy?.includes(event.payload.userId) ? msg.seenBy : [...(msg.seenBy || []), event.payload.userId],
      })));
    }
  }, [events, activeChat]);

  useEffect(() => {
    if (!activeChat) return;

    const cached = localStorage.getItem(`rtm_messages_${activeChat._id}`);
    if (cached) {
      setMessages(JSON.parse(cached));
    }

    emit('join-chat', activeChat._id);
    emit('mark-read', { chatId: activeChat._id });
    getMessages(activeChat._id)
      .then((data) => setMessages(data.data.map(normalizeMessage)))
      .catch(console.error);
    return () => emit('leave-chat', activeChat._id);
  }, [activeChat, emit]);

  const selectChat = async (chat) => {
    if (!chat._id && chat.participants?.length === 1) {
      const contactId = chat.participants[0]._id || chat.participants[0].id;
      const response = await createDirectChat(contactId);
      const normalized = normalizeChat(response.data);
      setActiveChat(normalized);
      setChats((prev) => {
        const exists = prev.some((item) => item._id === normalized._id);
        return exists ? prev : [normalized, ...prev];
      });
    } else {
      setActiveChat(chat);
    }
    setTypingStatus(null);
  };

  const createGroup = async (groupData) => {
    try {
      const response = await createGroupChat(groupData);
      const normalized = normalizeChat(response.data);
      setChats((prev) => [normalized, ...prev]);
      setActiveChat(normalized);
      setGroupModalOpen(false);
      // Refresh contacts list after group creation
      const contactsRes = await getContacts();
      setContacts(contactsRes.data.map(normalizeUser));
    } catch (err) {
      console.error('Unable to create group chat:', err);
      alert(err.response?.data?.message || 'Failed to create group');
    }
  };

  const handleSend = async (payload) => {
    if (!activeChat) return;

    const tempId = `temp-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    const messagePayload = { ...payload, chatId: activeChat._id, clientTempId: tempId };
    const optimisticMessage = normalizeMessage({
      id: tempId,
      _id: tempId,
      chat: activeChat._id,
      sender: user,
      content: payload.content || '',
      mediaUrl: payload.mediaUrl || '',
      type: payload.type || 'text',
      replyTo: payload.replyTo || null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      seenBy: [user._id || user.id],
      clientTempId: tempId,
    });

    setMessages((prev) => [...prev, optimisticMessage]);

    if (socket && socket.connected) {
      emit('send-message', { ...messagePayload, clientTempId: tempId });
      return;
    }

    try {
      const response = await sendMessage(messagePayload);
      const normalized = normalizeMessage({
        ...response.data,
        sender: user,
        chat: activeChat._id,
      });
      setMessages((prev) => prev.map((msg) => (msg.clientTempId === tempId ? normalized : msg)));
    } catch (err) {
      console.error('Unable to send message:', err);
      alert(err.response?.data?.message || 'Failed to send message');
    }
  };

  const handleEdit = async (messageId, content) => {
    emit('edit-message', { messageId, content });
  };

  const handleDelete = async (messageId) => {
    emit('delete-message', { messageId });
  };

  const handleUpload = async (file) => {
    if (!file) return null;
    const result = await uploadMedia(file);
    return result.data.url;
  };

  const filteredContacts = useMemo(
    () => contacts.filter((contact) => contact.name.toLowerCase().includes(search.toLowerCase()) || contact.email.toLowerCase().includes(search.toLowerCase())),
    [contacts, search]
  );

  return (
    <div className="chat-app">
      <aside className="sidebar-panel">
        <div className="sidebar-header">
          <div>
            <img src={user?.avatar || 'https://i.pravatar.cc/150?img=65'} alt="avatar" className="avatar" />
            <div>
              <strong>{user?.name}</strong>
              <span>{user?.status}</span>
            </div>
          </div>
          <div className="sidebar-actions">
            <button className="text-button" onClick={openAddContactModal}>Add Contact</button>
            <button className="text-button" onClick={() => setGroupModalOpen(true)}>New Group</button>
            <button className="text-button" onClick={onLogout}>Logout</button>
          </div>
        </div>
        <div className="sidebar-search">
          <input placeholder="Search contacts" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <ChatSidebar chats={chats} contacts={filteredContacts} onSelect={selectChat} activeChat={activeChat} />
        <ThemeToggle theme={theme} onToggle={() => setTheme(theme === 'dark' ? 'light' : 'dark')} />
      </aside>
      {groupModalOpen && (
        <GroupCreator contacts={contacts} onCreate={createGroup} onClose={() => setGroupModalOpen(false)} />
      )}
      {addContactModalOpen && (
        <AddContactModal
          onClose={() => setAddContactModalOpen(false)}
          query={contactQuery}
          onQueryChange={handleContactSearch}
          results={searchResults}
          onAddContact={handleAddContact}
          addingId={addingContactId}
          loading={contactLoading}
          error={contactError}
          contacts={contacts}
        />
      )}
      <main className="chat-main">
        <ChatWindow
          user={user}
          chat={activeChat}
          messages={messages}
          typingStatus={typingStatus}
          onSend={handleSend}
          onUpload={handleUpload}
          onEdit={handleEdit}
          onDelete={handleDelete}
          emitTyping={(isTyping) => emit('typing', { chatId: activeChat?._id, isTyping })}
          searchQuery={messageQuery}
          onSearchChange={setMessageQuery}
        />
      </main>
    </div>
  );
}

export default Home;
