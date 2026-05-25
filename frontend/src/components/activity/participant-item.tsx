import { type ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { Label, Small } from '../ui/typography'

interface ParticipantItemProps {
  name?: string
  avatarUrl?: string
  role?: string
  actions?: ReactNode
  level?: number | undefined
  onlyIcon?: boolean
  className?: string
}

export function ParticipantItem({ name, avatarUrl, role, actions, level, onlyIcon, className }: ParticipantItemProps) {
  return (
    <div className={cn('flex items-center gap-3', className)}>
      {/* Avatar with gradient border */}
      <div
        className="w-[52px] h-[57px] relative"
        
      >
        <div 
          className="size-13 top-0 left-0 flex items-center justify-center rounded-full"
          style={{ background: 'linear-gradient(to bottom, #00bc7d, #009966)' }}
        >
          <div className="size-11 flex items-center justify-center rounded-full overflow-hidden bg-white ring-2 ring-offset-2 ring-brand">
            {avatarUrl && (
              <img src={avatarUrl} alt={name} className="w-full h-full rounded-full object-cover" />
            )}
          </div>
        </div>

        {/*level badge - não existe endpoint para um getUserById*/}
        {level !== undefined && (
          <Small className="leading-2.5 absolute bottom-0 left-1/2 -translate-x-1/2 px-2.5 py-1 bg-linear-to-b from-brand to-brand-dark rounded text-white font-bold">
            {level}
          </Small>
        )}
        
      </div>

      {/* Name / role */}
      {!onlyIcon && (
        <div className="flex flex-col flex-1">
          <Label className="truncate">{name}</Label>
          {role && (<Small>{role}</Small>)}
        </div>
      )}

      {/* Action slot */}
      {!onlyIcon && actions && <div className="shrink-0 pr-3">{actions}</div>}
    </div>
  )
}
