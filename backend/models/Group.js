const mongoose = require('mongoose')
const MemberSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  email: { type: String, required: true },
  role: { type: String, enum: ['admin','member'], default: 'member' },
  joinedAt: { type: Date, default: Date.now }
}, { _id: false })
const GroupSchema = new mongoose.Schema({
  name: { type: String, required: true },
  members: { type: [MemberSchema], default: [] },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  createdAt: { type: Date, default: Date.now }
})
module.exports = mongoose.model('Group', GroupSchema)
