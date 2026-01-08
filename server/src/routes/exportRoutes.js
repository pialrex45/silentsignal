import express from 'express'
import { exportWeekCSV } from '../controllers/exportController.js'
import { requireAuth } from '../middlewares/auth.js'

const router = express.Router()

router.get('/week.csv', requireAuth, exportWeekCSV)

export default router
