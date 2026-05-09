import bcrypt from 'bcryptjs'
import Staff from '../models/Staff.js'
import { generateToken } from '../utils/generateToken.js'

function setTokenCookie(res, token) {
  res.cookie('token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  })
}

export async function loginStaff(req, res, next) {
  try {
    const { email, password } = req.body
    const staff = await Staff.findOne({ email }).select('+password')

    if (!staff) {
      return res.status(401).json({ message: 'Invalid credentials' })
    }

    const isMatch = await bcrypt.compare(password, staff.password)
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' })
    }

    const token = generateToken(staff)
    setTokenCookie(res, token)

    return res.json({
      token,
      user: {
        id: staff._id,
        email: staff.email,
        role: staff.role,
        createdAt: staff.createdAt,
      },
    })
  } catch (error) {
    return next(error)
  }
}
