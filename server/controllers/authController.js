import User from '../models/User.js'
import { generateToken } from '../utils/generateToken.js'

function buildAuthResponse(user, token) {
  return {
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt,
      lastLoginAt: user.lastLoginAt || null,
    },
  }
}

function setTokenCookie(res, token) {
  // Cookie is optional; frontend can also use token from response body.
  res.cookie('token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  })
}

export async function register(req, res, next) {
  try {
    const { name, email, password } = req.body

    const exists = await User.findOne({ email })
    if (exists) {
      return res.status(409).json({ message: 'Email already registered' })
    }

    const user = await User.create({
      name,
      email,
      password,
      role: 'customer',
    })

    const token = generateToken(user)
    setTokenCookie(res, token)
    return res.status(201).json(buildAuthResponse(user, token))
  } catch (error) {
    return next(error)
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body
    const user = await User.findOne({ email }).select('+password')

    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' })
    }

    const isMatch = await user.comparePassword(password)
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' })
    }

    user.lastLoginAt = new Date()
    await user.save()

    const token = generateToken(user)
    setTokenCookie(res, token)
    return res.json(buildAuthResponse(user, token))
  } catch (error) {
    return next(error)
  }
}

export async function adminLogin(req, res, next) {
  try {
    const { email, password } = req.body
    const user = await User.findOne({ email }).select('+password')

    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' })
    }

    const isMatch = await user.comparePassword(password)
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' })
    }

    if (user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access only' })
    }

    user.lastLoginAt = new Date()
    await user.save()

    const token = generateToken(user)
    setTokenCookie(res, token)
    return res.json(buildAuthResponse(user, token))
  } catch (error) {
    return next(error)
  }
}

export async function profile(req, res, next) {
  try {
    return res.json({
      user: {
        id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        role: req.user.role,
        createdAt: req.user.createdAt,
        lastLoginAt: req.user.lastLoginAt || null,
      },
    })
  } catch (error) {
    return next(error)
  }
}
