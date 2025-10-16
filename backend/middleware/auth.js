module.exports = function auth(req, res, next) {
  const uid = req.header('x-user-id')
  if (!uid) return res.status(401).json({ error: 'missing user id' })
  req.demoUserId = uid
  next()
}
