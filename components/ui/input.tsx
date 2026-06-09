import { forwardRef } from 'react'
import { cn } from '@/lib/utils'

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, id, ...props }, ref) => (
    <div className="w-full">
      {label && <label htmlFor={id} className="block text-sm font-medium text-[#15356B] mb-1.5">{label}</label>}
      <input
        ref={ref}
        id={id}
        className={cn(
          'w-full px-4 py-3 rounded-xl border bg-white text-[#15356B] placeholder:text-[#15356B]/40',
          'focus:outline-none focus:ring-2 focus:ring-[#15356B]/30 focus:border-[#15356B] transition-all duration-150',
          error ? 'border-red-400' : 'border-[#e8edf5]',
          className
        )}
        {...props}
      />
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  )
)
Input.displayName = 'Input'
