import Installment from '../models/Installment.js'

export async function getMyInstallments(req, res, next) {
  try {
    const query = { customer: req.user._id }
    if (req.query.bookingId) query.booking = req.query.bookingId

    const rows = await Installment.find(query)
      .sort({ dueDate: 1 })
      .populate('booking', 'referenceNumber')
      .lean()

    return res.json(rows)
  } catch (error) {
    return next(error)
  }
}
