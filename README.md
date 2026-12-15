# RentNest – Simplifying House Rental and Property Listings

Full-stack MERN application featuring role-based access (`Tenant`, `Property Owner`, `Administrator`), MongoDB Aggregation pipelines for multi-criteria property filtering and platform analytics, and real-time Socket.IO chat with typing indicators, read receipts, and unread count badges.

## Tech Stack
- **Frontend:** React 19, Vite 7, React Router DOM, Axios, Tailwind CSS 4, Ant Design, Socket.IO Client
- **Backend:** Node.js, Express 5, Socket.IO, JWT, `bcrypt`, Multer
- **Database:** MongoDB with Mongoose ODM (Aggregation Framework)

## Project Structure
```
RentNest/
├── package.json
├── README.md
├── server/
│   ├── .env.example
│   ├── package.json
│   ├── server.js
│   ├── uploads/
│   └── src/
│       ├── app.js
│       ├── config/db.js
│       ├── models/ (User, Property, Enquiry, Booking, Message)
│       ├── middleware/ (auth, upload, errorHandler)
│       ├── controllers/
│       ├── routes/
│       ├── socket/socketHandler.js
│       ├── seeds/seed.js
│       └── utils/asyncHandler.js
└── client/
    ├── .env.example
    ├── index.html
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── api/axios.js
        ├── context/ (AuthContext, SocketContext)
        ├── components/ (layout, property, chat)
        ├── pages/ (public, tenant, owner, admin, messages)
        └── utils/formatters.js
```

## Setup & Running
1. Copy environment templates:
   - `server/.env.example` -> `server/.env`
   - `client/.env.example` -> `client/.env`
2. Install dependencies:
   ```bash
   npm run install:all
   ```
3. Seed sample users, properties, enquiries, messages, and bookings:
   ```bash
   npm run seed
   ```
4. Start backend and frontend in separate terminals:
   ```bash
   npm run dev:server
   npm run dev:client
   ```

## Seeded Test Accounts
- **Admin:** `admin@rentnest.com` / `Password123!`
- **Verified Owner:** `owner1@rentnest.com` / `Password123!`
- **Pending Owner:** `owner2@rentnest.com` / `Password123!`
- **Tenant:** `tenant1@rentnest.com` / `Password123!`
- **Tenant 2:** `tenant2@rentnest.com` / `Password123!`
