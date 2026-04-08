const { admin } = require('../config/firebase');

async function sendPushNotification(tokens = [], notification) {
  if (!admin.apps.length || !tokens.length) return;
  const payload = {
    notification: {
      title: notification.title,
      body: notification.body,
    },
    data: notification.data || {},
  };

  try {
    await admin.messaging().sendToDevice(tokens, payload);
  } catch (error) {
    console.warn('Failed to send push notification:', error.message);
  }
}

module.exports = { sendPushNotification };
