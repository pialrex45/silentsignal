import { createAlert, getAlertsByUserId } from '../models/Alert.js'

/**
 * Create covert check-in alert (green/yellow/red)
 */
export async function createCheckinAlert(req, res, next) {
  try {
    const userId = req.user.id
    const { severity, title, message, metadata, expires_at } = req.body

    if (!severity || !['green', 'yellow', 'red'].includes(severity)) {
      return res.status(400).json({ message: 'severity must be: green, yellow, or red.' })
    }

    if (!title) {
      return res.status(400).json({ message: 'title is required.' })
    }

    const alertId = await createAlert({
      user_id: userId,
      severity,
      title,
      message,
      metadata,
      expires_at: expires_at ? new Date(expires_at) : null,
    })

    return res.status(201).json({ alert_id: alertId, message: 'Alert created successfully.' })
  } catch (error) {
    next(error)
  }
}

/**
 * Get user's alerts
 */
export async function getMyAlerts(req, res, next) {
  try {
    const userId = req.user.id
    const includeExpired = req.query.include_expired === 'true'

    const alerts = await getAlertsByUserId(userId, includeExpired)
    return res.json({ alerts })
  } catch (error) {
    next(error)
  }
}
