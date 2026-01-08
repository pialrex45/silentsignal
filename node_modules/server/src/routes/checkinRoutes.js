import express from 'express'
import { cameraCheckin, musicCheckin, getRecentCheckins } from '../controllers/checkinController.js'
import { requireAuth } from '../middlewares/auth.js'
import { upload } from '../services/fileUpload.js'

const router = express.Router()

router.post('/camera', requireAuth, upload.single('image'), cameraCheckin)
router.post('/music', requireAuth, musicCheckin)
router.get('/recent', requireAuth, getRecentCheckins)

export default router
