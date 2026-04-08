async function createChat(data) {
  const db = global.firestoreDb;
  const chatsRef = db.collection('chats');
  const docRef = chatsRef.doc();
  
  // Filter out undefined values for Firestore compatibility
  const chatData = {};
  Object.keys(data).forEach(key => {
    if (data[key] !== undefined && data[key] !== null) {
      chatData[key] = data[key];
    }
  });
  
  chatData.createdAt = new Date();
  chatData.updatedAt = new Date();
  chatData.isGroup = chatData.isGroup ?? false;
  chatData.avatar = chatData.avatar ?? '';
  chatData.participants = chatData.participants ?? [];
  chatData.admins = chatData.admins ?? [];
  
  await docRef.set(chatData);
  return { id: docRef.id, ...chatData };
}

async function findChatById(id) {
  const db = global.firestoreDb;
  const chatsRef = db.collection('chats');
  const doc = await chatsRef.doc(id).get();
  if (!doc.exists) return null;
  return { id: doc.id, ...doc.data() };
}

async function updateChat(id, updates) {
  const db = global.firestoreDb;
  const chatsRef = db.collection('chats');
  const chatRef = chatsRef.doc(id);
  await chatRef.update({ ...updates, updatedAt: new Date() });
  const updatedDoc = await chatRef.get();
  return { id: updatedDoc.id, ...updatedDoc.data() };
}

async function deleteChat(id) {
  const db = global.firestoreDb;
  const chatsRef = db.collection('chats');
  await chatsRef.doc(id).delete();
}

async function getChatsForUser(userId) {
  const db = global.firestoreDb;
  const chatsRef = db.collection('chats');
  const snapshot = await chatsRef.where('participants', 'array-contains', userId).get();
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
}

async function addParticipant(chatId, userId) {
  const db = global.firestoreDb;
  const chatsRef = db.collection('chats');
  const chatRef = chatsRef.doc(chatId);
  const chatDoc = await chatRef.get();
  const participants = chatDoc.data().participants || [];
  if (!participants.includes(userId)) {
    participants.push(userId);
    await chatRef.update({ participants, updatedAt: new Date() });
  }
}

async function removeParticipant(chatId, userId) {
  const db = global.firestoreDb;
  const chatsRef = db.collection('chats');
  const chatRef = chatsRef.doc(chatId);
  const chatDoc = await chatRef.get();
  const participants = chatDoc.data().participants || [];
  const updatedParticipants = participants.filter(id => id !== userId);
  await chatRef.update({ participants: updatedParticipants, updatedAt: new Date() });
}

module.exports = {
  createChat,
  findChatById,
  updateChat,
  deleteChat,
  getChatsForUser,
  addParticipant,
  removeParticipant
};
