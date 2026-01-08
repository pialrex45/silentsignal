import express from 'express'
import { shareSignal, getInbox, markSignalRead } from '../controllers/signalController.js'
import { requireAuth } from '../middlewares/auth.js'

const router = express.Router()

router.post('/share', requireAuth, shareSignal)
router.get('/inbox', requireAuth, getInbox)
router.put('/:id/read', requireAuth, markSignalRead)

export default router
