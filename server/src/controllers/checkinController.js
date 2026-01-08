import { createCheckin, getCheckinsByUserId } from '../models/Checkin.js'
import { analyzeImageForCheckin, analyzeMusicForCheckin, analyzePatternForCheckin } from '../services/gemini.js'
import { fileToBase64, deleteFile } from '../services/fileUpload.js'

/**
 * Camera check-in (accepts base64 image or file)
 */
export async function cameraCheckin(req, res, next) {
  try {
    const userId = req.user.id
    const { image_base64, location_hint, urgency_level } = req.body

    let base64Image = image_base64

    // Handle file upload if present
    if (req.file) {
      const filePath = req.file.path
      base64Image = fileToBase64(filePath)
      deleteFile(filePath) // Clean up after reading
    }

    if (!base64Image) {
      return res.status(400).json({ message: 'Image (base64 or file) is required.' })
    }

    // Remove data URL prefix if present
    base64Image = base64Image.replace(/^data:image\/\w+;base64,/, '')

    // Analyze with Gemini
    const analysis = await analyzeImageForCheckin(base64Image)

    // Determine status from analysis
    let status = 'safe'
    if (analysis.status === 'unsafe') {
      status = 'unsafe'
    } else if (analysis.status === 'caution') {
      status = 'pending' // Needs attention
    }

    // Create check-in with mood data
    const checkinId = await createCheckin({
      user_id: userId,
      responder_id: null,
      checkin_type: 'camera',
      status,
      urgency_level: urgency_level || (analysis.status === 'unsafe' ? 5 : 3),
      checkin_data: {
        mood: analysis.mood || 'neutral',
        detected_emotion: analysis.details?.emotion_detected || analysis.mood || 'neutral',
        analysis_result: analysis,
      },
      location_hint: location_hint || null,
      expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000),
    })

    return res.status(201).json({
      checkin_id: checkinId,
      status,
      analysis,
      message: 'Check-in recorded successfully.',
    })
  } catch (error) {
    next(error)
  }
}

/**
 * Music check-in (mood/genre chips)
 */
export async function musicCheckin(req, res, next) {
  try {
    const userId = req.user.id
    const { mood, genre, location_hint, urgency_level } = req.body

    if (!mood || !genre) {
      return res.status(400).json({ message: 'Mood and genre are required.' })
    }

    // Analyze with Gemini
    const analysis = await analyzeMusicForCheckin(mood, genre)

    // Determine status
    let status = 'safe'
    if (analysis.status === 'unsafe') {
      status = 'unsafe'
    } else if (analysis.status === 'caution') {
      status = 'pending'
    }

    // Create check-in
    const checkinId = await createCheckin({
      user_id: userId,
      responder_id: null,
      checkin_type: 'music',
      status,
      urgency_level: urgency_level || (analysis.status === 'unsafe' ? 5 : 3),
      checkin_data: {
        mood,
        genre,
        analysis_result: analysis,
      },
      location_hint: location_hint || null,
      expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000),
    })

    return res.status(201).json({
      checkin_id: checkinId,
      status,
      analysis,
      message: 'Check-in recorded successfully.',
    })
  } catch (error) {
    next(error)
  }
}

/**
 * Get recent check-ins
 */
export async function getRecentCheckins(req, res, next) {
  try {
    const userId = req.user.id
    const limit = parseInt(req.query.limit) || 7

    const checkins = await getCheckinsByUserId(userId, limit)
    return res.json({ checkins })
  } catch (error) {
    next(error)
  }
}
