import Booking from '../models/Booking.js'

function makeReference() {
  return `PRM-${Date.now().toString(36).toUpperCase()}`
}

export async function createBooking(req, res, next) {
  try {
    const {
      paymentPreference = 'monthly',
      fullName = '',
      customerNotes = '',
      planId = '',
      city = '',
    } = req.body

    const amount = 1800000
    const booking = await Booking.create({
      customer: req.user._id,
      referenceNumber: makeReference(),
      status: 'under_review',
      plan: {
        title: planId ? `Plan ${planId}` : '5 Marla - Growth Plot',
        slug: '',
      },
      totalPlanAmount: amount,
      totalPaidSoFar: 0,
      remainingBalance: amount,
      paymentPreference,
      adminRemarks: city ? `Application received for ${city}` : 'Application received. Verification in progress.',
      customerUpdates: [
        {
          message: `Thanks ${fullName || req.user.name}. Your application is submitted and under review.`,
          visibleToCustomer: true,
        },
        ...(customerNotes
          ? [
              {
                message: `Customer note: ${customerNotes}`,
                visibleToCustomer: true,
              },
            ]
          : []),
      ],
    })

    return res.status(201).json(booking)
  } catch (error) {
    return next(error)
  }
}

export async function getMyBookings(req, res, next) {
  try {
    const rows = await Booking.find({ customer: req.user._id }).sort({ createdAt: -1 }).lean()
    return res.json(rows)
  } catch (error) {
    return next(error)
  }
}

export async function getMyBookingById(req, res, next) {
  try {
    const isStaff = req.user?.role === 'staff'
    const isAdmin = req.user?.role === 'admin'
    let query = { _id: req.params.id, customer: req.user._id }

    if (isAdmin) {
      query = { _id: req.params.id }
    } else if (isStaff) {
      query = { _id: req.params.id, assignedStaffEmail: req.user.email }
    }

    const booking = await Booking.findOne(query).populate('customer', 'name email phone').lean()
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' })
    }
    return res.json(booking)
  } catch (error) {
    return next(error)
  }
}
