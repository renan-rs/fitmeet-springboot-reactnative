import { type ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { Label, TextError } from './typography'

interface FormFieldProps {
  label: string
  children: ReactNode
  error?: string
  className?: string
}

export function FormField({ label, children, error, className }: FormFieldProps) {
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <Label 
      className={cn(error ? 'text-danger' : 'text-body')}
      >
        {label.at(-1) === "*" ? (
          <>{label.slice(0, -1)} <span className='text-danger'>*</span></>
        ) : (
          label
        )}
      </Label>
      {children}
      {error && <TextError className="text-danger">{error}</TextError>}
    </div>
  )
}
