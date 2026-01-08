import { dbQuery } from '../db.js'

/**
 * Profile Model
 */
export async function getProfileByUserId(userId) {
  const rows = await dbQuery(
    'SELECT user_id, display_name, avatar_url, bio, onboarding_data, updated_at FROM user_profiles WHERE user_id = ? LIMIT 1',
    [userId]
  )
  return rows?.[0] || null
}

export async function createOrUpdateProfile(userId, profileData) {
  const { display_name, avatar_url, bio, onboarding_data } = profileData

  // Check if profile exists
  const existing = await getProfileByUserId(userId)

  if (existing) {
    // Update existing profile
    await dbQuery(
      `UPDATE user_profiles 
       SET display_name = ?, avatar_url = ?, bio = ?, onboarding_data = ?, updated_at = CURRENT_TIMESTAMP
       WHERE user_id = ?`,
      [display_name || null, avatar_url || null, bio || null, onboarding_data ? JSON.stringify(onboarding_data) : null, userId]
    )
  } else {
    // Create new profile
    await dbQuery(
      `INSERT INTO user_profiles (user_id, display_name, avatar_url, bio, onboarding_data)
       VALUES (?, ?, ?, ?, ?)`,
      [userId, display_name || null, avatar_url || null, bio || null, onboarding_data ? JSON.stringify(onboarding_data) : null]
    )
  }

  return await getProfileByUserId(userId)
}
