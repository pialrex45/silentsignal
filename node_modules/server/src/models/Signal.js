import { dbQuery } from '../db.js'

/**
 * Signal Model
 */
export async function createSignal(signalData) {
  const { sender_id, recipient_id, signal_type, signal_data, message_context } = signalData

  const result = await dbQuery(
    `INSERT INTO signals (sender_id, recipient_id, signal_type, signal_data, message_context)
     VALUES (?, ?, ?, ?, ?)`,
    [
      sender_id,
      recipient_id,
      signal_type,
      JSON.stringify(signal_data),
      message_context || null,
    ]
  )

  return result.insertId
}

export async function getSignalsByRecipient(recipientId, limit = 20) {
  const rows = await dbQuery(
    `SELECT s.id, s.sender_id, s.recipient_id, s.signal_type, s.signal_data, 
            s.message_context, s.is_read, s.read_at, s.created_at,
            u.email AS sender_email,
            p.display_name AS sender_name
     FROM signals s
     JOIN users u ON u.id = s.sender_id
     LEFT JOIN user_profiles p ON p.user_id = s.sender_id
     WHERE s.recipient_id = ?
     ORDER BY s.created_at DESC
     LIMIT ?`,
    [recipientId, limit]
  )

  return rows.map((row) => ({
    ...row,
    signal_data: typeof row.signal_data === 'string' ? JSON.parse(row.signal_data) : row.signal_data,
  }))
}

export async function markSignalAsRead(signalId, userId) {
  await dbQuery(
    `UPDATE signals 
     SET is_read = 1, read_at = CURRENT_TIMESTAMP
     WHERE id = ? AND recipient_id = ?`,
    [signalId, userId]
  )
}
