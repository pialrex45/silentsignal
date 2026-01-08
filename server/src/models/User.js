import { dbQuery } from '../db.js'

/**
 * User Model
 */
export async function getUserById(userId) {
  const rows = await dbQuery(
    'SELECT id, email, account_type, created_at, is_banned FROM users WHERE id = ? LIMIT 1',
    [userId]
  )
  return rows?.[0] || null
}

export async function getUserByEmail(email) {
  const rows = await dbQuery(
    'SELECT id, email, password_hash, account_type, created_at, is_banned FROM users WHERE email = ? LIMIT 1',
    [email]
  )
  return rows?.[0] || null
}

export async function createUser(email, passwordHash, accountType = 'USER') {
  // Validate account type
  const validTypes = ['USER', 'ORG']
  const normalizedType = (accountType || 'USER').toUpperCase()
  if (!validTypes.includes(normalizedType)) {
    throw new Error('Invalid account type. Must be USER or ORG.')
  }
  
  const result = await dbQuery(
    'INSERT INTO users (email, password_hash, account_type) VALUES (?, ?, ?)',
    [email, passwordHash, normalizedType]
  )
  return result.insertId
}

export async function getUserRoles(userId) {
  const rows = await dbQuery(
    'SELECT r.name FROM user_roles ur JOIN roles r ON ur.role_id = r.id WHERE ur.user_id = ?',
    [userId]
  )
  return rows.map((r) => r.name)
}
