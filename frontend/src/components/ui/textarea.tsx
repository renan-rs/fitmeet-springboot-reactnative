import { type TextareaHTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  error?: boolean
}

export function Textarea({ className, error, ...props }: TextareaProps) {
  return (
    <textarea
      className={cn(
        'w-full px-5 py-3 rounded-lg border bg-white',
        'font-body text-base placeholder:text-hint',
        'outline-none transition-colors resize-none',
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
