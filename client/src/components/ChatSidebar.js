import React from 'react';

function ChatSidebar({ chats, contacts, onSelect, activeChat }) {
  const generatePhone = (seed = '') => {
    let hash = 0;
    for (let i = 0; i < seed.length; i += 1) {
      hash = (hash * 31 + seed.charCodeAt(i)) % 1000000000;
    }
    const digits = String(1000000000 + hash).slice(-10);
    return `+1 ${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}`;
  };

  return (
    <div className="chat-sidebar">
      <section>
        <h3>Chats</h3>
        {chats.map((chat) => {
          const title = chat.isGroup ? chat.title || 'Group Chat' : chat.participants?.find((user) => user._id !== undefined)?.name || 'Chat';
          const subtitle = chat.isGroup
            ? `${chat.participants?.length || 5} members`
            : chat.participants?.find((user) => user._id !== undefined)?.status || 'Direct chat';

          return (
            <button key={chat._id} className={`chat-item ${activeChat?._id === chat._id ? 'active' : ''}`} onClick={() => onSelect(chat)}>
              <div className="avatar-group">
                <img src={chat.avatar || chat.participants[0]?.avatar || 'https://i.pravatar.cc/150?img=64'} alt="chat avatar" />
              </div>
              <div className="chat-item-body">
                <strong>{title}</strong>
                <span>{chat.latestMessage?.content || subtitle}</span>
              </div>
              {chat.unreadCount > 0 && <span className="chat-badge">{chat.unreadCount}</span>}
            </button>
          );
        })}
      </section>
      <section>
        <h3>Contacts</h3>
        {contacts.map((contact) => {
          const contactId = contact._id || contact.id;
          return (
            <button key={contactId} className="contact-item" onClick={() => onSelect({ _id: null, participants: [{ ...contact, _id: contactId }], isGroup: false })}>
              <img src={contact.avatar || 'https://i.pravatar.cc/150?img=66'} alt="avatar" className="avatar" />
              <div className="contact-item-body">
                <strong>{contact.name}</strong>
                <span>{contact.phone || generatePhone(contactId || contact.name)}</span>
              </div>
            </button>
          );
        })}
      </section>
    </div>
  );
}

export default ChatSidebar;
