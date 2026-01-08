import { getResources } from '../models/Resource.js'

/**
 * Get support resources
 */
export async function getResourcesList(req, res, next) {
  try {
    const userId = req.user?.id || null
    const resources = await getResources(userId)
    return res.json({ resources })
  } catch (error) {
    next(error)
  }
}
