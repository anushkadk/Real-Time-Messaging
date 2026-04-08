const admin = require('firebase-admin');
const { getFirestore } = require('firebase-admin/firestore');
const fs = require('fs');
const path = require('path');

var serviceAccount = require("../../firebase-service-account.json");

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

function loadServiceAccount() {
  const serviceAccountEnv = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  const serviceAccountPath = process.env.FIREBASE_SERVICE_ACCOUNT_PATH || path.resolve(__dirname, '..', '..', 'firebase-service-account.json');

  console.log('Looking for Firebase credentials at:', serviceAccountPath);

  if (serviceAccountEnv) {
    try {
      console.log('Loading from env variable FIREBASE_SERVICE_ACCOUNT_JSON');
      return JSON.parse(serviceAccountEnv);
    } catch (error) {
      console.warn('Unable to parse FIREBASE_SERVICE_ACCOUNT_JSON:', error.message);
    }
  }

  if (fs.existsSync(serviceAccountPath)) {
    try {
      console.log('Loading from file:', serviceAccountPath);
      const raw = fs.readFileSync(serviceAccountPath, 'utf8');
      const parsed = JSON.parse(raw);
      console.log('Successfully loaded service account for project:', parsed.project_id);
      return parsed;
    } catch (error) {
      console.warn('Unable to read Firebase service account file:', error.message);
    }
  }

  const projectId = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_PRIVATE_KEY;

  if (projectId && clientEmail && privateKey) {
    console.log('Loading from environment variables');
    return {
      project_id: projectId,
      client_email: clientEmail,
      private_key: privateKey.replace(/\\n/g, '\n'),
    };
  }

  console.warn('No Firebase credentials found');
  return null;
}

async function initFirebase() {
  try {
    const serviceAccount = loadServiceAccount();
    const storageBucket = process.env.FIREBASE_STORAGE_BUCKET;

    if (!serviceAccount) {
      console.warn('Firebase service account credentials not found. Push notifications will be disabled.');
      return null;
    }

    // Ensure private_key has actual newlines if it came from env var
    if (typeof serviceAccount.private_key === 'string') {
      serviceAccount.private_key = serviceAccount.private_key.replace(/\\n/g, '\n');
    }

    // Check if Firebase app is already initialized
    if (admin.apps && admin.apps.length > 0) {
      console.log('Firebase already initialized');
      const firestoreDb = getFirestore();
      global.firestoreDb = firestoreDb;
      return { admin, firestoreDb };
    }

    console.log('Initializing Firebase with project:', serviceAccount.project_id);
    const credential = admin.credential.cert(serviceAccount);
    const firebaseConfig = { credential };
    if (storageBucket) {
      firebaseConfig.storageBucket = storageBucket;
    }

    admin.initializeApp(firebaseConfig);
    const firestoreDb = getFirestore();
    global.firestoreDb = firestoreDb;
    if (storageBucket) {
      console.log(`Firebase Admin initialized with storage bucket ${storageBucket} and Firestore`);
    } else {
      console.log('Firebase Admin initialized with Firestore');
    }

    return { admin, firestoreDb };
  } catch (error) {
    console.error('Error during Firebase init:', error.message);
    throw error;
  }
}

function getStorageBucket() {
  if (!admin.apps.length || !process.env.FIREBASE_STORAGE_BUCKET) return null;
  return admin.storage().bucket();
}

module.exports = { initFirebase, admin, getStorageBucket };
