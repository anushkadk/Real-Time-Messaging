const http = require('http');
const app = require('./app');
const { initFirebase } = require('./config/firebase');
const { setupSocketServer } = require('./config/socket');
const dotenv = require('dotenv');

dotenv.config();

process.on('unhandledRejection', (reason) => {
  console.error('Unhandled Rejection:', reason);
});

process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
});

const PORT = process.env.PORT || 4000;

async function startServer() {
  const { firestoreDb } = await initFirebase();

  const server = http.createServer(app);
  setupSocketServer(server);

  server.listen(PORT, () => {
    console.log(`Realtime messaging server running on http://localhost:${PORT}`);
  });
}

startServer().catch((error) => {
  console.error('Server failed to start:', error);
  process.exit(1);
});

module.exports = { startServer };
