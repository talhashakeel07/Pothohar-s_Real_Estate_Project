import User from '../models/User.js'
import Plan from '../models/Plan.js'
import Booking from '../models/Booking.js'
import Payment from '../models/Payment.js'
import Installment from '../models/Installment.js'

export async function getAdminDashboard(req, res, next) {
  try {
    const now = new Date()
    const isStaff = req.user?.role === 'staff'
    const bookingFilter = isStaff ? { assignedStaffEmail: req.user.email } : {}

    const scopedBookings = await Booking.find(bookingFilter).select('_id customer plan status').lean()
    const scopedBookingIds = scopedBookings.map((b) => b._id)
    const scopedCustomerIds = [...new Set(scopedBookings.map((b) => String(b.customer)))]

    const scopedInstallmentFilter = scopedBookingIds.length ? { booking: { $in: scopedBookingIds } } : { booking: null }
    const scopedPaymentMatch = scopedBookingIds.length ? { booking: { $in: scopedBookingIds } } : { booking: null }

    const activePlansValue = isStaff
      ? new Set(
          scopedBookings
            .map((b) => b.plan?.slug || b.plan?.title)
            .filter(Boolean),
        ).size
      : await Plan.countDocuments({ isActive: true, status: { $ne: 'inactive' } })

    const [
      totalCustomers,
      totalBookings,
      pendingBookings,
      approvedBookings,
      revenueAgg,
      overdueInstallments,
      paidInstallmentCount,
      upcomingDue,
      recentBookings,
      recentPayments,
    ] = await Promise.all([
      isStaff ? Promise.resolve(scopedCustomerIds.length) : User.countDocuments({ role: 'customer' }),
      isStaff ? Promise.resolve(scopedBookings.length) : Booking.countDocuments(),
      isStaff
        ? Booking.countDocuments({ ...bookingFilter, status: { $in: ['pending', 'under_review'] } })
        : Booking.countDocuments({ status: { $in: ['pending', 'under_review'] } }),
      isStaff
        ? Booking.countDocuments({ ...bookingFilter, status: { $in: ['approved', 'active'] } })
        : Booking.countDocuments({ status: { $in: ['approved', 'active'] } }),
      Payment.aggregate([{ $match: scopedPaymentMatch }, { $group: { _id: null, total: { $sum: '$amount' } } }]),
      Installment.countDocuments({ ...scopedInstallmentFilter, status: 'overdue' }),
      Installment.countDocuments({ ...scopedInstallmentFilter, status: 'paid' }),
      Installment.find({
        ...scopedInstallmentFilter,
        status: { $in: ['pending', 'partial', 'overdue'] },
        dueDate: { $gte: now },
      })
        .sort({ dueDate: 1 })
        .limit(8)
        .populate('booking', 'referenceNumber')
        .populate('customer', 'name email')
        .lean(),
      Booking.find(bookingFilter)
        .sort({ createdAt: -1 })
        .limit(6)
        .populate('customer', 'name email')
        .lean(),
      Payment.find(scopedPaymentMatch)
        .sort({ paymentDate: -1 })
        .limit(6)
        .populate('customer', 'name email')
        .populate('booking', 'referenceNumber')
        .lean(),
    ])

    return res.json({
      totalCustomers,
      totalBookings,
      activePlans: activePlansValue,
      pendingBookings,
      approvedBookings,
      revenueRecorded: revenueAgg[0]?.total || 0,
      overdueInstallments,
      paidInstallmentCount,
      upcomingDue,
      recentBookings,
      recentPayments,
    })
  } catch (error) {
    return next(error)
  }
}
