import express from 'express'
import { body } from 'express-validator'
import { adminLogin, login, profile, register } from '../controllers/authController.js'
import { loginStaff } from '../controllers/staffAuthController.js'
import { authMiddleware } from '../middleware/authMiddleware.js'
import { roleMiddleware } from '../middleware/roleMiddleware.js'
import { validate } from '../middleware/validate.js'

const router = express.Router()

const registerValidation = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
]

const loginValidation = [
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').notEmpty().withMessage('Password is required'),
]

router.post('/register', registerValidation, validate, register)
router.post('/login', loginValidation, validate, loginStaff)
router.post('/customer-login', loginValidation, validate, login)
router.post('/admin-login', loginValidation, validate, adminLogin)
router.post('/admin/login', loginValidation, validate, adminLogin)
router.get('/profile', authMiddleware, roleMiddleware('customer', 'admin', 'staff'), profile)
router.get('/me', authMiddleware, roleMiddleware('customer', 'admin', 'staff'), profile)

export default router
