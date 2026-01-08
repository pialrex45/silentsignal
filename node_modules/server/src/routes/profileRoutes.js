import express from 'express'
import { saveProfile, getMyProfile } from '../controllers/profileController.js'
import { requireAuth } from '../middlewares/auth.js'

const router = express.Router()

router.post('/', requireAuth, saveProfile)
router.get('/me', requireAuth, getMyProfile)

export default router
