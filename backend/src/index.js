import 'dotenv/config';
import { createServer } from 'http';
import app, { connectDB } from './app.js';
import { initSocket } from './middleware/socket.js';

const PORT = process.env.PORT || 5000;
const httpServer = createServer(app);

// Initialize Socket.io
const io = initSocket(httpServer);

// Make io available in routes
app.set('io', io);

connectDB()
  .then(() => {
    httpServer.listen(PORT, () => {
      console.log(`LocalBizConnect API running on http://localhost:${PORT}`);
      console.log(`Socket.io server initialized`);
    });
  })
  .catch(err => {
    console.error('Failed to connect to MongoDB:', err.message);
    process.exit(1);
  });
  