import { Router } from 'express'
import {
  listPublicPlans,
  getPublicPlanBySlug,
  getPublicPlanById,
} from '../controllers/planController.js'

const router = Router()

router.get('/', listPublicPlans)
router.get('/slug/:slug', getPublicPlanBySlug)
router.get('/:id', getPublicPlanById)

export default router
