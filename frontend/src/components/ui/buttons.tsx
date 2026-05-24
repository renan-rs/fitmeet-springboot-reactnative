import { type ButtonHTMLAttributes } from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const buttonVariants = cva(
  'w-56 h-12 p-6 rounded inline-flex items-center justify-center gap-1.5 text-base font-body font-bold transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed',
  {
    variants: {
      variant: {
        default: 'bg-brand text-white hover:bg-brand-dark',
        outline: 'border border-brand-dark text-brand-dark hover:bg-ghost',
        ghost: 'text-heading hover:bg-ghost',
        danger: 'bg-danger text-white hover:opacity-90',
        'outline-danger': 'border border-danger text-danger hover:bg-red-50',
        'outline-neutral': 'border border-heading text-heading hover:bg-ghost',
      },
      size: {
        default: 'h-12 px-4 text-base',
        sm: 'h-10 px-3 text-sm',
        lg: 'h-14 px-6 text-base',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
)

interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export function Buttons({ className, variant, size, ...props }: ButtonProps) {
  return (
    <button
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { buttonVariants }
