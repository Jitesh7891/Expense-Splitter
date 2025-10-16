const express = require('express')
const dotenv = require('dotenv')
const connectDB = require('./config/db')
const groupsRouter = require('./routes/groups')
const usersRouter = require('./routes/users')
const cors = require('cors');

dotenv.config()
connectDB()
const app = express()
app.use(express.json())
app.use(cors());
app.use('/api/groups', groupsRouter)
app.use('/api/users', usersRouter);
app.use((err, req, res, next) => {
  res.status(500).json({ error: err.message || 'internal error' })
})
const PORT = process.env.PORT || 4000
app.listen(PORT, () => {
  console.log(`server running on port ${PORT}`)
})
