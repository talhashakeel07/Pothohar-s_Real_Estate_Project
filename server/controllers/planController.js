import mongoose from 'mongoose'
import Plan from '../models/Plan.js'

const publicVisibility = () => ({
  isActive: true,
  status: { $nin: ['inactive'] },
})

/** Shape plan for public catalogue/detail pages (fills gaps for legacy Mongo docs). */
function normalizePublicPlan(doc) {
  const p = { ...doc }
  const total = Math.max(Number(p.totalPrice) || 0, 0)
  const down =
    p.downPayment != null && p.downPayment !== ''
      ? Math.max(Number(p.downPayment) || 0, 0)
      : Math.round(total * 0.15)

  const financed = Math.max(total - down, 0)
  const monthlyDefault = financed > 0 ? Math.ceil(financed / 36) : 0
  const quarterlyDefault = financed > 0 ? Math.ceil(financed / 12) : 0

  const fallbackHighlights = [
    'Plot file aligned with developer master plan',
    'Installment roadmap reviewed at application stage',
    'Desk-supported documentation for serious buyers',
  ]

  return {
    ...p,
    plotSize: p.plotSize || 'Marla sizing on file',
    dimensions: p.dimensions || 'Survey & layout at booking desk',
    shortDescription:
      p.shortDescription ||
      `${p.title || 'Investment plan'} — Chakbali Road belt with desk-verified instalment scaffolding.`,
    downPayment: down,
    featuredBadge: p.featuredBadge || '',
    locationTitle: p.locationTitle || 'Haraka / Chakbali belt · Rawalpindi',
    fullDescription:
      p.fullDescription ||
      [
        `${p.title || 'This plan'} bundles a disciplined payment lane with Rawalpindi–Chakbali belt inventory discipline.`,
        'Exact plot assignment, surcharge lines, and schedule lock at formal booking after document review.',
      ].join('\n\n'),
    highlights: Array.isArray(p.highlights) && p.highlights.length ? p.highlights : fallbackHighlights,
    mapLocationText:
      p.mapLocationText ||
      'Sector pin / access note is supplied after preliminary verification — WhatsApp coordinates shared from the desk.',
    monthlyInstallmentAmount: Number(p.monthlyInstallmentAmount) || monthlyDefault,
    quarterlyInstallmentAmount: Number(p.quarterlyInstallmentAmount) || quarterlyDefault,
    possessionCharges:
      Number(p.possessionCharges) || (total ? Math.round(total * 0.05) : 0),
    transferCharges:
      Number(p.transferCharges) || (total ? Math.round(total * 0.025) : 0),
    totalPrice: total,
  }
}

export async function listPublicPlans(_req, res, next) {
  try {
    const rows = await Plan.find(publicVisibility()).sort({ createdAt: -1 }).lean()

    const shaped = rows.map(normalizePublicPlan)
    const availableFirst = [...shaped].sort((a, b) => {
      if (a.status === 'available' && b.status !== 'available') return -1
      if (a.status !== 'available' && b.status === 'available') return 1
      return 0
    })

    return res.json(availableFirst)
  } catch (err) {
    return next(err)
  }
}

export async function getPublicPlanBySlug(req, res, next) {
  try {
    const slug = String(req.params.slug || '').trim()
    if (!slug) return res.status(400).json({ message: 'Invalid slug' })

    const plan = await Plan.findOne({ slug, ...publicVisibility() }).lean()
    if (!plan) return res.status(404).json({ message: 'Plan not found' })

    return res.json(normalizePublicPlan(plan))
  } catch (err) {
    return next(err)
  }
}

export async function getPublicPlanById(req, res, next) {
  try {
    const id = req.params.id
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).json({ message: 'Plan not found' })
    }

    const plan = await Plan.findOne({ _id: id, ...publicVisibility() }).lean()
    if (!plan) return res.status(404).json({ message: 'Plan not found' })

    return res.json(normalizePublicPlan(plan))
  } catch (err) {
    return next(err)
  }
}
