import React from 'react';

function AddContactModal({ onClose, query, onQueryChange, results, onAddContact, addingId, loading, error, contacts }) {
  const existingIds = new Set(contacts.map((contact) => contact._id || contact.id));

  return (
    <div className="modal-backdrop">
      <div className="modal-card">
        <div className="modal-header">
          <h3>Add Contact</h3>
          <button className="text-button" onClick={onClose}>Close</button>
        </div>
        <div className="group-form">
          <label>Search by name, email, or phone</label>
          <input
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="Type a name, email, or phone number"
          />
          {error && <p className="error-text">{error}</p>}
          <div className="contacts-grid" style={{ maxHeight: '340px', overflowY: 'auto' }}>
            {loading ? (
              <div className="message-empty">Searching...</div>
            ) : results.length === 0 ? (
              <div className="message-empty">No matching users found.</div>
            ) : (
              results.map((result) => {
                const id = result._id || result.id;
                const alreadyAdded = existingIds.has(id);
                return (
                  <div key={id} className="contact-select" style={{ cursor: 'default', alignItems: 'flex-start' }}>
                    <div style={{ display: 'flex', gap: '12px', alignItems: 'center', width: '100%' }}>
                      <img src={result.avatar || `https://i.pravatar.cc/150?u=${id}`} alt={result.name} />
                      <div style={{ flex: 1, textAlign: 'left' }}>
                        <strong>{result.name}</strong>
                        <p style={{ margin: '4px 0 0', color: 'var(--muted)', fontSize: '12px' }}>{result.email}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      className="primary-button"
                      disabled={alreadyAdded || addingId === id}
                      onClick={() => !alreadyAdded && onAddContact(id)}
                      style={{ width: 'auto', padding: '8px 14px', fontSize: '0.85rem' }}
                    >
                      {alreadyAdded ? 'Added' : addingId === id ? 'Adding...' : 'Add'}
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default AddContactModal;
