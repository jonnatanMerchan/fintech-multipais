import { ReactNode } from 'react'

interface BadgeProps {
  children: ReactNode
  variant?:
    | 'pending'
    | 'approved'
    | 'rejected'
    | 'review'
    | 'verified'
    | 'default'
  size?: 'sm' | 'md'
}

const variantStyles: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  approved: 'bg-green-100 text-green-800',
  rejected: 'bg-red-100 text-red-800',
  review: 'bg-orange-100 text-orange-800',
  verified: 'bg-blue-100 text-blue-800',
  default: 'bg-gray-100 text-gray-800',
}

const sizeStyles: Record<string, string> = {
  sm: 'px-2 py-1 text-xs font-medium',
  md: 'px-3 py-1.5 text-sm font-medium',
}

export const Badge = ({
  children,
  variant = 'default',
  size = 'md',
}: BadgeProps) => {
  return (
    <span
      className={`
        inline-block rounded-full font-semibold
        ${variantStyles[variant]}
        ${sizeStyles[size]}
      `}
    >
      {children}
    </span>
  )
}
