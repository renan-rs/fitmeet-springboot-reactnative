import { cn } from '@/lib/utils'
import logoIcon from '@/assets/logo-icon.png'
import { Subtitle } from './typography'

interface LogoProps {
  className?: string
}

export function Logo({ className }: LogoProps) {
  return (
    <div className={cn('flex items-center gap-2 shrink-0', className)}>
      <div className="bg-linear-to-b from-brand to-brand-dark size-10 rounded-lg flex items-center justify-center p-1 shrink-0">
        <img src={logoIcon} alt="" className="w-7 h-7 object-contain" />
      </div>
      <Subtitle className="bg-linear-to-b from-brand from-0% to-brand-dark to-70% bg-clip-text text-transparent">FITMEET</Subtitle>
    </div>
  )
}
