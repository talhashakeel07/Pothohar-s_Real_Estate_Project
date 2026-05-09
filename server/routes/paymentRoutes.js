import express from 'express'
import { authMiddleware } from '../middleware/authMiddleware.js'
import { getMyPayments } from '../controllers/paymentController.js'

const router = express.Router()

router.get('/my', authMiddleware, getMyPayments)

export default router
