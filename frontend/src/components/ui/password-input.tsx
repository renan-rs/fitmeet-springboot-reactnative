import { useState, type InputHTMLAttributes } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { cn } from '@/lib/utils'

interface PasswordInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  error?: boolean
}

export function PasswordInput({ className, error, ...props }: PasswordInputProps) {
  const [show, setShow] = useState(false)

  return (
    <div className="relative">
      <input
        type={show ? 'text' : 'password'}
        className={cn(
          'w-full h-14 px-5 pr-14 rounded-lg border bg-white',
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
      <button
        type="button"
        onClick={() => setShow((v) => !v)}
        className="absolute right-5 top-1/2 -translate-y-1/2 text-hint hover:text-body transition-colors"
        aria-label={show ? 'Ocultar senha' : 'Mostrar senha'}
      >
        {show ? <EyeOff size={24} /> : <Eye size={24} />}
      </button>
    </div>
  )
}
