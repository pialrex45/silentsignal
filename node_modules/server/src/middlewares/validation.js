/**
 * Input Validation Helpers
 */

export function validateEmail(email) {
  if (!email || typeof email !== 'string') {
    return { ok: false, message: 'Email is required.' }
  }
  const normalized = email.trim().toLowerCase()
  if (!normalized.includes('@') || normalized.length < 5) {
    return { ok: false, message: 'Invalid email format.' }
  }
  return { ok: true, email: normalized }
}

export function validatePassword(password) {
  if (!password || typeof password !== 'string') {
    return { ok: false, message: 'Password is required.' }
  }
  if (password.length < 8) {
    return { ok: false, message: 'Password must be at least 8 characters.' }
  }
  return { ok: true, password }
}

export function validateCredentials({ email, password }) {
  const emailCheck = validateEmail(email)
  if (!emailCheck.ok) return emailCheck

  const passwordCheck = validatePassword(password)
  if (!passwordCheck.ok) return passwordCheck

  return { ok: true, email: emailCheck.email, password: passwordCheck.password }
}

export function validateUserId(userId) {
  const id = Number(userId)
  if (!id || isNaN(id) || id <= 0) {
    return { ok: false, message: 'Invalid user ID.' }
  }
  return { ok: true, userId: id }
}

export function validateLimit(limit) {
  const num = Number(limit)
  if (isNaN(num) || num < 1) return 10
  if (num > 100) return 100
  return num
}

export function validateJSON(jsonString) {
  try {
    return { ok: true, data: JSON.parse(jsonString) }
  } catch {
    return { ok: false, message: 'Invalid JSON format.' }
  }
}
