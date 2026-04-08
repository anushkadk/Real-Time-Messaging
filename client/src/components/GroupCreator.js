import React, { useState } from 'react';

function GroupCreator({ contacts, onCreate, onClose }) {
  const [title, setTitle] = useState('');
  const [selectedContacts, setSelectedContacts] = useState([]);

  const toggleContact = (id) => {
    setSelectedContacts((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!selectedContacts.length) return;
    await onCreate({ title: title.trim(), participantIds: selectedContacts });
  };

  const canSubmit = title.trim().length > 0 && selectedContacts.length > 0;

  return (
    <div className="modal-backdrop">
      <div className="modal-card">
        <div className="modal-header">
          <h3>Create Group Chat</h3>
          <button className="text-button" onClick={onClose}>Close</button>
        </div>
        <form className="group-form" onSubmit={handleSubmit}>
          <label>Group name</label>
          <input value={title} onChange={(e) => setTitle(e.target.value)} required placeholder="Group name" />
          <label>Select contacts</label>
          <div className="contacts-grid">
            {contacts.map((contact) => {
              const contactId = contact._id || contact.id;
              return (
                <button
                  type="button"
                  key={contactId}
                  className={`contact-select ${selectedContacts.includes(contactId) ? 'selected' : ''}`}
                  onClick={() => toggleContact(contactId)}
                >
                  <img src={contact.avatar || 'https://i.pravatar.cc/150?img=67'} alt={contact.name} />
                  <span>{contact.name}</span>
                </button>
              );
            })}
          </div>
          {!selectedContacts.length && (
            <p className="field-note">Select at least one contact to create a group chat.</p>
          )}
          <button type="submit" className="primary-button" disabled={!canSubmit}>Create Group</button>
        </form>
      </div>
    </div>
  );
}

export default GroupCreator;
