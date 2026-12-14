const API_BASE_URL = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '')

export async function request(path, options = {}) {
  const headers = {
    Accept: 'application/json',
    ...options.headers,
  }
  if (options.body && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json'
  }

  let response
  try {
    response = await fetch(`${API_BASE_URL}${path}`, { ...options, headers })
  } catch (error) {
    throw {
      message: error instanceof Error ? error.message : 'Network request failed.',
      fields: {},
    }
  }

  let result
  try {
    result = await response.json()
  } catch {
    throw { message: 'The server returned an invalid response.', fields: {} }
  }
  if (!response.ok || !result?.success) {
    throw {
      message: result?.error?.message || `Request failed (${response.status}).`,
      fields: result?.error?.fields || {},
    }
  }
  return result.data
}
