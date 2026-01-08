import { dbQuery } from '../db.js'

/**
 * Generate CSV export for user's last 7 days
 */
export async function generateWeekCSV(userId) {
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)

  // Get check-ins
  const checkins = await dbQuery(
    `SELECT id, checkin_type, status, urgency_level, created_at
     FROM checkins 
     WHERE user_id = ? AND created_at >= ?
     ORDER BY created_at DESC`,
    [userId, sevenDaysAgo]
  )

  // Get signals sent
  const signalsSent = await dbQuery(
    `SELECT id, signal_type, created_at
     FROM signals 
     WHERE sender_id = ? AND created_at >= ?
     ORDER BY created_at DESC`,
    [userId, sevenDaysAgo]
  )

  // Get signals received
  const signalsReceived = await dbQuery(
    `SELECT id, signal_type, is_read, created_at
     FROM signals 
     WHERE recipient_id = ? AND created_at >= ?
     ORDER BY created_at DESC`,
    [userId, sevenDaysAgo]
  )

  // Get alerts
  const alerts = await dbQuery(
    `SELECT id, severity, title, is_acknowledged, created_at
     FROM alerts 
     WHERE user_id = ? AND created_at >= ?
     ORDER BY created_at DESC`,
    [userId, sevenDaysAgo]
  )

  // Build CSV
  const lines = []
  lines.push('SilentSignal - Weekly Summary (Last 7 Days)')
  lines.push(`Generated: ${new Date().toISOString()}`)
  lines.push('')

  // Check-ins section
  lines.push('CHECK-INS')
  lines.push('ID,Type,Status,Urgency,Date')
  checkins.forEach((c) => {
    lines.push(`${c.id},${c.checkin_type},${c.status},${c.urgency_level},${c.created_at}`)
  })
  lines.push('')

  // Signals sent section
  lines.push('SIGNALS SENT')
  lines.push('ID,Type,Date')
  signalsSent.forEach((s) => {
    lines.push(`${s.id},${s.signal_type},${s.created_at}`)
  })
  lines.push('')

  // Signals received section
  lines.push('SIGNALS RECEIVED')
  lines.push('ID,Type,Read,Date')
  signalsReceived.forEach((s) => {
    lines.push(`${s.id},${s.signal_type},${s.is_read ? 'Yes' : 'No'},${s.created_at}`)
  })
  lines.push('')

  // Alerts section
  lines.push('ALERTS')
  lines.push('ID,Severity,Title,Acknowledged,Date')
  alerts.forEach((a) => {
    lines.push(`${a.id},${a.severity},${a.title.replace(/,/g, ';')},${a.is_acknowledged ? 'Yes' : 'No'},${a.created_at}`)
  })

  return lines.join('\n')
}
