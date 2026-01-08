/**
 * Global Error Handler Middleware
 */
export function errorHandler(err, req, res, next) {
  console.error('Error:', err)

  // Validation errors
  if (err.name === 'ValidationError') {
    return res.status(400).json({ message: err.message || 'Validation error.' })
  }

  // MySQL errors
  if (err.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({ message: 'Duplicate entry.' })
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    return res.status(401).json({ message: 'Invalid or expired token.' })
  }

  // Default error
  const status = err.status || err.statusCode || 500
  const message = err.message || 'Internal server error.'

  res.status(status).json({ message })
}

/**
 * 404 Not Found Handler
 */
export function notFoundHandler(req, res) {
  res.status(404).json({ message: 'Route not found.' })
}
