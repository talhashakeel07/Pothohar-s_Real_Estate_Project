import User from '../models/User.js'
import Plan from '../models/Plan.js'
import Booking from '../models/Booking.js'
import Payment from '../models/Payment.js'
import Installment from '../models/Installment.js'

function getBookingFilter(req) {
  return req.user?.role === 'staff' ? { assignedStaffEmail: req.user.email } : {}
}

export async function listAdminCustomers(req, res, next) {
  try {
    const bookingFilter = getBookingFilter(req)
    let customerIds = null

    if (req.user?.role === 'staff') {
      const staffBookings = await Booking.find(bookingFilter).select('customer').lean()
      customerIds = [...new Set(staffBookings.map((b) => String(b.customer)))]
      if (customerIds.length === 0) return res.json([])
    }

    const search = String(req.query.search || '').trim()
    const query = { role: 'customer' }
    if (customerIds) query._id = { $in: customerIds }
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } },
      ]
    }

    const rows = await User.find(query).sort({ createdAt: -1 }).lean()
    return res.json(rows)
  } catch (error) {
    return next(error)
  }
}

export async function getAdminCustomerDetail(req, res, next) {
  try {
    const bookingFilter = getBookingFilter(req)
    const user = await User.findOne({ _id: req.params.id, role: 'customer' }).lean()
    if (!user) return res.status(404).json({ message: 'Customer not found' })

    const bookings = await Booking.find({ ...bookingFilter, customer: user._id })
      .sort({ createdAt: -1 })
      .lean()
    const bookingIds = bookings.map((b) => b._id)

    const payments = bookingIds.length
      ? await Payment.find({ booking: { $in: bookingIds } }).sort({ paymentDate: -1 }).lean()
      : []

    return res.json({
      user,
      profile: null,
      bookings,
      payments,
    })
  } catch (error) {
    return next(error)
  }
}

export async function listAdminPlans(_req, res, next) {
  try {
    let rows
    if (_req.user?.role === 'staff') {
      const staffBookings = await Booking.find({ assignedStaffEmail: _req.user.email }).select('plan').lean()
      const planSlugs = [...new Set(staffBookings.map((b) => b.plan?.slug).filter(Boolean))]
      rows = planSlugs.length ? await Plan.find({ slug: { $in: planSlugs } }).sort({ createdAt: -1 }).lean() : []
    } else {
      rows = await Plan.find().sort({ createdAt: -1 }).lean()
    }
    return res.json(rows)
  } catch (error) {
    return next(error)
  }
}

export async function getAdminPlan(req, res, next) {
  try {
    const plan = await Plan.findById(req.params.id).lean()
    if (!plan) return res.status(404).json({ message: 'Plan not found' })
    return res.json(plan)
  } catch (error) {
    return next(error)
  }
}

export async function listAdminBookings(req, res, next) {
  try {
    const bookingFilter = getBookingFilter(req)
    const status = String(req.query.status || '').trim()
    const query = { ...bookingFilter }
    if (status) query.status = status

    const rows = await Booking.find(query)
      .sort({ createdAt: -1 })
      .populate('customer', 'name email phone')
      .lean()
    return res.json(rows)
  } catch (error) {
    return next(error)
  }
}

export async function listAdminPayments(req, res, next) {
  try {
    const bookingFilter = getBookingFilter(req)
    let paymentQuery = {}
    if (req.user?.role === 'staff') {
      const bookingIds = (await Booking.find(bookingFilter).select('_id').lean()).map((b) => b._id)
      if (!bookingIds.length) return res.json([])
      paymentQuery = { booking: { $in: bookingIds } }
    }

    const rows = await Payment.find(paymentQuery)
      .sort({ paymentDate: -1 })
      .populate('customer', 'name email')
      .populate('booking', 'referenceNumber')
      .lean()
    return res.json(rows)
  } catch (error) {
    return next(error)
  }
}

export async function listAdminInstallments(req, res, next) {
  try {
    const bookingFilter = getBookingFilter(req)
    const status = String(req.query.status || '').trim()

    let query = {}
    if (status) query.status = status

    if (req.user?.role === 'staff') {
      const bookingIds = (await Booking.find(bookingFilter).select('_id').lean()).map((b) => b._id)
      if (!bookingIds.length) return res.json([])
      query = { ...query, booking: { $in: bookingIds } }
    }

    const rows = await Installment.find(query)
      .sort({ dueDate: 1 })
      .populate('booking', 'referenceNumber')
      .populate('customer', 'name email')
      .lean()
    return res.json(rows)
  } catch (error) {
    return next(error)
  }
}

export async function listAdminInstallmentsByBooking(req, res, next) {
  try {
    const bookingFilter = getBookingFilter(req)
    const booking = await Booking.findOne({ _id: req.params.id, ...bookingFilter }).select('_id').lean()
    if (!booking) return res.status(404).json({ message: 'Booking not found' })

    const rows = await Installment.find({ booking: booking._id }).sort({ dueDate: 1 }).lean()
    return res.json(rows)
  } catch (error) {
    return next(error)
  }
}

export async function adminReportsSummary(req, res, next) {
  try {
    const bookingFilter = getBookingFilter(req)
    const bookings = await Booking.find(bookingFilter).lean()
    const bookingIds = bookings.map((b) => b._id)

    const totalBookedAmount = bookings.reduce((acc, b) => acc + (b.totalPlanAmount || 0), 0)
    const totalOutstanding = bookings.reduce((acc, b) => acc + (b.remainingBalance || 0), 0)

    const totalReceivedAgg = bookingIds.length
      ? await Payment.aggregate([
          { $match: { booking: { $in: bookingIds } } },
          { $group: { _id: null, total: { $sum: '$amount' } } },
        ])
      : []
    const totalReceived = totalReceivedAgg[0]?.total || 0

    const bookingsByStatusMap = bookings.reduce((acc, b) => {
      acc[b.status] = (acc[b.status] || 0) + 1
      return acc
    }, {})
    const bookingsByStatus = Object.entries(bookingsByStatusMap).map(([k, v]) => ({ _id: k, count: v }))

    const monthStart = new Date()
    monthStart.setDate(1)
    monthStart.setHours(0, 0, 0, 0)

    const paymentsThisMonth = bookingIds.length
      ? await Payment.countDocuments({ booking: { $in: bookingIds }, paymentDate: { $gte: monthStart } })
      : 0
    const receivedThisMonthAgg = bookingIds.length
      ? await Payment.aggregate([
          { $match: { booking: { $in: bookingIds }, paymentDate: { $gte: monthStart } } },
          { $group: { _id: null, total: { $sum: '$amount' } } },
        ])
      : []

    return res.json({
      totalBookedAmount,
      totalReceived,
      totalOutstanding,
      bookingsByStatus,
      paymentsThisMonth,
      receivedThisMonth: receivedThisMonthAgg[0]?.total || 0,
    })
  } catch (error) {
    return next(error)
  }
}
