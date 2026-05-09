import mongoose from 'mongoose'

const planSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true },
    status: { type: String, enum: ['available', 'inactive'], default: 'available' },
    isActive: { type: Boolean, default: true },
    totalPrice: { type: Number, default: 0 },
    /** Optional marketing / catalogue fields (public API fills defaults when missing). */
    featuredBadge: { type: String, trim: true, default: '' },
    plotSize: { type: String, trim: true, default: '' },
    dimensions: { type: String, trim: true, default: '' },
    shortDescription: { type: String, trim: true, default: '' },
    downPayment: { type: Number },
    fullDescription: { type: String, default: '' },
    locationTitle: { type: String, trim: true, default: '' },
    highlights: [{ type: String, trim: true }],
    mapLocationText: { type: String, default: '' },
    monthlyInstallmentAmount: { type: Number },
    quarterlyInstallmentAmount: { type: Number },
    possessionCharges: { type: Number },
    transferCharges: { type: Number },
  },
  { timestamps: true },
)

const Plan = mongoose.model('Plan', planSchema)
export default Plan
