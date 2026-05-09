import jwt from 'jsonwebtoken'
import User from '../models/User.js'
import Staff from '../models/Staff.js'

export async function authMiddleware(req, res, next) {
  try {
    const authHeader = req.headers.authorization || ''
    const tokenFromHeader = authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : null
    const token = tokenFromHeader || req.cookies?.token

    if (!token) {
      return res.status(401).json({ message: 'Unauthorized: token missing' })
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    let user = await User.findById(decoded.userId).select('-password')
    if (!user) {
      user = await Staff.findById(decoded.userId).select('-password')
    }

    if (!user) {
      return res.status(401).json({ message: 'Unauthorized: user not found' })
    }

    req.user = user
    next()
  } catch (_error) {
    return res.status(401).json({ message: 'Unauthorized: invalid token' })
  }
}
