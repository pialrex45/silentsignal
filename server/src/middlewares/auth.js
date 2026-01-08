import { getTokenFromRequest, verifyToken } from '../auth.js'
import { getUserById } from '../models/User.js'

/**
 * JWT Authentication Middleware
 * Attaches user to req.user if valid token is present
 */
export async function requireAuth(req, res, next) {
  try {
    const token = getTokenFromRequest(req)
    if (!token) {
      return res.status(401).json({ message: 'Authentication required.' })
    }

    const payload = verifyToken(token)
    const user = await getUserById(payload.sub)
    
    if (!user) {
      return res.status(401).json({ message: 'Invalid token.' })
    }

    if (user.is_banned) {
      return res.status(403).json({ message: 'Account is banned.' })
    }

    req.user = user
    next()
  } catch (error) {
    return res.status(401).json({ message: 'Invalid token.' })
  }
}

/**
 * Optional auth - attaches user if token exists, but doesn't require it
 */
export async function optionalAuth(req, res, next) {
  try {
    const token = getTokenFromRequest(req)
    if (token) {
      const payload = verifyToken(token)
      const user = await getUserById(payload.sub)
      if (user && !user.is_banned) {
        req.user = user
      }
    }
    next()
  } catch {
    next()
  }
}
