const express = require('express')
const router = express.Router()
const auth = require('../middleware/auth')
const User = require('../models/User')
const Group = require('../models/Group')
const Expense = require('../models/Expense')
const { computeBalances, computeSettlement } = require('../utils/splitter')

// get all groups user is a part of
router.get('/', auth, async (req, res, next) => {
  try {
    const groups = await Group.find({'members.userId': req.demoUserId }).select('_id name');
    res.json(groups);
  } catch (err) {
    next(err);
  }
});

// make a new group
router.post('/', auth, async (req, res, next) => {
  try {
    const { name, members } = req.body
    const creatorId = req.demoUserId
    const group = new Group({ name, createdBy: creatorId, members: [] })
    if (Array.isArray(members)) {
      for (const m of members) {
        group.members.push({ userId: m.userId, name: m.name, email: m.email, role: m.role || 'member' })
      }
    }
    await group.save()
    res.json(group)
  } catch (err) { next(err) }
})

// add members
router.post('/:groupId/members', auth, async (req, res, next) => {
  try {
    const { groupId } = req.params
    const { userId, name, email, role } = req.body
    const group = await Group.findById(groupId)
    if (!group) return res.status(404).json({ error: 'group not found' })
    const exists = group.members.find(m => String(m.userId) === String(userId))
    if (exists) return res.status(400).json({ error: 'member exists' })
    group.members.push({ userId, name, email, role: role || 'member' })
    await group.save()
    res.json(group)
  } catch (err) { next(err) }
})

// add expense
router.post('/:groupId/expenses', auth, async (req, res, next) => {
  try {
    const { groupId } = req.params
    const { description, amountInCents, currency, paidBy, sharedBy, date, idempotencyKey, meta } = req.body
    if (!amountInCents || !paidBy || !Array.isArray(sharedBy) || sharedBy.length === 0) {
      return res.status(400).json({ error: 'invalid payload' })
    }
    const group = await Group.findById(groupId)
    if (!group) return res.status(404).json({ error: 'group not found' })
    const isMember = group.members.some(m => String(m.userId) === String(paidBy))
    if (!isMember) return res.status(403).json({ error: 'payer not a group member' })
    const existing = idempotencyKey ? await Expense.findOne({ groupId, idempotencyKey }) : null
    if (existing) return res.json(existing)
    const expense = new Expense({ groupId, description, amountInCents: Math.trunc(amountInCents), currency: currency || 'USD', paidBy, sharedBy, date: date ? new Date(date) : undefined, idempotencyKey, meta })
    await expense.save()
    res.json(expense)
  } catch (err) { next(err) }
})

// get all expenses for a group
router.get('/:groupId/expenses', auth, async (req, res, next) => {
  try {
    const { groupId } = req.params
    const expenses = await Expense.find({ groupId }).sort({ date: -1 })
    res.json(expenses)
  } catch (err) { next(err) }
})

// to update group expense ( not yet used )
router.put('/:groupId/expenses/:expenseId', auth, async (req, res, next) => {
  try {
    const { groupId, expenseId } = req.params
    const expense = await Expense.findOneAndUpdate({ _id: expenseId, groupId }, req.body, { new: true })
    if (!expense) return res.status(404).json({ error: 'expense not found' })
    res.json(expense)
  } catch (err) { next(err) }
})

// to delete group expense ( not yet used )
router.delete('/:groupId/expenses/:expenseId', auth, async (req, res, next) => {
  try {
    const { groupId, expenseId } = req.params
    const expense = await Expense.findOneAndDelete({ _id: expenseId, groupId })
    if (!expense) return res.status(404).json({ error: 'expense not found' })
    res.json({ success: true })
  } catch (err) { next(err) }
})

// get balance for all members in a group
router.get('/:groupId/balance', auth, async (req, res, next) => {
  try {
    const { groupId } = req.params
    const group = await Group.findById(groupId)
    if (!group) return res.status(404).json({ error: 'group not found' })
    const memberIds = group.members.map(m => String(m.userId))
    const expenses = await Expense.find({ groupId })
    const expensesPlain = expenses.map(e => ({ amountInCents: e.amountInCents, paidBy: String(e.paidBy), sharedBy: e.sharedBy.map(String) }))
    const balances = computeBalances(memberIds, expensesPlain)
    const named = {}
    for (const m of group.members) named[String(m.userId)] = { name: m.name, email: m.email, balanceInCents: balances[String(m.userId)] || 0 }
    res.json({ groupId, balances: named })
  } catch (err) { next(err) }
})

// get settlement plan for a group
router.get('/:groupId/settle', auth, async (req, res, next) => {
  try {
    const { groupId } = req.params
    const group = await Group.findById(groupId)
    if (!group) return res.status(404).json({ error: 'group not found' })
    const memberIds = group.members.map(m => String(m.userId))
    const expenses = await Expense.find({ groupId })
    const expensesPlain = expenses.map(e => ({ amountInCents: e.amountInCents, paidBy: String(e.paidBy), sharedBy: e.sharedBy.map(String) }))
    const balances = computeBalances(memberIds, expensesPlain)
    const payments = computeSettlement(balances)
    res.json({ groupId, payments })
  } catch (err) { next(err) }
})

module.exports = router
