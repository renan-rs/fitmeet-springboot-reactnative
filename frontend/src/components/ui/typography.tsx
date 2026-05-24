import { type ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface TypographyProps {
  children: ReactNode
  className?: string
}

export function Title({ children, className }: TypographyProps) {
  return (
    <h1 className={cn('font-display text-[2rem]/9 text-heading', className)}>
      {children}
    </h1>
  )
}

export function Subtitle({ children, className }: TypographyProps) {
  return (
    <h2 className={cn('font-display text-[1.75rem]/8 text-heading', className)}>
      {children}
    </h2>
  )
}

export function Label({ children, className }: TypographyProps) {
  return (
    <span className={cn('font-body font-semibold text-base/5 text-body', className)}>
      {children}
    </span>
  )
}

export function BodyText({ children, className }: TypographyProps) {
  return (
    <p className={cn('font-body text-base leading-6 text-body', className)}>
      {children}
    </p>
  )
}

export function TextSm({ children, className }: TypographyProps) {
  return (
    <span className={cn('font-body text-sm leading-5 text-body', className)}>
      {children}
    </span>
  )
}

export function Small({ children, className }: TypographyProps) {
  return (
    <span className={cn('font-body text-xs leading-4 text-body', className)}>
      {children}
    </span>
  )
}

export function TextError({ children, className }: TypographyProps) {
  return (
    <TextSm className={cn('text-danger', className)}>
      {children}
    </TextSm>
  )
}

export function EmptyList({ children, className }: TypographyProps) {
  return (
    <p className={cn('font-body text-xs text-hint px-8', className)}>
      {children}
    </p>
  )
}
