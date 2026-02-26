import { ReactNode, HTMLAttributes } from 'react'

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode
  padding?: 'sm' | 'md' | 'lg'
  variant?: 'default' | 'elevated' | 'outlined'
}

const paddingStyles: Record<string, string> = {
  sm: 'p-4',
  md: 'p-6',
  lg: 'p-8',
}

const variantStyles: Record<string, string> = {
  default: 'bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md',
  elevated:
    'bg-white rounded-2xl border border-gray-100 shadow-xl shadow-blue-500/10 hover:shadow-2xl hover:shadow-blue-500/20',
  outlined: 'bg-white rounded-xl border-2 border-gray-200',
}

export const Card = ({
  children,
  className,
  padding = 'md',
  variant = 'default',
  ...props
}: CardProps) => {
  return (
    <div
      className={`
        transition-all duration-300
        ${variantStyles[variant]}
        ${paddingStyles[padding]}
        ${className || ''}
      `}
      {...props}
    >
      {children}
    </div>
  )
}
