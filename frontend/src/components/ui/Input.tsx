import { type InputHTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  error?: boolean
}

export function Input({ className, error, ...props }: InputProps) {
  return (
    <input
      className={cn(
        'w-full h-14 px-5 rounded-lg border bg-white',
        'font-body text-base placeholder:text-hint',
        'outline-none transition-colors',
        'disabled:bg-field-off disabled:cursor-not-allowed',
        error
          ? 'border-danger text-danger placeholder:text-danger focus:border-danger'
          : 'border-stroke text-body focus:border-stroke-focus',
        className
      )}
      {...props}
    />
  )
}
