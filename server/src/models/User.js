async function createUser(data) {
  const db = global.firestoreDb;
  const usersRef = db.collection('users');
  const docRef = usersRef.doc();
  
  // Filter out undefined values for Firestore compatibility
  const userData = {};
  Object.keys(data).forEach(key => {
    if (data[key] !== undefined && data[key] !== null) {
      userData[key] = data[key];
    }
  });
  
  userData.createdAt = new Date();
  userData.updatedAt = new Date();
  userData.online = userData.online ?? false;
  userData.status = userData.status ?? 'Available';
  userData.avatar = userData.avatar ?? '';
  userData.contacts = userData.contacts ?? [];
  userData.firebaseTokens = userData.firebaseTokens ?? [];
  
  await docRef.set(userData);
  return { id: docRef.id, ...userData };
}

async function findUserById(id) {
  const db = global.firestoreDb;
  const usersRef = db.collection('users');
  const doc = await usersRef.doc(id).get();
  if (!doc.exists) return null;
  return { id: doc.id, ...doc.data() };
}

async function findUserByEmail(email) {
  const db = global.firestoreDb;
  const usersRef = db.collection('users');
  const snapshot = await usersRef.where('email', '==', email).limit(1).get();
  if (snapshot.empty) return null;
  const doc = snapshot.docs[0];
  return { id: doc.id, ...doc.data() };
}

async function updateUser(id, updates) {
  const db = global.firestoreDb;
  const usersRef = db.collection('users');
  const userRef = usersRef.doc(id);
  await userRef.update({ ...updates, updatedAt: new Date() });
  const updatedDoc = await userRef.get();
  return { id: updatedDoc.id, ...updatedDoc.data() };
}

async function deleteUser(id) {
  const db = global.firestoreDb;
  const usersRef = db.collection('users');
  await usersRef.doc(id).delete();
}

async function getAllUsers() {
  const db = global.firestoreDb;
  const usersRef = db.collection('users');
  const snapshot = await usersRef.get();
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
}

async function addContact(userId, contactId) {
  const db = global.firestoreDb;
  const usersRef = db.collection('users');
  const userRef = usersRef.doc(userId);
  const userDoc = await userRef.get();
  if (!userDoc.exists) return;
  
  const contacts = userDoc.data().contacts || [];
  // Only add if not already in contacts
  if (!contacts.includes(contactId)) {
    contacts.push(contactId);
    await userRef.update({ contacts, updatedAt: new Date() });
  }
}

async function removeContact(userId, contactId) {
  const db = global.firestoreDb;
  const usersRef = db.collection('users');
  const userRef = usersRef.doc(userId);
  const userDoc = await userRef.get();
  const contacts = userDoc.data().contacts || [];
  const updatedContacts = contacts.filter(id => id !== contactId);
  await userRef.update({ contacts: updatedContacts, updatedAt: new Date() });
}

module.exports = {
  createUser,
  findUserById,
  findUserByEmail,
  updateUser,
  deleteUser,
  getAllUsers,
  addContact,
  removeContact
};
