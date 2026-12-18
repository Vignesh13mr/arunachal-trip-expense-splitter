const mongoose = require("mongoose");

const participantSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, trim: true, lowercase: true, default: "" }
});

const expenseSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  amountCents: { type: Number, required: true, min: 1 },
  paidBy: { type: mongoose.Schema.Types.ObjectId, required: true },
  splitBetween: [{ type: mongoose.Schema.Types.ObjectId, required: true }],
  createdAt: { type: Date, default: Date.now }
});

const tripSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  participants: [participantSchema],
  expenses: [expenseSchema]
}, { timestamps: true });

module.exports = mongoose.model("Trip", tripSchema);
