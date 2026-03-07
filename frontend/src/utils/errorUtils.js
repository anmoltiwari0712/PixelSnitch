export class ApiError extends Error {
  constructor(status, message) {
    super(message || `Request failed with status ${status}`)
    this.name = 'ApiError'
    this.status = status
  }
}

function sanitizeMessage(message, fallback) {
  const value = typeof message === 'string' ? message.trim() : ''
  return value || fallback
}

export function classifyError(error, fallbackMessage = 'Something went wrong.') {
  const message = sanitizeMessage(error?.message, fallbackMessage)
  const lower = message.toLowerCase()

  if (error?.type === 'invalid_url') {
    return {
      type: 'invalid_url',
      title: 'Invalid URL',
      message: 'Please enter a valid public URL starting with http:// or https://',
    }
  }

  if (error?.type === 'missing_url') {
    return {
      type: 'missing_url',
      title: 'URL Required',
      message: 'Please enter a website URL before starting analysis.',
    }
  }

  if (error?.name === 'AbortError') {
    return {
      type: 'timeout',
      title: 'Request Timed Out',
      message: 'The server took too long to respond. Please try again.',
    }
  }

  if (error?.name === 'ApiError') {
    const status = error.status

    if (status === 400) {
      if (lower.includes('url')) {
        return {
          type: 'invalid_url',
          title: 'Invalid URL',
          message: 'The URL is invalid or unsupported. Try a full public URL (for example, https://example.com).',
        }
      }
      return { type: 'validation', title: 'Invalid Request', message }
    }
    if (status === 401 || status === 403) {
      return { type: 'auth', title: 'Access Denied', message: 'You do not have permission to perform this action.' }
    }
    if (status === 404) {
      return { type: 'notfound', title: 'Not Found', message }
    }
    if (status === 408) {
      return { type: 'timeout', title: 'Request Timed Out', message: 'The service took too long to respond.' }
    }
    if (status === 429) {
      return { type: 'ratelimit', title: 'Too Many Requests', message: 'Please wait a moment and try again.' }
    }
    if (status >= 500) {
      return { type: 'server', title: 'Server Error', message: 'A backend error occurred. Please try again shortly.' }
    }

    return { type: 'api', title: 'Request Failed', message }
  }

  if (lower.includes('failed to fetch') || lower.includes('network')) {
    return {
      type: 'network',
      title: 'Network Error',
      message: 'Could not connect to the server. Check your connection and try again.',
    }
  }

  if (lower.includes('not found')) {
    return { type: 'notfound', title: 'Not Found', message }
  }

  if (lower.includes('invalid') || lower.includes('url')) {
    return {
      type: 'invalid_url',
      title: 'Invalid URL',
      message: 'Please enter a valid public URL starting with http:// or https://',
    }
  }

  return { type: 'unknown', title: 'Unexpected Error', message }
}
