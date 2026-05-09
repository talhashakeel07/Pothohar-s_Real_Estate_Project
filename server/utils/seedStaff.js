import 'dotenv/config'
import mongoose from 'mongoose'
import Staff from '../models/Staff.js'

async function run() {
  await mongoose.connect(process.env.MONGODB_URI)

  const email = 'admin@demovex.com'
  const password = process.env.STAFF_SEED_PASSWORD || 'Admin12345!'

  const existing = await Staff.findOne({ email })
  if (existing) {
    existing.password = password
    existing.role = 'admin'
    await existing.save()
    console.log('Staff admin updated:', email)
  } else {
    await Staff.create({
      email,
      password,
      role: 'admin',
    })
    console.log('Staff admin created:', email)
  }

  await mongoose.disconnect()
}

run().catch((error) => {
  console.error(error)
  process.exit(1)
})
