import { createOrUpdateProfile, getProfileByUserId } from '../models/Profile.js'

/**
 * Save/update profile with onboarding data
 */
export async function saveProfile(req, res, next) {
  try {
    const userId = req.user.id
    const { display_name, avatar_url, bio, onboarding_data } = req.body

    // Validate onboarding_data is JSON if provided
    let parsedOnboarding = null
    if (onboarding_data) {
      if (typeof onboarding_data === 'string') {
        try {
          parsedOnboarding = JSON.parse(onboarding_data)
        } catch {
          return res.status(400).json({ message: 'Invalid onboarding_data format.' })
        }
      } else {
        parsedOnboarding = onboarding_data
      }
    }

    const profile = await createOrUpdateProfile(userId, {
      display_name,
      avatar_url,
      bio,
      onboarding_data: parsedOnboarding,
    })

    return res.json({ profile })
  } catch (error) {
    next(error)
  }
}

/**
 * Get current user's profile
 */
export async function getMyProfile(req, res, next) {
  try {
    const profile = await getProfileByUserId(req.user.id)
    if (!profile) {
      return res.json({ profile: null })
    }

    // Parse JSON fields
    const parsedProfile = {
      ...profile,
      onboarding_data: profile.onboarding_data
        ? typeof profile.onboarding_data === 'string'
          ? JSON.parse(profile.onboarding_data)
          : profile.onboarding_data
        : null,
    }

    return res.json({ profile: parsedProfile })
  } catch (error) {
    next(error)
  }
}
