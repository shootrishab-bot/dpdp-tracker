'use client'

import { useCallback, useEffect, useState } from 'react'

export type Theme = 'light' | 'dark'

export function useTheme() {
  const [theme, setThemeState] = useState<Theme>('light')

  useEffect(() => {
    // Light is the product default; dark is strictly opt-in.
    const stored = localStorage.getItem('trackr_theme') as Theme | null
    // eslint-disable-next-line react-hooks/set-state-in-effect -- browser-only value; reading it during render would break SSR hydration
    setThemeState(stored === 'dark' ? 'dark' : 'light')
  }, [])

  const setTheme = useCallback((t: Theme) => {
    setThemeState(t)
    localStorage.setItem('trackr_theme', t)
    document.documentElement.setAttribute('data-theme', t)
  }, [])

  const toggleTheme = useCallback(() => {
    setTheme(theme === 'dark' ? 'light' : 'dark')
  }, [theme, setTheme])

  return { theme, setTheme, toggleTheme }
}
