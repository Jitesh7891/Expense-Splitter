// routes/users.js

const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Group = require('../models/Group'); 
const Expense = require('../models/Expense'); 
const demoAuth = require('../middleware/auth'); 
const { computeBalances, computeSettlement } = require('../utils/splitter');

// Get USER by email
router.get('/', async (req, res, next) => {
  try {
    const { email } = req.query;
    if (!email) {
      return res.status(400).json({ error: 'Email query parameter is required' });
    }
    const user = await User.findOne({ email }).select('_id name email');
    if (!user) {
      return res.status(404).json({ error: 'User not found with that email' });
    }
    res.json(user);
  } catch (err) {
    next(err);
  }
});

// Signup
router.post('/signup', async (req, res, next) => {
  try {
    const { name, email, avatarUrl } = req.body;

    // Basic validation
    if (!name || !email) {
      return res.status(400).json({ error: 'Name and email are required.' });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({ error: 'A user with this email already exists.' });
    }

    // Create and save the new user
    const newUser = new User({ name, email, avatarUrl });
    await newUser.save();

    // Return the new user object (including its _id)
    res.status(201).json(newUser);
  } catch (err) {
    next(err);
  }
});

//Signin
router.post('/signin', async (req, res, next) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ error: 'Email is required.' });
    }

    // Find the user by email
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }

    // On success, return the user object. The client can then use the user._id
    // for the 'x-user-id' header in subsequent requests.
    res.status(200).json(user);
  } catch (err) {
    next(err);
  }
});

// Personal balance summary
router.get('/me/balance-summary', demoAuth, async (req, res, next) => {
  try {
    const userId = req.demoUserId;

    // Step 1: Find all groups the user is a member of
    const userGroups = await Group.find({ 'members.userId': userId }).select('_id members');
    if (userGroups.length === 0) {
      return res.json({ userId, netBalanceInCents: 0 });
    }

    const groupIds = userGroups.map(g => g._id);

    // Step 2: Find all expenses related to those groups
    const expenses = await Expense.find({ groupId: { $in: groupIds } });

    // Step 3: Calculate the user's balance in each group and sum them up
    let totalNetBalance = 0;
    for (const group of userGroups) {
      const relevantExpenses = expenses.filter(e => String(e.groupId) === String(group._id));
      const memberIds = group.members.map(m => m.userId);
      
      const balancesInGroup = computeBalances(memberIds, relevantExpenses);
      
      // Find the current user's balance in this specific group
      const userBalanceInGroup = balancesInGroup[userId] || 0;
      totalNetBalance += userBalanceInGroup;
    }

    res.json({ userId, netBalanceInCents: Math.round(totalNetBalance) });

  } catch (err) {
    next(err);
  }
});

// Personal setllement summary
router.get('/me/settlement-summary', demoAuth, async (req, res, next) => {
  try {
    const userId = req.demoUserId;
    const userGroups = await Group.find({ 'members.userId': userId }).select('_id members');
    if (userGroups.length === 0) {
      return res.json({ paymentsToUser: [], paymentsFromUser: [] });
    }

    const allMemberIds = new Set(userGroups.flatMap(g => g.members.map(m => String(m.userId))));
    const groupIds = userGroups.map(g => g._id);
    const expenses = await Expense.find({ groupId: { $in: groupIds } });

    const globalBalances = {};
    for (const memberId of allMemberIds) {
        globalBalances[memberId] = 0;
    }

    for (const group of userGroups) {
      const relevantExpenses = expenses.filter(e => String(e.groupId) === String(group._id));
      const memberIdsInGroup = group.members.map(m => m.userId);
      const groupBalances = computeBalances(memberIdsInGroup, relevantExpenses);

      for (const [memberId, balance] of Object.entries(groupBalances)) {
        globalBalances[memberId] += balance;
      }
    }

    const allPayments = computeSettlement(globalBalances);

    const paymentsFromUser = allPayments.filter(p => p.from === userId);
    const paymentsToUser = allPayments.filter(p => p.to === userId);

    const relatedUserIds = new Set(
        [...paymentsFromUser.map(p => p.to), ...paymentsToUser.map(p => p.from)]
    );
    
    const users = await User.find({ _id: { $in: [...relatedUserIds] } }).select('_id name email');
    const userMap = new Map(users.map(u => [String(u._id), u]));

    const enrichPayment = (payment, direction) => {
        const otherPartyId = direction === 'from' ? payment.to : payment.from;
        return {
            ...payment,
            otherParty: userMap.get(otherPartyId) || { name: 'Unknown User' }
        };
    };

    res.json({
      paymentsFromUser: paymentsFromUser.map(p => enrichPayment(p, 'from')),
      paymentsToUser: paymentsToUser.map(p => enrichPayment(p, 'to')),
    });

  } catch (err) {
    next(err);
  }
});


module.exports = router;