import express from 'express'
import { requestConnection, acceptConnectionRequest, getConnections } from '../controllers/connectionController.js'
import { requireAuth } from '../middlewares/auth.js'

const router = express.Router()

router.post('/request', requireAuth, requestConnection)
router.post('/accept', requireAuth, acceptConnectionRequest)
router.get('/', requireAuth, getConnections)

export default router
