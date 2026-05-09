import 'dotenv/config'
import mongoose from 'mongoose'
import Staff from '../models/Staff.js'
import User from '../models/User.js'
import Booking from '../models/Booking.js'
import Installment from '../models/Installment.js'
import Payment from '../models/Payment.js'

async function ensureCustomer(name, email) {
  let user = await User.findOne({ email })
  if (!user) {
    user = await User.create({
      name,
      email,
      password: 'Customer1234',
      role: 'customer',
    })
  }
  return user
}

async function run() {
  await mongoose.connect(process.env.MONGODB_URI)

  const staffList = await Staff.find().sort({ email: 1 }).lean()
  if (staffList.length === 0) {
    throw new Error('No staff users found. Please create staff accounts first.')
  }

  for (let i = 0; i < staffList.length; i += 1) {
    const staff = staffList[i]
    const customer = await ensureCustomer(`Client ${i + 1}`, `client${i + 1}@demovex.com`)
    const ref = `PRM-STAFF-${String(i + 1).padStart(3, '0')}`

    const total = 1000000 + i * 150000
    const paid = 150000 + i * 10000

    const booking = await Booking.findOneAndUpdate(
      { referenceNumber: ref },
      {
        $set: {
          customer: customer._id,
          referenceNumber: ref,
          status: i % 2 === 0 ? 'active' : 'under_review',
          plan: { title: `${3 + i} Marla - Team Allocation`, slug: `team-${i + 1}` },
          totalPlanAmount: total,
          totalPaidSoFar: paid,
          remainingBalance: total - paid,
          paymentPreference: 'monthly',
          assignedStaffEmail: staff.email,
          adminRemarks: `Assigned to ${staff.email}`,
        },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    )

    await Installment.deleteMany({ booking: booking._id })
    await Payment.deleteMany({ booking: booking._id })

    const now = new Date()
    const due1 = new Date(now)
    due1.setDate(due1.getDate() + 10 + i)
    const due2 = new Date(now)
    due2.setDate(due2.getDate() + 40 + i)

    await Installment.insertMany([
      {
        booking: booking._id,
        customer: customer._id,
        installmentType: 'monthly',
        installmentNumber: 1,
        dueDate: due1,
        amount: 20000,
        paidAmount: 5000,
        status: 'partial',
      },
      {
        booking: booking._id,
        customer: customer._id,
        installmentType: 'monthly',
        installmentNumber: 2,
        dueDate: due2,
        amount: 20000,
        paidAmount: 0,
        status: 'pending',
      },
    ])

    await Payment.create({
      booking: booking._id,
      customer: customer._id,
      amount: 5000,
      paymentDate: now,
      paymentMethod: 'online',
      referenceNumber: `TXN-STAFF-${i + 1}`,
      notes: `Initial payment handled by ${staff.email}`,
    })
  }

  console.log(`Seeded staff-wise dashboard data for ${staffList.length} staff users`)
  await mongoose.disconnect()
}

run().catch((error) => {
  console.error(error)
  process.exit(1)
})
