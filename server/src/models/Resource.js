import { dbQuery } from '../db.js'

/**
 * Resource Model
 */
export async function getResources(userId = null) {
  let query = `SELECT id, user_id, title, description, resource_type, 
                      contact_info, is_active, priority, created_at, updated_at
               FROM resources 
               WHERE is_active = 1`

  const params = []

  if (userId) {
    query += ' AND (user_id IS NULL OR user_id = ?)'
    params.push(userId)
  } else {
    query += ' AND user_id IS NULL'
  }

  query += ' ORDER BY priority DESC, created_at DESC'

  const rows = await dbQuery(query, params)

  return rows.map((row) => ({
    ...row,
    contact_info: row.contact_info ? (typeof row.contact_info === 'string' ? JSON.parse(row.contact_info) : row.contact_info) : null,
  }))
}
