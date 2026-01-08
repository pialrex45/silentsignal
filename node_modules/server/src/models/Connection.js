import { dbQuery } from '../db.js'

/**
 * Connection Model
 */
export async function createConnection(requesterId, addresseeId, data = {}) {
  const { nickname, trust_level, is_emergency_contact, notes } = data

  const result = await dbQuery(
    `INSERT INTO connections 
     (requester_id, addressee_id, status, nickname, trust_level, is_emergency_contact, notes)
     VALUES (?, ?, 'pending', ?, ?, ?, ?)`,
    [
      requesterId,
      addresseeId,
      nickname || null,
      trust_level || 5,
      is_emergency_contact ? 1 : 0,
      notes || null,
    ]
  )

  return result.insertId
}

export async function acceptConnection(connectionId, userId) {
  await dbQuery(
    `UPDATE connections 
     SET status = 'accepted', updated_at = CURRENT_TIMESTAMP
     WHERE id = ? AND addressee_id = ?`,
    [connectionId, userId]
  )
}

export async function getConnectionsByUserId(userId) {
  const rows = await dbQuery(
    `SELECT c.id, c.requester_id, c.addressee_id, c.status, c.nickname, c.trust_level, 
            c.is_emergency_contact, c.notes, c.created_at, c.updated_at,
            CASE 
              WHEN c.requester_id = ? THEN u2.id
              ELSE u1.id
            END AS other_user_id,
            CASE 
              WHEN c.requester_id = ? THEN u2.email
              ELSE u1.email
            END AS other_user_email,
            CASE 
              WHEN c.requester_id = ? THEN p2.display_name
              ELSE p1.display_name
            END AS other_user_name
     FROM connections c
     LEFT JOIN users u1 ON u1.id = c.requester_id
     LEFT JOIN users u2 ON u2.id = c.addressee_id
     LEFT JOIN user_profiles p1 ON p1.user_id = c.requester_id
     LEFT JOIN user_profiles p2 ON p2.user_id = c.addressee_id
     WHERE c.requester_id = ? OR c.addressee_id = ?
     ORDER BY c.updated_at DESC`,
    [userId, userId, userId, userId, userId]
  )

  return rows
}

export async function getConnectionById(connectionId) {
  const rows = await dbQuery(
    'SELECT * FROM connections WHERE id = ? LIMIT 1',
    [connectionId]
  )
  return rows[0] || null
}

export async function findConnectionBetweenUsers(userId1, userId2) {
  const rows = await dbQuery(
    `SELECT * FROM connections 
     WHERE (requester_id = ? AND addressee_id = ?) OR (requester_id = ? AND addressee_id = ?)
     LIMIT 1`,
    [userId1, userId2, userId2, userId1]
  )
  return rows[0] || null
}
