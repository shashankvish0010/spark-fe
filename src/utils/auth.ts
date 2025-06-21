export const isAuthenticated = () => {
  if (typeof window === 'undefined') return false
  
  const token = localStorage.getItem('token')
  const user = localStorage.getItem('user')
  
  return !!(token && user)
}

export const getUser = () => {
  if (typeof window === 'undefined') return null
  
  const userStr = localStorage.getItem('user')
  if (!userStr) return null
  
  try {
    return JSON.parse(userStr)
  } catch {
    return null
  }
}

export const clearAuth = () => {
  if (typeof window === 'undefined') return
  
  localStorage.removeItem('token')
  localStorage.removeItem('user')
} 