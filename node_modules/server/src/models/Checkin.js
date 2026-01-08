import { dbQuery } from '../db.js'

/**
 * Checkin Model
 */
export async function createCheckin(checkinData) {
  const {
    user_id,
    responder_id,
    checkin_type,
    status,
    urgency_level,
    checkin_data,
    location_hint,
    expires_at,
  } = checkinData

  const result = await dbQuery(
    `INSERT INTO checkins 
     (user_id, responder_id, checkin_type, status, urgency_level, checkin_data, location_hint, expires_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      user_id,
      responder_id || null,
      checkin_type,
      status || 'pending',
      urgency_level || 3,
      JSON.stringify(checkin_data || {}),
      location_hint || null,
      expires_at || new Date(Date.now() + 24 * 60 * 60 * 1000), // Default 24h expiry
    ]
  )

  return result.insertId
}

export async function getCheckinsByUserId(userId, limit = 10) {
  const rows = await dbQuery(
    `SELECT id, user_id, responder_id, checkin_type, status, urgency_level, 
            checkin_data, location_hint, response_note, responded_at, expires_at, created_at
     FROM checkins 
     WHERE user_id = ? OR responder_id = ?
     ORDER BY created_at DESC
     LIMIT ?`,
    [userId, userId, limit]
  )

  return rows.map((row) => ({
    ...row,
    checkin_data: typeof row.checkin_data === 'string' ? JSON.parse(row.checkin_data) : row.checkin_data,
  }))
}

export async function getCheckinById(checkinId) {
  const rows = await dbQuery(
    `SELECT id, user_id, responder_id, checkin_type, status, urgency_level,
            checkin_data, location_hint, response_note, responded_at, expires_at, created_at
     FROM checkins WHERE id = ? LIMIT 1`,
    [checkinId]
  )

  if (!rows[0]) return null

  return {
    ...rows[0],
    checkin_data: typeof rows[0].checkin_data === 'string' ? JSON.parse(rows[0].checkin_data) : rows[0].checkin_data,
  }
}

export async function updateCheckinStatus(checkinId, status, responseNote = null) {
  await dbQuery(
    `UPDATE checkins 
     SET status = ?, response_note = ?, responded_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP
     WHERE id = ?`,
    [status, responseNote, checkinId]
  )
}
