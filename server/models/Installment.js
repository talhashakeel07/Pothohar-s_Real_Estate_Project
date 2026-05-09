import mongoose from 'mongoose'

const installmentSchema = new mongoose.Schema(
  {
    booking: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking', required: true },
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    installmentType: {
      type: String,
      enum: ['down_payment', 'monthly', 'quarterly'],
      default: 'monthly',
    },
    installmentNumber: { type: Number, default: null },
    dueDate: { type: Date, required: true },
    amount: { type: Number, required: true, default: 0 },
    paidAmount: { type: Number, required: true, default: 0 },
    status: {
      type: String,
      enum: ['pending', 'partial', 'paid', 'overdue'],
      default: 'pending',
    },
  },
  { timestamps: true },
)

const Installment = mongoose.model('Installment', installmentSchema)
export default Installment
