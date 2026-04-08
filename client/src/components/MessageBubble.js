import React from 'react';
import { formatTime } from '../utils/format';

function MessageBubble({ message, currentUserId, onReply, onEdit, onDelete }) {
  const senderId = message.sender?._id || message.sender?.id;
  const mine = senderId === currentUserId;
  const className = `message-bubble ${mine ? 'outgoing' : 'incoming'}`;
  const seen = mine && message.seenBy?.length > 1;

  const handleEdit = () => {
    const content = window.prompt('Edit message', message.content || '');
    if (content !== null && content.trim() !== '') {
      onEdit(message._id, content);
    }
  };

  const handleDelete = () => {
    if (window.confirm('Delete this message?')) {
      onDelete(message._id);
    }
  };

  return (
    <div className={className}>
      <div className="message-meta">
        <strong>{message.sender?.name}</strong>
        <span>{formatTime(message.createdAt)}</span>
      </div>
      {message.replyTo && (
        <div className="message-reply">
          <small>Reply to {message.replyTo.sender?.name}: {message.replyTo.content || message.replyTo.type}</small>
        </div>
      )}
      {message.type === 'image' && <img src={message.mediaUrl} alt="attachment" className="message-media" />}
      {message.type === 'video' && (
        <video controls className="message-media">
          <source src={message.mediaUrl} type="video/mp4" />
        </video>
      )}
      {message.type === 'file' && (
        <a href={message.mediaUrl} target="_blank" rel="noreferrer" className="message-file">
          Download file
        </a>
      )}
      {message.type === 'text' && <p>{message.content}</p>}
      <div className="message-actions">
        <button className="reply-button" onClick={onReply}>Reply</button>
        {mine && <button className="action-button" onClick={handleEdit}>Edit</button>}
        {mine && <button className="action-button delete" onClick={handleDelete}>Delete</button>}
      </div>
      {mine && <div className="message-status">{seen ? 'Seen' : 'Sent'}</div>}
    </div>
  );
}

export default MessageBubble;
