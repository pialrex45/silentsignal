import { createConnection, acceptConnection, getConnectionsByUserId, findConnectionBetweenUsers } from '../models/Connection.js'
import { getUserByEmail, getUserById } from '../models/User.js'
import { validateEmail, validateUserId } from '../middlewares/validation.js'

/**
 * Request connection with another user
 */
export async function requestConnection(req, res, next) {
  try {
    const requesterId = req.user.id
    const { email, user_id, nickname, trust_level, is_emergency_contact, notes } = req.body

    let addresseeId = null

    if (user_id) {
      const check = validateUserId(user_id)
      if (!check.ok) {
        return res.status(400).json({ message: check.message })
      }
      addresseeId = check.userId
    } else if (email) {
      const check = validateEmail(email)
      if (!check.ok) {
        return res.status(400).json({ message: check.message })
      }
      const user = await getUserByEmail(check.email)
      if (!user) {
        return res.status(404).json({ message: 'User not found.' })
      }
      addresseeId = user.id
    } else {
      return res.status(400).json({ message: 'Either email or user_id is required.' })
    }

    if (requesterId === addresseeId) {
      return res.status(400).json({ message: 'Cannot connect with yourself.' })
    }

    // Check if connection already exists
    const existing = await findConnectionBetweenUsers(requesterId, addresseeId)
    if (existing) {
      return res.status(409).json({ message: 'Connection already exists.' })
    }

    const connectionId = await createConnection(requesterId, addresseeId, {
      nickname,
      trust_level,
      is_emergency_contact,
      notes,
    })

    return res.status(201).json({ connection_id: connectionId, message: 'Connection request sent.' })
  } catch (error) {
    next(error)
  }
}

/**
 * Accept connection request
 */
export async function acceptConnectionRequest(req, res, next) {
  try {
    const userId = req.user.id
    const { connection_id } = req.body

    if (!connection_id) {
      return res.status(400).json({ message: 'connection_id is required.' })
    }

    await acceptConnection(connection_id, userId)
    return res.json({ message: 'Connection accepted.' })
  } catch (error) {
    next(error)
  }
}

/**
 * Get user's connections
 */
export async function getConnections(req, res, next) {
  try {
    const userId = req.user.id
    const connections = await getConnectionsByUserId(userId)
    return res.json({ connections })
  } catch (error) {
    next(error)
  }
}
