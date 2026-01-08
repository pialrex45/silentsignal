import { createSignal, getSignalsByRecipient, markSignalAsRead } from '../models/Signal.js'
import { getUserById } from '../models/User.js'
import { validateUserId } from '../middlewares/validation.js'

/**
 * Share/send signal (mood card/signal)
 */
export async function shareSignal(req, res, next) {
  try {
    const senderId = req.user.id
    const { recipient_id, signal_type, signal_data, message_context } = req.body

    if (!recipient_id || !signal_type || !signal_data) {
      return res.status(400).json({ message: 'recipient_id, signal_type, and signal_data are required.' })
    }

    const check = validateUserId(recipient_id)
    if (!check.ok) {
      return res.status(400).json({ message: check.message })
    }

    // Validate signal_type
    if (!['look', 'sound', 'shape'].includes(signal_type)) {
      return res.status(400).json({ message: 'signal_type must be: look, sound, or shape.' })
    }

    // Verify recipient exists
    const recipient = await getUserById(check.userId)
    if (!recipient) {
      return res.status(404).json({ message: 'Recipient not found.' })
    }

    if (senderId === check.userId) {
      return res.status(400).json({ message: 'Cannot send signal to yourself.' })
    }

    const signalId = await createSignal({
      sender_id: senderId,
      recipient_id: check.userId,
      signal_type,
      signal_data,
      message_context,
    })

    return res.status(201).json({ signal_id: signalId, message: 'Signal sent successfully.' })
  } catch (error) {
    next(error)
  }
}

/**
 * Get inbox (received signals)
 */
export async function getInbox(req, res, next) {
  try {
    const recipientId = req.user.id
    const limit = parseInt(req.query.limit) || 20

    const signals = await getSignalsByRecipient(recipientId, limit)
    return res.json({ signals })
  } catch (error) {
    next(error)
  }
}

/**
 * Mark signal as read
 */
export async function markSignalRead(req, res, next) {
  try {
    const userId = req.user.id
    const signalId = parseInt(req.params.id)

    if (!signalId) {
      return res.status(400).json({ message: 'Signal ID is required.' })
    }

    await markSignalAsRead(signalId, userId)
    return res.json({ message: 'Signal marked as read.' })
  } catch (error) {
    next(error)
  }
}
