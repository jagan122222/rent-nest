import 'dotenv/config';
import http from 'http';
import { Server } from 'socket.io';
import connectDB from './src/config/db.js';
import app from './src/app.js';
import { initSocket } from './src/socket/socketHandler.js';

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();

  const server = http.createServer(app);
  const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
    .split(',')
    .map((o) => o.trim().replace(/\/+$/, ''))
    .filter(Boolean);

  const io = new Server(server, {
    cors: {
      origin: allowedOrigins,
      credentials: true,
    },
  });

  app.set('io', io);
  initSocket(io);

  server.listen(PORT, () => {
    console.log(`RentNest server running on http://localhost:${PORT}`);
  });
};

startServer().catch((err) => {
  console.error('Failed to start RentNest server:', err);
  process.exit(1);
});
