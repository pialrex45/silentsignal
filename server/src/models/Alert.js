import { dbQuery } from '../db.js'

/**
 * Alert Model
 */
export async function createAlert(alertData) {
  const { user_id, severity, title, message, metadata, expires_at } = alertData

  const result = await dbQuery(
    `INSERT INTO alerts (user_id, severity, title, message, metadata, expires_at)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [
      user_id,
      severity,
      title,
      message || null,
      metadata ? JSON.stringify(metadata) : null,
      expires_at || null,
    ]
  )

  return result.insertId
}

export async function getAlertsByUserId(userId, includeExpired = false) {
  let query = `SELECT id, user_id, severity, title, message, metadata, 
                      is_acknowledged, acknowledged_at, expires_at, created_at, updated_at
               FROM alerts 
               WHERE user_id = ?`

  const params = [userId]

  if (!includeExpired) {
    query += ' AND (expires_at IS NULL OR expires_at > NOW())'
  }

  query += ' ORDER BY created_at DESC'

  const rows = await dbQuery(query, params)

  return rows.map((row) => ({
    ...row,
    metadata: row.metadata ? (typeof row.metadata === 'string' ? JSON.parse(row.metadata) : row.metadata) : null,
  }))
}

export async function acknowledgeAlert(alertId, userId) {
  await dbQuery(
    `UPDATE alerts 
     SET is_acknowledged = 1, acknowledged_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP
     WHERE id = ? AND user_id = ?`,
    [alertId, userId]
  )
}
