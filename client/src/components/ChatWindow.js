import React, { useEffect, useRef, useState } from 'react';
import MessageBubble from './MessageBubble';

function ChatWindow({ user, chat, messages, typingStatus, onSend, onUpload, onEdit, onDelete, emitTyping, searchQuery, onSearchChange }) {
  const [draft, setDraft] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [replyTo, setReplyTo] = useState(null);
  const messagesEnd = useRef(null);

  useEffect(() => {
    messagesEnd.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typingStatus]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!draft.trim() && !selectedFile) return;
    let mediaUrl = null;
    let type = 'text';

    if (selectedFile) {
      mediaUrl = await onUpload(selectedFile);
      type = selectedFile.type.startsWith('image') ? 'image' : selectedFile.type.startsWith('video') ? 'video' : 'file';
      setSelectedFile(null);
    }

    onSend({ content: draft, mediaUrl, type, replyTo: replyTo?._id });
    setDraft('');
    setReplyTo(null);
  };

  const filteredMessages = messages.filter((message) => {
    if (!searchQuery) return true;
    const text = `${message.content || ''} ${message.sender?.name || ''} ${message.type || ''}`.toLowerCase();
    return text.includes(searchQuery.toLowerCase());
  });

  return (
    <div className="chat-window">
      <header className="chat-header">
        {chat ? (
          <>
            <div>
              <h2>{chat.isGroup ? chat.title || 'Group' : chat.participants?.[0]?.name || 'Chat'}</h2>
              <p>{chat.isGroup ? `${chat.participants?.length || 0} participants` : chat.participants?.[0]?.status}</p>
            </div>
            <div className="chat-search">
              <input value={searchQuery} onChange={(e) => onSearchChange(e.target.value)} placeholder="Search messages" />
            </div>
          </>
        ) : (
          <div className="empty-state">Select a chat or contact to start messaging.</div>
        )}
      </header>

      {chat && (
        <div className="chat-thread">
          {filteredMessages.map((message) => (
            <MessageBubble
              key={message._id || message.id}
              message={message}
              currentUserId={user?._id || user?.id}
              onReply={() => setReplyTo(message)}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
          {filteredMessages.length === 0 && <div className="message-empty">No messages match the search.</div>}
          {typingStatus && typingStatus.isTyping && <div className="typing-indicator">Someone is typing...</div>}
          <div ref={messagesEnd} />
        </div>
      )}

      {replyTo && (
        <div className="reply-preview">
          Replying to <strong>{replyTo.sender.name}</strong>: {replyTo.content || replyTo.type}
          <button onClick={() => setReplyTo(null)}>Cancel</button>
        </div>
      )}

      {chat && (
        <form className="chat-input-form" onSubmit={handleSubmit}>
          <label className="file-upload-button">
            +
            <input
              type="file"
              hidden
              onChange={(event) => {
                setSelectedFile(event.target.files[0] || null);
              }}
            />
          </label>
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyPress={() => emitTyping(true)}
            placeholder="Type a message..."
          />
          <button type="submit">Send</button>
        </form>
      )}
    </div>
  );
}

export default ChatWindow;
