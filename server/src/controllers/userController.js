const { findUserById, updateUser, getAllUsers } = require('../models/User');
const { getChatsForUser } = require('../models/Chat');
const { findMessageById } = require('../models/Message');

async function getContacts(req, res) {
  try {
    const user = await findUserById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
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
    console.error('Error getting contacts:', err);
    res.status(500).json({ success: false, message: 'Error fetching contacts' });
  }
}

async function searchUsers(req, res) {
  try {
    const query = (req.query.q || '').trim().toLowerCase();
    const searchTokens = query.split(' ').filter(Boolean);
    const allUsers = await getAllUsers();
    const results = allUsers.filter(u => {
      if (u.id === req.user.id) return false;
      const name = (u.name || '').toLowerCase();
      const email = (u.email || '').toLowerCase();
      const phone = (u.phone || '').toLowerCase();
      return searchTokens.every((token) =>
        name.includes(token) ||
        email.includes(token) ||
        phone.includes(token)
      );
    });
    const filteredResults = results.map(u => ({
      id: u.id,
      _id: u.id,
      name: u.name,
      email: u.email,
      avatar: u.avatar,
      online: u.online,
      status: u.status
    }));
    res.json({ success: true, data: filteredResults });
  } catch (err) {
    console.error('Error searching users:', err);
    res.status(500).json({ success: false, message: 'Error searching users' });
  }
}

async function updateProfile(req, res) {
  const updates = ['name', 'avatar', 'status'].reduce((acc, field) => {
    if (req.body[field] !== undefined) acc[field] = req.body[field];
    return acc;
  }, {});

  await updateUser(req.user.id, updates);
  const user = await findUserById(req.user.id);
  const { password, ...userData } = user;
  res.json({ success: true, data: userData });
}

async function getActiveUsers(req, res) {
  const allUsers = await getAllUsers();
  const users = allUsers.filter(u => u.online).map(u => ({ id: u.id, name: u.name, avatar: u.avatar, status: u.status, online: u.online }));
  res.json({ success: true, data: users });
}

async function registerFirebaseToken(req, res) {
  const { token } = req.body;
  if (!token) {
    return res.status(400).json({ success: false, message: 'Firebase token is required' });
  }

  const user = await findUserById(req.user.id);
  const firebaseTokens = Array.from(new Set([...(user.firebaseTokens || []), token]));
  await updateUser(user.id, { firebaseTokens });
  res.json({ success: true, message: 'Registered firebase token' });
}

async function getMyChats(req, res) {
  try {
    const chats = await getChatsForUser(req.user.id);
    const populatedChats = await Promise.all(chats.map(async chat => {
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
      let latestMessage = null;
      if (chat.latestMessage) {
        const msg = await findMessageById(chat.latestMessage);
        if (msg) {
          const sender = await findUserById(msg.sender);
          latestMessage = {
            id: msg.id,
            _id: msg.id,
            ...msg,
            sender: {
              id: sender.id,
              _id: sender.id,
              name: sender.name,
              avatar: sender.avatar
            }
          };
        }
      }
      return {
        id: chat.id,
        _id: chat.id,
        ...chat,
        participants: filteredParticipants,
        latestMessage
      };
    }));
    const sortedChats = populatedChats.sort((a, b) => (b.updatedAt?.getTime?.() || 0) - (a.updatedAt?.getTime?.() || 0));
    res.json({ success: true, data: sortedChats });
  } catch (err) {
    console.error('Error getting chats:', err);
    res.status(500).json({ success: false, message: 'Error fetching chats' });
  }
}

module.exports = { getContacts, searchUsers, updateProfile, getActiveUsers, registerFirebaseToken, getMyChats };
