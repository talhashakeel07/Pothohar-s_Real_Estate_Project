import Payment from '../models/Payment.js'

export async function getMyPayments(req, res, next) {
  try {
    const query = { customer: req.user._id }
    if (req.query.bookingId) query.booking = req.query.bookingId

    const rows = await Payment.find(query).sort({ paymentDate: -1 }).lean()
    return res.json(rows)
  } catch (error) {
    return next(error)
  }
}
