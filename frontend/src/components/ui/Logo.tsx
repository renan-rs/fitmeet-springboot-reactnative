import { cn } from '@/lib/utils'
import logoIcon from '@/assets/logo-icon.png'

interface LogoProps {
  className?: string
}

export function Logo({ className }: LogoProps) {
  return (
    <div className={cn('flex items-center gap-2 shrink-0', className)}>
      <div
        className="size-10 rounded-lg flex items-center justify-center p-1 shrink-0"
        style={{ background: 'linear-gradient(to bottom, #00bc7d, #009966)' }}
      >
        <img src={logoIcon} alt="" className="w-7 h-7 object-contain" />
      </div>
      <span
        className="font-display text-[28px] leading-8 bg-clip-text text-transparent"
        style={{ backgroundImage: 'linear-gradient(to bottom, #00bc7d, #009966)' }}
      >
        FITMEET
      </span>
    </div>
  )
}
