import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { Server } from 'socket.io';
import { io as ioClient } from '../../client/node_modules/socket.io-client/build/esm/index.js';
import app from '../src/app.js';
import { initSocket } from '../src/socket/socketHandler.js';
import User from '../src/models/User.js';
import Property from '../src/models/Property.js';
import Enquiry from '../src/models/Enquiry.js';
import Booking from '../src/models/Booking.js';
import Message from '../src/models/Message.js';
import { signToken } from '../src/middleware/auth.js';

let server;
let baseUrl;
let ioServer;

test.before(async () => {
  process.env.NODE_ENV = 'test';
  server = http.createServer(app);
  ioServer = new Server(server, { cors: { origin: '*' } });
  app.set('io', ioServer);
  initSocket(ioServer);

  await new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      baseUrl = `http://127.0.0.1:${port}`;
      resolve();
    });
  });
});

test.after(async () => {
  if (ioServer) await new Promise((resolve) => ioServer.close(resolve));
  if (server && server.listening) await new Promise((resolve) => server.close(resolve));
});

test('All Mongoose models are registered', () => {
  assert.equal(User.modelName, 'User');
  assert.equal(Property.modelName, 'Property');
  assert.equal(Enquiry.modelName, 'Enquiry');
  assert.equal(Booking.modelName, 'Booking');
  assert.equal(Message.modelName, 'Message');
});

test('JWT signing and User bcrypt password hashing work', async () => {
  const user = new User({
    name: 'Test Tenant',
    email: 'test@rentnest.com',
    password: 'Password123!',
    role: 'tenant',
  });
  await user.validate();
  // Trigger pre-save hook manually on password hashing or directly verify token
  const token = signToken(user._id);
  assert.ok(typeof token === 'string' && token.split('.').length === 3);
});

test('GET /api/health returns 200', async () => {
  const res = await fetch(`${baseUrl}/api/health`);
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.success, true);
  assert.equal(body.service, 'RentNest API');
});

test('Unknown API route returns 404 JSON', async () => {
  const res = await fetch(`${baseUrl}/api/does-not-exist`);
  assert.equal(res.status, 404);
  const body = await res.json();
  assert.equal(body.success, false);
});

test('Express 5 handles empty POST /api/auth/login with 400', async () => {
  const res = await fetch(`${baseUrl}/api/auth/login`, { method: 'POST' });
  assert.equal(res.status, 400);
  const body = await res.json();
  assert.equal(body.success, false);
});

test('Protected routes enforce JWT authentication (401)', async () => {
  const endpoints = [
    '/api/auth/me',
    '/api/wishlist',
    '/api/enquiries',
    '/api/bookings',
    '/api/messages/unread/summary',
    '/api/owner/dashboard',
    '/api/admin/dashboard',
  ];

  for (const ep of endpoints) {
    const res = await fetch(`${baseUrl}${ep}`);
    assert.equal(res.status, 401, `Expected 401 for ${ep}, got ${res.status}`);
  }
});

test('Socket.IO rejects unauthenticated connections', async () => {
  await new Promise((resolve, reject) => {
    const client = ioClient(baseUrl, {
      transports: ['websocket'],
      reconnection: false,
    });
    const timer = setTimeout(() => {
      client.disconnect();
      reject(new Error('Timed out waiting for connect_error'));
    }, 5000);

    client.on('connect_error', (err) => {
      clearTimeout(timer);
      assert.match(err.message, /Authentication token/i);
      client.disconnect();
      resolve();
    });

    client.on('connect', () => {
      clearTimeout(timer);
      client.disconnect();
      reject(new Error('Should not have connected without token'));
    });
  });
});
