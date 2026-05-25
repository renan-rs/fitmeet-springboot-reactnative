import { cn } from '@/lib/utils'
import { EmptyList } from './typography'

interface EmptyBoxProps {
  message: string
  className?: string,
}

export function EmptyBox({ message, className }: EmptyBoxProps) {
  return (
    <div className={cn("bg-panel flex justify-start items-center min-h-40 rounded-lg", className)}>
      <EmptyList>
        {message}
      </EmptyList>
    </div>
  )
}
