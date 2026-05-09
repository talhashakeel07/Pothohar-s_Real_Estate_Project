import mongoose from 'mongoose'

const paymentSchema = new mongoose.Schema(
  {
    booking: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking', required: true },
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    amount: { type: Number, required: true, default: 0 },
    paymentDate: { type: Date, required: true, default: Date.now },
    paymentMethod: { type: String, default: 'bank_transfer' },
    referenceNumber: { type: String, default: '' },
    notes: { type: String, default: '' },
  },
  { timestamps: true },
)

const Payment = mongoose.model('Payment', paymentSchema)
export default Payment
