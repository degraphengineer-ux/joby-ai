import { MoonStars, Sun } from './icons'
import { useTheme } from './ThemeContext'

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme()
  const switchesTo = theme === 'dark' ? 'light' : 'dark'

  return (
    <button
      type="button"
      className="theme-toggle"
      aria-label={`Switch to ${switchesTo} theme`}
      title={`Switch to ${switchesTo} theme`}
      aria-pressed={theme === 'dark'}
      onClick={toggleTheme}
    >
      {theme === 'dark'
        ? <Sun size={18} aria-hidden="true" />
        : <MoonStars size={18} aria-hidden="true" />}
    </button>
  )
}
