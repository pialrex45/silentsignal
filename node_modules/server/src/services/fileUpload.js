import multer from 'multer'
import path from 'path'
import { fileURLToPath } from 'url'
import fs from 'fs'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, '../../uploads')
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true })
}

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir)
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9)
    cb(null, `checkin-${uniqueSuffix}${path.extname(file.originalname)}`)
  },
})

export const upload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB max
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|webp/
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase())
    const mimetype = allowedTypes.test(file.mimetype)

    if (extname && mimetype) {
      cb(null, true)
    } else {
      cb(new Error('Only image files are allowed'))
    }
  },
})

/**
 * Convert file to base64
 */
export function fileToBase64(filePath) {
  try {
    const fileBuffer = fs.readFileSync(filePath)
    return fileBuffer.toString('base64')
  } catch (error) {
    console.error('Error reading file:', error)
    return null
  }
}

/**
 * Delete file
 */
export function deleteFile(filePath) {
  try {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath)
    }
  } catch (error) {
    console.error('Error deleting file:', error)
  }
}

/**
 * Save a base64 data URL image to uploads directory.
 * Returns web path like "/uploads/<filename>" or null on failure.
 */
export function saveBase64Image(dataUrl, { prefix = 'avatar' } = {}) {
  try {
    if (!dataUrl || typeof dataUrl !== 'string') return null
    const match = dataUrl.match(/^data:(image\/(png|jpeg|jpg|webp));base64,(.+)$/i)
    if (!match) return null
    const mime = match[1]
    const ext = mime.includes('png') ? '.png' : mime.includes('webp') ? '.webp' : '.jpg'
    const b64 = match[3]
    const buffer = Buffer.from(b64, 'base64')
    const unique = Date.now() + '-' + Math.round(Math.random() * 1e9)
    const filename = `${prefix}-${unique}${ext}`
    const filePath = path.join(uploadsDir, filename)
    fs.writeFileSync(filePath, buffer)
    return `/uploads/${filename}`
  } catch (err) {
    console.error('saveBase64Image error:', err)
    return null
  }
}
