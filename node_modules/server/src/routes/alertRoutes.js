import express from 'express'
import { createCheckinAlert, getMyAlerts } from '../controllers/alertController.js'
import { requireAuth } from '../middlewares/auth.js'

const router = express.Router()

router.post('/checkin', requireAuth, createCheckinAlert)
router.get('/mine', requireAuth, getMyAlerts)

export default router
