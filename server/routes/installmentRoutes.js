import express from 'express'
import { authMiddleware } from '../middleware/authMiddleware.js'
import { getMyInstallments } from '../controllers/installmentController.js'

const router = express.Router()

router.get('/my', authMiddleware, getMyInstallments)

export default router
