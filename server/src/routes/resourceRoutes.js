import express from 'express'
import { getResourcesList } from '../controllers/resourceController.js'
import { optionalAuth } from '../middlewares/auth.js'

const router = express.Router()

router.get('/', optionalAuth, getResourcesList)

export default router
