import { type ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { Label, Small } from '../ui/typography'

interface ParticipantItemProps {
  name: string
  avatarUrl?: string
  role?: string
  actions?: ReactNode
  className?: string
}

export function ParticipantItem({ name, avatarUrl, role, actions, className }: ParticipantItemProps) {
  return (
    <div className={cn('flex items-center gap-3', className)}>
      {/* Avatar with gradient border */}
      <div
        className="size-[52px] rounded-full shrink-0 flex items-center justify-center"
        style={{ padding: '3px', background: 'linear-gradient(to bottom, #00bc7d, #009966)' }}
      >
        <div className="size-full rounded-full overflow-hidden bg-stroke">
          {avatarUrl && (
            <img src={avatarUrl} alt={name} className="w-full h-full object-cover" />
          )}
        </div>
      </div>

      {/* Name / role */}
      <div className="flex flex-col flex-1 min-w-0">
        <Label className="truncate">{name}</Label>
        {role && (<Small>{role}</Small>)}
      </div>

      {/* Action slot */}
      {actions && <div className="shrink-0 pr-3">{actions}</div>}
    </div>
  )
}
