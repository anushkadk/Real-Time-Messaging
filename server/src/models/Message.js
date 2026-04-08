async function createMessage(data) {
  const db = global.firestoreDb;
  const messagesRef = db.collection('messages');
  const docRef = messagesRef.doc();
  
  // Filter out undefined values for Firestore compatibility
  const messageData = {};
  Object.keys(data).forEach(key => {
    if (data[key] !== undefined && data[key] !== null) {
      messageData[key] = data[key];
    }
  });
  
  messageData.createdAt = new Date();
  messageData.updatedAt = new Date();
  messageData.content = messageData.content ?? '';
  messageData.type = messageData.type ?? 'text';
  messageData.mediaUrl = messageData.mediaUrl ?? '';
  messageData.deleted = messageData.deleted ?? false;
  messageData.seenBy = messageData.seenBy ?? [];
  messageData.deliveredTo = messageData.deliveredTo ?? [];
  
  await docRef.set(messageData);
  return { id: docRef.id, ...messageData };
}

async function findMessageById(id) {
  const db = global.firestoreDb;
  const messagesRef = db.collection('messages');
  const doc = await messagesRef.doc(id).get();
  if (!doc.exists) return null;
  return { id: doc.id, ...doc.data() };
}

async function updateMessage(id, updates) {
  const db = global.firestoreDb;
  const messagesRef = db.collection('messages');
  const messageRef = messagesRef.doc(id);
  await messageRef.update({ ...updates, updatedAt: new Date() });
  const updatedDoc = await messageRef.get();
  return { id: updatedDoc.id, ...updatedDoc.data() };
}

async function deleteMessage(id) {
  const db = global.firestoreDb;
  const messagesRef = db.collection('messages');
  await messagesRef.doc(id).delete();
}

async function getMessagesByChat(chatId, limit = 50, offset = 0) {
  const db = global.firestoreDb;
  const messagesRef = db.collection('messages');
  const snapshot = await messagesRef
    .where('chat', '==', chatId)
    .orderBy('createdAt', 'desc')
    .limit(limit)
    .offset(offset)
    .get();
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })).reverse();
}

async function markAsSeen(messageId, userId) {
  const db = global.firestoreDb;
  const messagesRef = db.collection('messages');
  const messageRef = messagesRef.doc(messageId);
  const messageDoc = await messageRef.get();
  const seenBy = messageDoc.data().seenBy || [];
  if (!seenBy.includes(userId)) {
    seenBy.push(userId);
    await messageRef.update({ seenBy, updatedAt: new Date() });
  }
}

async function markAsDelivered(messageId, userId) {
  const db = global.firestoreDb;
  const messagesRef = db.collection('messages');
  const messageRef = messagesRef.doc(messageId);
  const messageDoc = await messageRef.get();
  const deliveredTo = messageDoc.data().deliveredTo || [];
  if (!deliveredTo.includes(userId)) {
    deliveredTo.push(userId);
    await messageRef.update({ deliveredTo, updatedAt: new Date() });
  }
}

async function searchMessages(chatId, query) {
  const db = global.firestoreDb;
  const messagesRef = db.collection('messages');
  const snapshot = await messagesRef
    .where('chat', '==', chatId)
    .where('content', '>=', query)
    .where('content', '<=', query + '\uf8ff')
    .get();
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
}

module.exports = {
  createMessage,
  findMessageById,
  updateMessage,
  deleteMessage,
  getMessagesByChat,
  markAsSeen,
  markAsDelivered,
  searchMessages
};
