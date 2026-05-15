import { type ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface FormFieldProps {
  label: string
  children: ReactNode
  error?: string
  className?: string
}

export function FormField({ label, children, error, className }: FormFieldProps) {
  return (
    <div className={cn('flex flex-col gap-1', className)}>
      <label className={cn('font-body font-semibold text-base', error ? 'text-danger' : 'text-body')}>
        {label}
      </label>
      {children}
      {error && <p className="font-body text-xs text-danger">{error}</p>}
    </div>
  )
}
