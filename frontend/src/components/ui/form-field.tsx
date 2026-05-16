import { type ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { Label } from './typography'

interface FormFieldProps {
  label: string
  children: ReactNode
  error?: string
  className?: string
}

export function FormField({ label, children, error, className }: FormFieldProps) {
  return (
    <div className={cn('flex flex-col gap-1', className)}>
      <Label className={cn(error ? 'text-danger' : 'text-body')}>
        {label}
      </Label>
      {children}
      {error && <Label className="text-danger">{error}</Label>}
    </div>
  )
}
