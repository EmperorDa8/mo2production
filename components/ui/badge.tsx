import { cn } from '@/lib/utils'

interface BadgeProps {
  children: React.ReactNode
  variant?: 'coral' | 'green' | 'amber' | 'gray' | 'blue'
  className?: string
}

const variants = {
  coral: 'bg-[#eef3fa] text-[#15356B] border border-[#c2d3ec]',
  green: 'bg-green-50 text-green-700 border border-green-200',
  amber: 'bg-amber-50 text-amber-700 border border-amber-200',
  gray:  'bg-[#eef3fa] text-[#8a96a8] border border-[#e8edf5]',
  blue:  'bg-blue-50 text-blue-700 border border-blue-200',
}

export function Badge({ children, variant = 'gray', className }: BadgeProps) {
  return (
    <span className={cn('inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium', variants[variant], className)}>
      {children}
    </span>
  )
}
