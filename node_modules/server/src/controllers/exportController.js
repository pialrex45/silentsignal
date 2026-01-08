import { generateWeekCSV } from '../services/csvExport.js'

/**
 * Export last 7 days as CSV
 */
export async function exportWeekCSV(req, res, next) {
  try {
    const userId = req.user.id
    const csv = await generateWeekCSV(userId)

    res.setHeader('Content-Type', 'text/csv')
    res.setHeader('Content-Disposition', `attachment; filename="silentsignal-week-${Date.now()}.csv"`)
    res.send(csv)
  } catch (error) {
    next(error)
  }
}
