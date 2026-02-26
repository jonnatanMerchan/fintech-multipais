import { InputHTMLAttributes, forwardRef } from 'react'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  helperText?: string
  icon?: React.ReactNode
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, helperText, icon, className, ...props }, ref) => {
    return (
      <div className="w-full">
        {label && (
          <label className="block text-base font-bold text-gray-900 mb-3">
            {label}
          </label>
        )}
        <div className="relative">
          <input
            ref={ref}
            className={`
              w-full px-4 py-3 text-base font-normal
              bg-gray-50 border-2 border-gray-200 rounded-lg
              focus:outline-none focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20
              placeholder:text-gray-400
              disabled:bg-gray-100 disabled:cursor-not-allowed disabled:text-gray-500
              transition-all duration-300
              ${icon ? 'pl-11' : ''}
              ${error ? 'border-red-500 focus:ring-red-500/20 focus:border-red-500 bg-red-50' : ''}
              ${className || ''}
            `}
            {...props}
          />
          {icon && (
            <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400">
              {icon}
            </div>
          )}
        </div>
        {error && <p className="text-red-600 text-sm font-semibold mt-2">{error}</p>}
        {helperText && (
          <p className="text-gray-500 text-sm mt-2">{helperText}</p>
        )}
      </div>
    )
  }
)

Input.displayName = 'Input'