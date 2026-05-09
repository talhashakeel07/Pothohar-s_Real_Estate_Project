import 'dotenv/config'
import mongoose from 'mongoose'
import Booking from '../models/Booking.js'
import Plan from '../models/Plan.js'

async function run() {
  await mongoose.connect(process.env.MONGODB_URI)

  const bookings = await Booking.find({
    assignedStaffEmail: { $exists: true, $ne: '' },
  })
    .select('plan')
    .lean()

  for (const b of bookings) {
    const slug = b.plan?.slug
    if (!slug) continue
    await Plan.updateOne(
      { slug },
      {
        $set: {
          title: b.plan?.title || 'Team Plan',
          slug,
          status: 'available',
          isActive: true,
          isPublic: true,
          totalPrice: 1500000,
        },
      },
      { upsert: true },
    )
  }

  console.log('Staff-linked plans upserted')
  await mongoose.disconnect()
}

run().catch((error) => {
  console.error(error)
  process.exit(1)
})
