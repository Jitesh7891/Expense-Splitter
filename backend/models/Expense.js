const mongoose = require('mongoose')
const ExpenseSchema = new mongoose.Schema({
  groupId: { type: mongoose.Schema.Types.ObjectId, ref: 'Group', required: true },
  description: { type: String },
  amountInCents: { type: Number, required: true },
  currency: { type: String, default: 'USD' },
  paidBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  sharedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }],
  date: { type: Date, default: Date.now },
  meta: { receiptUrl: String },
  idempotencyKey: { type: String },
  createdAt: { type: Date, default: Date.now }
})
ExpenseSchema.index({ groupId: 1 })
module.exports = mongoose.model('Expense', ExpenseSchema)
