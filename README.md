# Arunachal Trip Expense Splitter — Full Stack

This version uses:
- Frontend: HTML, CSS and browser JavaScript
- Backend: Node.js + Express
- Database: MongoDB + Mongoose

## 1. Requirements
Install Node.js (LTS) and create a free MongoDB Atlas database.

## 2. Configure MongoDB
1. In MongoDB Atlas, create a database user and allow your development IP address in Network Access.
2. Copy the Node.js connection string from Connect → Drivers.
3. In this project folder, copy `.env.example` and rename the copy to `.env`.
4. Replace the sample `MONGODB_URI` with your real connection string. Do not share `.env` or upload it to GitHub.

## 3. Install and run
Open a terminal in this project folder and run:

```bash
npm install
npm start
```

Open `http://localhost:3000` in your browser. Do not open `public/index.html` directly as a file.

## 4. API routes
- `GET /api/health` — server/database health
- `POST /api/trips` — create a trip
- `GET /api/trips/:tripId` — get trip and calculated balances
- `PATCH /api/trips/:tripId` — rename trip
- `POST /api/trips/:tripId/participants` — add participant
- `DELETE /api/trips/:tripId/participants/:participantId` — remove unused participant
- `POST /api/trips/:tripId/expenses` — add expense
- `DELETE /api/trips/:tripId/expenses/:expenseId` — delete expense
- `GET /api/trips/:tripId/summary` — balances and suggested settlements

## Important
The app creates one trip per browser profile and remembers its MongoDB trip ID in localStorage. Shareable trip links, authentication, role permissions, and multi-user real-time syncing are not included in this version. It is a working full-stack base, but test it and review security before public production use.
