import { useTheme } from './ThemeContext'

type JobyLogoProps = {
  className?: string
}

export function JobyLogo({ className = 'h-9 w-9' }: JobyLogoProps) {
  const { resolvedTheme } = useTheme()

  return (
    <img
      src={resolvedTheme === 'dark' ? '/joby-dark-logo.png' : '/joby-logo.png'}
      alt=""
      aria-hidden="true"
      width={48}
      height={48}
      className={`shrink-0 object-cover ${className}`}
    />
  )
}
