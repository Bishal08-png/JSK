import { useState, useEffect } from 'react'
import { ThemeContext } from './theme-context'
import { useAuth } from './useAuth'

const STORAGE_KEY = 'jsk_admin_dark_mode'

export const ThemeProvider = ({ children }) => {
  const { user } = useAuth()
  const [darkMode, setDarkMode] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEY) === 'true'
    } catch {
      return false
    }
  })

  const isAdmin = user?.role?.toLowerCase() === 'admin'
  const isDark = Boolean(isAdmin && darkMode)

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light')
  }, [isDark])

  const toggleDarkMode = () => {
    setDarkMode((prev) => {
      const next = !prev
      try {
        localStorage.setItem(STORAGE_KEY, String(next))
      } catch {
        // Ignore storage write errors
      }
      return next
    })
  }

  return (
    <ThemeContext.Provider value={{ isDark, toggleDarkMode }}>
      {children}
    </ThemeContext.Provider>
  )
}
