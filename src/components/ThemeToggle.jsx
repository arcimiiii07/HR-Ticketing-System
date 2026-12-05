import { useTheme } from '../lib/theme'

export default function ThemeToggle({ className = '' }) {
  const { dark, toggle } = useTheme()
  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={dark}
      aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
      className={`btn-ghost ${className}`}
    >
      {dark ? 'Light' : 'Dark'}
    </button>
  )
}
