import express from 'express'
import { authMiddleware } from '../middleware/authMiddleware.js'
import { createBooking, getMyBookingById, getMyBookings } from '../controllers/bookingController.js'

const router = express.Router()

router.post('/', authMiddleware, createBooking)
router.get('/my', authMiddleware, getMyBookings)
router.get('/:id', authMiddleware, getMyBookingById)

export default router
