import { Link } from 'react-router-dom'
import logoImage from '../assets/logo.jpg?url'

interface LogoProps {
  className?: string
  showTagline?: boolean
  size?: 'sm' | 'md' | 'lg'
}

const Logo = ({ className = '', showTagline = false, size = 'md' }: LogoProps) => {
  const sizeClasses = {
    sm: 'w-8 h-8',
    md: 'w-12 h-12',
    lg: 'w-16 h-16'
  }

  const textSizeClasses = {
    sm: 'text-lg',
    md: 'text-2xl',
    lg: 'text-3xl'
  }

  return (
    <Link to="/" className={`logo-container group ${className}`}>
      <img
        src={logoImage}
        alt="Born2Build Logo"
        className={`logo-image ${sizeClasses[size]} transition-all duration-300 group-hover:scale-110 group-hover:rotate-6`}
      />
      <div className="flex flex-col">
        <div className={`${textSizeClasses[size]} font-bold text-gradient-primary transition-all duration-300 group-hover:scale-105`}>
          BORN2BUILD
        </div>
        {showTagline && (
          <div className="text-sm font-medium" style={{ color: 'var(--b2b-blue)' }}>
            Strength • Endurance • Flexibility
          </div>
        )}
      </div>
    </Link>
  )
}

export default Logo
