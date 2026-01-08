import bcrypt from 'bcryptjs'
import { validateCredentials } from '../middlewares/validation.js'
import { getUserByEmail, createUser, getUserById, getUserRoles } from '../models/User.js'
import { createOrUpdateProfile } from '../models/Profile.js'
import { getProfileByUserId } from '../models/Profile.js'
import { saveBase64Image } from '../services/fileUpload.js'
import { signToken, setAuthCookie, clearAuthCookie } from '../auth.js'

/**
 * Register new user
 */
export async function register(req, res, next) {
  try {
    const {
      email,
      password,
      confirm_password,
      first_name,
      last_name,
      phone,
      date_of_birth,
      address,
      avatar_url,
      avatar_image,
      account_type,
    } = req.body || {}

    // Validate credentials
    const check = validateCredentials({ email, password })
    if (!check.ok) {
      return res.status(400).json({ message: check.message })
    }

    // Validate confirm password
    if (password !== confirm_password) {
      return res.status(400).json({ message: 'Passwords do not match.' })
    }

    // Validate required fields
    if (!first_name || !last_name) {
      return res.status(400).json({ message: 'First name and last name are required.' })
    }

    // Validate account type
    const validAccountTypes = ['USER', 'ORG']
    const normalizedAccountType = (account_type || 'USER').toUpperCase()
    if (!validAccountTypes.includes(normalizedAccountType)) {
      return res.status(400).json({ message: 'Invalid account type. Choose Individual User or Organization.' })
    }

    if (avatar_url && typeof avatar_url === 'string' && avatar_url.length > 2048) {
      return res.status(400).json({ message: 'Avatar URL is too long.' })
    }

    // If avatar_image (base64) is provided, save to uploads and override avatar_url
    let finalAvatarUrl = avatar_url || null
    if (!finalAvatarUrl && avatar_image) {
      const saved = saveBase64Image(avatar_image, { prefix: 'avatar' })
      if (!saved) {
        return res.status(400).json({ message: 'Invalid avatar image.' })
      }
      finalAvatarUrl = saved
    }

    const passwordHash = await bcrypt.hash(check.password, 10)
    const userId = await createUser(check.email, passwordHash, normalizedAccountType)

    // Create profile with additional information
    const displayName = `${first_name} ${last_name}`.trim()
    const contactInfo = phone ? { phone } : null

    await createOrUpdateProfile(userId, {
      display_name: displayName,
      bio: null,
      avatar_url: finalAvatarUrl,
      onboarding_data: {
        first_name,
        last_name,
        phone,
        date_of_birth,
        address,
        contact_info: contactInfo,
      },
    })

    const user = await getUserById(userId)

    return res.status(201).json({ 
      user: {
        ...user,
        account_type: normalizedAccountType,
      }, 
      message: 'Account created. Please login.',
      redirect: normalizedAccountType === 'ORG' ? '/org/dashboard' : '/dashboard'
    })
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'Email already exists.' })
    }
    next(error)
  }
}

/**
 * Login user
 */
export async function login(req, res, next) {
  try {
    const { email, password } = req.body

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' })
    }

    const normalizedEmail = email.trim().toLowerCase()
    const userRow = await getUserByEmail(normalizedEmail)

    if (!userRow) {
      return res.status(401).json({ message: 'Invalid credentials.' })
    }

    if (userRow.is_banned) {
      return res.status(403).json({ message: 'Account is banned.' })
    }

    const ok = await bcrypt.compare(password, userRow.password_hash)
    if (!ok) {
      return res.status(401).json({ message: 'Invalid credentials.' })
    }

    const user = { id: userRow.id, email: userRow.email, account_type: userRow.account_type, created_at: userRow.created_at }
    const token = signToken({ sub: user.id })
    setAuthCookie(res, token)

    const roles = await getUserRoles(user.id)
    const profile = await getProfileByUserId(user.id)
    return res.json({
      user: {
        ...user,
        roles,
        display_name: profile?.display_name || null,
        avatar_url: profile?.avatar_url || null,
      },
      redirect: userRow.account_type === 'ORG' ? '/org/dashboard' : '/dashboard'
    })
  } catch (error) {
    next(error)
  }
}

/**
 * Get current user
 */
export async function getMe(req, res, next) {
  try {
    const roles = await getUserRoles(req.user.id)
    const profile = await getProfileByUserId(req.user.id)
    return res.json({
      user: {
        ...req.user,
        roles,
        display_name: profile?.display_name || null,
        avatar_url: profile?.avatar_url || null,
      },
      redirect: req.user.account_type === 'ORG' ? '/org/dashboard' : '/dashboard'
    })
  } catch (error) {
    next(error)
  }
}

/**
 * Logout user
 */
export function logout(req, res) {
  clearAuthCookie(res)
  res.json({ ok: true })
}
