import 'dotenv/config'
import mongoose from 'mongoose'
import User from '../models/User.js'
import Plan from '../models/Plan.js'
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

  const u1 = await ensureCustomer('Ahmad Khan', 'ahmad.customer@example.com')
  const u2 = await ensureCustomer('Sara Malik', 'sara.customer@example.com')

  await Plan.updateOne(
    { slug: '3-marla-exec' },
    { $set: { title: '3 Marla - Executive Plot', slug: '3-marla-exec', status: 'available', isActive: true, totalPrice: 1090000 } },
    { upsert: true },
  )
  await Plan.updateOne(
    { slug: '5-marla-growth' },
    { $set: { title: '5 Marla - Growth Plot', slug: '5-marla-growth', status: 'available', isActive: true, totalPrice: 1800000 } },
    { upsert: true },
  )

  const b1 = await Booking.findOneAndUpdate(
    { referenceNumber: 'PRM-ADMIN-DEMO-001' },
    {
      $set: {
        customer: u1._id,
        status: 'under_review',
        plan: { title: '3 Marla - Executive Plot', slug: '3-marla-exec' },
        totalPlanAmount: 1090000,
        totalPaidSoFar: 50000,
        remainingBalance: 1040000,
        paymentPreference: 'monthly',
        adminRemarks: 'Documents verification pending.',
      },
    },
    { upsert: true, new: true, setDefaultsOnInsert: true },
  )

  const b2 = await Booking.findOneAndUpdate(
    { referenceNumber: 'PRM-ADMIN-DEMO-002' },
    {
      $set: {
        customer: u2._id,
        status: 'active',
        plan: { title: '5 Marla - Growth Plot', slug: '5-marla-growth' },
        totalPlanAmount: 1800000,
        totalPaidSoFar: 455000,
        remainingBalance: 1345000,
        paymentPreference: 'monthly',
        adminRemarks: 'Active booking with running installment plan.',
      },
    },
    { upsert: true, new: true, setDefaultsOnInsert: true },
  )

  await Installment.deleteMany({ booking: { $in: [b1._id, b2._id] } })
  await Payment.deleteMany({ booking: { $in: [b1._id, b2._id] } })

  const now = new Date()
  const in15 = new Date(now)
  in15.setDate(in15.getDate() + 15)
  const in40 = new Date(now)
  in40.setDate(in40.getDate() + 40)
  const past7 = new Date(now)
  past7.setDate(past7.getDate() - 7)

  await Installment.insertMany([
    { booking: b1._id, customer: u1._id, installmentType: 'monthly', installmentNumber: 1, dueDate: in15, amount: 20000, paidAmount: 0, status: 'pending' },
    { booking: b1._id, customer: u1._id, installmentType: 'monthly', installmentNumber: 2, dueDate: in40, amount: 20000, paidAmount: 0, status: 'pending' },
    { booking: b2._id, customer: u2._id, installmentType: 'down_payment', installmentNumber: null, dueDate: past7, amount: 450000, paidAmount: 450000, status: 'paid' },
    { booking: b2._id, customer: u2._id, installmentType: 'monthly', installmentNumber: 1, dueDate: past7, amount: 25000, paidAmount: 5000, status: 'overdue' },
  ])

  await Payment.insertMany([
    { booking: b2._id, customer: u2._id, amount: 450000, paymentDate: past7, paymentMethod: 'bank_transfer', referenceNumber: 'ADMIN-TXN-001', notes: 'Down payment received' },
    { booking: b2._id, customer: u2._id, amount: 5000, paymentDate: now, paymentMethod: 'online', referenceNumber: 'ADMIN-TXN-002', notes: 'Partial monthly payment' },
  ])

  console.log('Admin dashboard demo data inserted successfully')
  await mongoose.disconnect()
}

run().catch((error) => {
  console.error(error)
  process.exit(1)
})
