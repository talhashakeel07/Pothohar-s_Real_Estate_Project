import mongoose from 'mongoose'

const bookingSchema = new mongoose.Schema(
  {
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    referenceNumber: { type: String, required: true, unique: true, trim: true },
    status: {
      type: String,
      enum: ['pending', 'under_review', 'approved', 'active', 'cancelled'],
      default: 'under_review',
    },
    plan: {
      title: { type: String, required: true },
      slug: { type: String, default: '' },
    },
    totalPlanAmount: { type: Number, required: true, default: 0 },
    totalPaidSoFar: { type: Number, required: true, default: 0 },
    remainingBalance: { type: Number, required: true, default: 0 },
    paymentPreference: { type: String, enum: ['monthly', 'quarterly'], default: 'monthly' },
    assignedStaffEmail: { type: String, default: '', lowercase: true, trim: true },
    adminRemarks: { type: String, default: '' },
    customerUpdates: [
      {
        message: { type: String, required: true },
        visibleToCustomer: { type: Boolean, default: true },
        createdAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true },
)

const Booking = mongoose.model('Booking', bookingSchema)
export default Booking
