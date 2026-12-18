require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const path = require("path");
const Trip = require("./models/Trip");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

function asyncRoute(handler) {
  return (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);
}

function validObjectId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

function toCents(amount) {
  const number = Number(amount);
  if (!Number.isFinite(number) || number <= 0) return null;
  return Math.round(number * 100);
}

function calculateBalances(trip) {
  const balances = new Map();
  for (const person of trip.participants) {
    balances.set(String(person._id), {
      participantId: String(person._id),
      name: person.name,
      paidCents: 0,
      shareCents: 0,
      netCents: 0
    });
  }

  for (const expense of trip.expenses) {
    const payerId = String(expense.paidBy);
    if (balances.has(payerId)) balances.get(payerId).paidCents += expense.amountCents;

    const count = expense.splitBetween.length;
    if (!count) continue;
    const base = Math.floor(expense.amountCents / count);
    const remainder = expense.amountCents % count;

    expense.splitBetween.forEach((personId, index) => {
      const key = String(personId);
      if (balances.has(key)) {
        balances.get(key).shareCents += base + (index < remainder ? 1 : 0);
      }
    });
  }

  const result = Array.from(balances.values()).map((person) => ({
    ...person,
    netCents: person.paidCents - person.shareCents
  }));

  const debtors = result.filter(p => p.netCents < 0).map(p => ({...p, remaining: -p.netCents}));
  const creditors = result.filter(p => p.netCents > 0).map(p => ({...p, remaining: p.netCents}));
  const settlements = [];
  let i = 0, j = 0;

  while (i < debtors.length && j < creditors.length) {
    const amount = Math.min(debtors[i].remaining, creditors[j].remaining);
    settlements.push({
      from: debtors[i].name,
      to: creditors[j].name,
      amountCents: amount
    });
    debtors[i].remaining -= amount;
    creditors[j].remaining -= amount;
    if (debtors[i].remaining === 0) i++;
    if (creditors[j].remaining === 0) j++;
  }

  return {
    people: result,
    totalCents: trip.expenses.reduce((sum, e) => sum + e.amountCents, 0),
    settlements
  };
}

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", database: mongoose.connection.readyState === 1 ? "connected" : "disconnected" });
});

app.post("/api/trips", asyncRoute(async (req, res) => {
  const name = String(req.body.name || "").trim();
  if (!name) return res.status(400).json({ message: "Trip name is required." });
  const trip = await Trip.create({ name });
  res.status(201).json(trip);
}));

app.get("/api/trips/:tripId", asyncRoute(async (req, res) => {
  if (!validObjectId(req.params.tripId)) return res.status(400).json({ message: "Invalid trip ID." });
  const trip = await Trip.findById(req.params.tripId);
  if (!trip) return res.status(404).json({ message: "Trip not found." });
  res.json({ trip, summary: calculateBalances(trip) });
}));

app.patch("/api/trips/:tripId", asyncRoute(async (req, res) => {
  if (!validObjectId(req.params.tripId)) return res.status(400).json({ message: "Invalid trip ID." });
  const name = String(req.body.name || "").trim();
  if (!name) return res.status(400).json({ message: "Trip name is required." });
  const trip = await Trip.findByIdAndUpdate(req.params.tripId, { name }, { new: true, runValidators: true });
  if (!trip) return res.status(404).json({ message: "Trip not found." });
  res.json(trip);
}));

app.post("/api/trips/:tripId/participants", asyncRoute(async (req, res) => {
  if (!validObjectId(req.params.tripId)) return res.status(400).json({ message: "Invalid trip ID." });
  const trip = await Trip.findById(req.params.tripId);
  if (!trip) return res.status(404).json({ message: "Trip not found." });

  const name = String(req.body.name || "").trim();
  const email = String(req.body.email || "").trim().toLowerCase();
  if (!name) return res.status(400).json({ message: "Participant name is required." });
  if (trip.participants.some(p => p.name.toLowerCase() === name.toLowerCase())) {
    return res.status(409).json({ message: "A participant with this name already exists." });
  }
  if (email && trip.participants.some(p => p.email === email)) {
    return res.status(409).json({ message: "This email is already added." });
  }
  trip.participants.push({ name, email });
  await trip.save();
  res.status(201).json(trip);
}));

app.delete("/api/trips/:tripId/participants/:participantId", asyncRoute(async (req, res) => {
  if (!validObjectId(req.params.tripId) || !validObjectId(req.params.participantId)) {
    return res.status(400).json({ message: "Invalid trip or participant ID." });
  }
  const trip = await Trip.findById(req.params.tripId);
  if (!trip) return res.status(404).json({ message: "Trip not found." });
  const participant = trip.participants.id(req.params.participantId);
  if (!participant) return res.status(404).json({ message: "Participant not found." });
  const used = trip.expenses.some(e =>
    String(e.paidBy) === req.params.participantId ||
    e.splitBetween.some(id => String(id) === req.params.participantId)
  );
  if (used) return res.status(400).json({ message: "Cannot remove this participant while they are used in an expense. Delete those expenses first." });
  participant.deleteOne();
  await trip.save();
  res.json(trip);
}));

app.post("/api/trips/:tripId/expenses", asyncRoute(async (req, res) => {
  if (!validObjectId(req.params.tripId)) return res.status(400).json({ message: "Invalid trip ID." });
  const trip = await Trip.findById(req.params.tripId);
  if (!trip) return res.status(404).json({ message: "Trip not found." });

  const title = String(req.body.title || "").trim();
  const amountCents = toCents(req.body.amount);
  const paidBy = String(req.body.paidBy || "");
  const splitBetween = Array.isArray(req.body.splitBetween) ? [...new Set(req.body.splitBetween.map(String))] : [];

  if (!title) return res.status(400).json({ message: "Expense title is required." });
  if (amountCents === null) return res.status(400).json({ message: "Enter an amount greater than zero." });
  if (!trip.participants.id(paidBy)) return res.status(400).json({ message: "Choose a valid payer." });
  if (!splitBetween.length || splitBetween.some(id => !trip.participants.id(id))) {
    return res.status(400).json({ message: "Choose at least one valid participant to share this expense." });
  }

  trip.expenses.push({ title, amountCents, paidBy, splitBetween });
  await trip.save();
  res.status(201).json(trip);
}));

app.delete("/api/trips/:tripId/expenses/:expenseId", asyncRoute(async (req, res) => {
  const trip = await Trip.findById(req.params.tripId);
  if (!trip) return res.status(404).json({ message: "Trip not found." });
  const expense = trip.expenses.id(req.params.expenseId);
  if (!expense) return res.status(404).json({ message: "Expense not found." });
  expense.deleteOne();
  await trip.save();
  res.json(trip);
}));

app.get("/api/trips/:tripId/summary", asyncRoute(async (req, res) => {
  const trip = await Trip.findById(req.params.tripId);
  if (!trip) return res.status(404).json({ message: "Trip not found." });
  res.json(calculateBalances(trip));
}));

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: "Server error. Check the terminal for details." });
});

async function start() {
  if (!process.env.MONGODB_URI) {
    console.error("Missing MONGODB_URI. Copy .env.example to .env and add your MongoDB connection string.");
    process.exit(1);
  }
  await mongoose.connect(process.env.MONGODB_URI);
  console.log("MongoDB connected.");
  app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));
}

start().catch(err => {
  console.error("Could not start server:", err.message);
  process.exit(1);
});
