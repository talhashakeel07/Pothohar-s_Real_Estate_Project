import express from 'express'
import { authMiddleware } from '../middleware/authMiddleware.js'
import { roleMiddleware } from '../middleware/roleMiddleware.js'
import { getAdminDashboard } from '../controllers/adminController.js'
import {
  adminReportsSummary,
  getAdminCustomerDetail,
  getAdminPlan,
  listAdminBookings,
  listAdminCustomers,
  listAdminInstallments,
  listAdminInstallmentsByBooking,
  listAdminPayments,
  listAdminPlans,
} from '../controllers/adminDataController.js'

const router = express.Router()

router.get('/dashboard', authMiddleware, roleMiddleware('admin', 'staff'), getAdminDashboard)
router.get('/customers', authMiddleware, roleMiddleware('admin', 'staff'), listAdminCustomers)
router.get('/customers/:id', authMiddleware, roleMiddleware('admin', 'staff'), getAdminCustomerDetail)
router.get('/plans', authMiddleware, roleMiddleware('admin', 'staff'), listAdminPlans)
router.get('/plans/:id', authMiddleware, roleMiddleware('admin', 'staff'), getAdminPlan)
router.get('/bookings', authMiddleware, roleMiddleware('admin', 'staff'), listAdminBookings)
router.get('/payments', authMiddleware, roleMiddleware('admin', 'staff'), listAdminPayments)
router.get('/installments', authMiddleware, roleMiddleware('admin', 'staff'), listAdminInstallments)
router.get('/installments/booking/:id', authMiddleware, roleMiddleware('admin', 'staff'), listAdminInstallmentsByBooking)
router.get('/reports/summary', authMiddleware, roleMiddleware('admin', 'staff'), adminReportsSummary)

export default router
