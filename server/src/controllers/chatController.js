const { createChat, getChatsForUser } = require('../models/Chat');
const { findUserById, addContact: addContactModel } = require('../models/User');
const { findMessageById } = require('../models/Message');

async function createDirectChat(req, res) {
  try {
    const { userId } = req.body;
    if (!userId) {
      return res.status(400).json({ success: false, message: 'Target userId is required' });
    }

    const chats = await getChatsForUser(req.user.id);
    let chat = chats.find(c => !c.isGroup && c.participants.includes(userId) && c.participants.length === 2);

    if (!chat) {
      chat = await createChat({ participants: [req.user.id, userId] });
    }

    const participants = await Promise.all(chat.participants.map(id => findUserById(id)));
    const filteredParticipants = participants
      .filter(p => p !== null)
      .map(p => ({
        id: p.id,
        _id: p.id,
        name: p.name,
        avatar: p.avatar,
        online: p.online
      }));
    res.status(201).json({
      success: true,
      data: {
        id: chat.id,
        _id: chat.id,
        ...chat,
        participants: filteredParticipants
      }
    });
  } catch (err) {
    console.error('Error creating direct chat:', err);
    res.status(500).json({ success: false, message: 'Error creating chat' });
  }
}

async function createGroupChat(req, res) {
  try {
    const { title, participantIds, avatar } = req.body;
    if (!title) {
      return res.status(400).json({ success: false, message: 'Group title is required' });
    }
    if (!participantIds || !Array.isArray(participantIds) || participantIds.length === 0) {
      return res.status(400).json({ success: false, message: 'At least one participant is required' });
    }

    const participants = Array.from(new Set([req.user.id, ...participantIds]));
    const chat = await createChat({
      title,
      isGroup: true,
      participants,
      admins: [req.user.id],
      avatar: avatar || '',
    });

    const populatedParticipants = await Promise.all(chat.participants.map(id => findUserById(id)));
    const filteredParticipants = populatedParticipants
      .filter(p => p !== null)
      .map(p => ({
        id: p.id,
        _id: p.id,
        name: p.name,
        avatar: p.avatar,
        online: p.online
      }));
    res.status(201).json({
      success: true,
      data: {
        id: chat.id,
        _id: chat.id,
        ...chat,
        participants: filteredParticipants
      }
    });
  } catch (err) {
    console.error('Error creating group chat:', err);
    res.status(500).json({ success: false, message: 'Error creating group chat' });
  }
}

async function getChatMessages(req, res) {
  try {
    const { chatId } = req.params;
    const messages = await getMessagesByChat(chatId);
    const populatedMessages = await Promise.all(messages.map(async msg => {
      const sender = await findUserById(msg.sender);
      let replyTo = null;
      if (msg.replyTo) {
        const replyMsg = await findMessageById(msg.replyTo);
        if (replyMsg) {
          const replySender = await findUserById(replyMsg.sender);
          replyTo = {
            id: replyMsg.id,
            _id: replyMsg.id,
            ...replyMsg,
            sender: {
              id: replySender.id,
              _id: replySender.id,
              name: replySender.name,
              avatar: replySender.avatar
            }
          };
        }
      }
      return {
        id: msg.id,
        _id: msg.id,
        ...msg,
        sender: {
          id: sender.id,
          _id: sender.id,
          name: sender.name,
          avatar: sender.avatar
        },
        replyTo
      };
    }));
    res.json({ success: true, data: populatedMessages });
  } catch (err) {
    console.error('Error getting chat messages:', err);
    res.status(500).json({ success: false, message: 'Error fetching messages' });
  }
}

async function addContact(req, res) {
  try {
    const { contactId } = req.body;
    if (!contactId) {
      return res.status(400).json({ success: false, message: 'contactId is required' });
    }

    // Verify contact exists
    const contact = await findUserById(contactId);
    if (!contact) {
      return res.status(404).json({ success: false, message: 'Contact not found' });
    }

    // Add contact
    await addContactModel(req.user.id, contactId);
    
    // Fetch updated contacts list
    const user = await findUserById(req.user.id);
    const contacts = await Promise.all(
      (user.contacts || []).map(id => findUserById(id))
    );
    const filteredContacts = contacts
      .filter(c => c !== null)
      .map(c => ({
        id: c.id,
        _id: c.id,
        name: c.name,
        email: c.email,
        avatar: c.avatar,
        online: c.online,
        status: c.status
      }));
    res.json({ success: true, data: filteredContacts });
  } catch (err) {
    console.error('Error adding contact:', err);
    res.status(500).json({ success: false, message: 'Error adding contact' });
  }
}

module.exports = { createDirectChat, createGroupChat, getChatMessages, addContact };
