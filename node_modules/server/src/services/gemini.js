import { GoogleGenerativeAI } from '@google/generative-ai'

let genAI = null

function getGenAI() {
  if (!genAI && process.env.GEMINI_API_KEY) {
    genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY)
  }
  return genAI
}

/**
 * Analyze image for safety check-in
 * @param {string} base64Image - Base64 encoded image
 * @returns {Promise<{status: string, confidence: number, details: object}>}
 */
export async function analyzeImageForCheckin(base64Image) {
  try {
    const genAI = getGenAI()
    if (!genAI) {
      // Fallback if Gemini API key not configured
      return {
        status: 'safe',
        confidence: 0.5,
        mood: 'neutral',
        details: { message: 'Gemini API not configured, defaulting to safe', reasoning: 'AI analysis unavailable' },
      }
    }

    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash-exp' })

    const prompt = `You are a safety and wellness check-in assistant. Analyze this image of a person for emotional and safety indicators.

Look for:
1. Facial expression (happy, sad, anxious, calm, distressed, neutral)
2. Body language and posture
3. Environment/surroundings for any safety concerns
4. Overall emotional state

Respond ONLY with a valid JSON object (no markdown, no code blocks):
{
  "status": "safe" or "caution" or "unsafe",
  "confidence": 0.0 to 1.0,
  "mood": "happy" or "calm" or "sad" or "anxious" or "neutral",
  "details": {
    "emotion_detected": "primary emotion",
    "reasoning": "brief explanation of what you observed"
  }
}

Be supportive and focus on wellness. Default to "safe" unless there are clear signs of distress.`

    const imagePart = {
      inlineData: {
        data: base64Image,
        mimeType: 'image/jpeg',
      },
    }

    const result = await model.generateContent([prompt, imagePart])
    const response = result.response
    const text = response.text()

    // Try to parse JSON from response
    try {
      // Remove any markdown code blocks
      const cleanText = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim()
      const jsonMatch = cleanText.match(/\{[\s\S]*\}/)
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0])
        // Ensure required fields exist
        return {
          status: parsed.status || 'safe',
          confidence: parsed.confidence || 0.7,
          mood: parsed.mood || 'neutral',
          details: parsed.details || { reasoning: 'Analysis complete' },
        }
      }
    } catch (parseError) {
      console.error('JSON parse error:', parseError)
    }

    // Fallback parsing from text
    const lowerText = text.toLowerCase()
    return {
      status: lowerText.includes('unsafe') ? 'unsafe' : lowerText.includes('caution') ? 'caution' : 'safe',
      confidence: 0.6,
      mood: lowerText.includes('happy') ? 'happy' : lowerText.includes('sad') ? 'sad' : lowerText.includes('anxious') ? 'anxious' : 'calm',
      details: { reasoning: 'Analysis processed from response', raw_response: text.substring(0, 200) },
    }
  } catch (error) {
    console.error('Gemini image analysis error:', error)
    return {
      status: 'safe',
      confidence: 0.3,
      mood: 'neutral',
      details: { error: 'Analysis encountered an issue', reasoning: 'Unable to analyze - defaulting to safe' },
    }
  }
}

/**
 * Analyze music/mood for safety check-in
 * @param {string} mood - Mood description
 * @param {string} genre - Music genre
 * @returns {Promise<{status: string, confidence: number, details: object}>}
 */
export async function analyzeMusicForCheckin(mood, genre) {
  try {
    const genAI = getGenAI()
    if (!genAI) {
      return {
        status: 'safe',
        confidence: 0.5,
        details: { message: 'Gemini API not configured, defaulting to safe' },
      }
    }

    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash-exp' })

    const prompt = `Analyze this music/mood check-in for safety concerns:
    - Mood: ${mood}
    - Genre: ${genre}
    
    Respond with a JSON object containing:
    - status: "safe", "caution", or "unsafe"
    - confidence: number between 0 and 1
    - details: object with reasoning
    
    Consider emotional state indicators from the mood and genre selection.`

    const result = await model.generateContent(prompt)
    const response = await result.response
    const text = response.text()

    try {
      const jsonMatch = text.match(/\{[\s\S]*\}/)
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0])
      }
    } catch {}

    return {
      status: text.toLowerCase().includes('unsafe') ? 'unsafe' : text.toLowerCase().includes('caution') ? 'caution' : 'safe',
      confidence: 0.7,
      details: { raw_response: text },
    }
  } catch (error) {
    console.error('Gemini music analysis error:', error)
    return {
      status: 'safe',
      confidence: 0.3,
      details: { error: 'Analysis failed, defaulting to safe' },
    }
  }
}

/**
 * Analyze pattern for safety check-in
 * @param {object} patternData - Pattern data (shape, sequence, etc.)
 * @returns {Promise<{status: string, confidence: number, details: object}>}
 */
export async function analyzePatternForCheckin(patternData) {
  try {
    const genAI = getGenAI()
    if (!genAI) {
      return {
        status: 'safe',
        confidence: 0.5,
        details: { message: 'Gemini API not configured, defaulting to safe' },
      }
    }

    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash-exp' })

    const prompt = `Analyze this pattern check-in for safety concerns:
    Pattern Data: ${JSON.stringify(patternData)}
    
    Respond with a JSON object containing:
    - status: "safe", "caution", or "unsafe"
    - confidence: number between 0 and 1
    - details: object with reasoning
    
    Look for patterns that might indicate distress or danger.`

    const result = await model.generateContent(prompt)
    const response = await result.response
    const text = response.text()

    try {
      const jsonMatch = text.match(/\{[\s\S]*\}/)
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0])
      }
    } catch {}

    return {
      status: text.toLowerCase().includes('unsafe') ? 'unsafe' : text.toLowerCase().includes('caution') ? 'caution' : 'safe',
      confidence: 0.7,
      details: { raw_response: text },
    }
  } catch (error) {
    console.error('Gemini pattern analysis error:', error)
    return {
      status: 'safe',
      confidence: 0.3,
      details: { error: 'Analysis failed, defaulting to safe' },
    }
  }
}
