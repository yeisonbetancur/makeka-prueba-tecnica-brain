'use client'
import { ButtonHTMLAttributes, CSSProperties } from 'react'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'cta' | 'ghost' | 'danger' | 'outline'
  size?: 'sm' | 'md' | 'lg'
}

const sizeStyles: Record<string, CSSProperties> = {
  sm: { padding: '6px 14px', fontSize: 12, gap: 6 },
  md: { padding: '8px 18px', fontSize: 13, gap: 8 },
  lg: { padding: '10px 22px', fontSize: 14, gap: 8 },
}

const base: CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontWeight: 500,
  borderRadius: 10,
  border: 'none',
  cursor: 'pointer',
  transition: 'all 150ms',
  fontFamily: 'var(--font-body)',
  whiteSpace: 'nowrap',
}

export function Button({ variant = 'ghost', size = 'md', style, children, disabled, onClick, ...props }: ButtonProps) {
  const sz = sizeStyles[size]

  const variants: Record<string, CSSProperties> = {
    cta: {
      background: 'var(--text-hi)',
      color: 'var(--bg)',
      fontWeight: 600,
      border: 'none',
    },
    ghost: {
      background: 'transparent',
      color: 'var(--text-md)',
      border: '1px solid var(--border)',
    },
    danger: {
      background: 'transparent',
      color: 'var(--danger)',
      border: '1px solid rgba(248,113,113,0.2)',
    },
    outline: {
      background: 'transparent',
      color: 'var(--text-hi)',
      border: '1px solid var(--border-md)',
    },
  }

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        ...base,
        ...sz,
        ...variants[variant],
        opacity: disabled ? 0.4 : 1,
        cursor: disabled ? 'not-allowed' : 'pointer',
        ...style,
      }}
      onMouseEnter={e => {
        if (disabled) return
        if (variant === 'cta') e.currentTarget.style.opacity = '0.88'
        if (variant === 'ghost') { e.currentTarget.style.background = 'var(--surface2)'; e.currentTarget.style.color = 'var(--text-hi)' }
        if (variant === 'danger') e.currentTarget.style.background = 'var(--danger-bg)'
        if (variant === 'outline') e.currentTarget.style.background = 'var(--surface2)'
      }}
      onMouseLeave={e => {
        if (disabled) return
        if (variant === 'cta') e.currentTarget.style.opacity = '1'
        if (variant === 'ghost') { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--text-md)' }
        if (variant === 'danger') e.currentTarget.style.background = 'transparent'
        if (variant === 'outline') e.currentTarget.style.background = 'transparent'
      }}
      {...props}
    >
      {children}
    </button>
  )
}
