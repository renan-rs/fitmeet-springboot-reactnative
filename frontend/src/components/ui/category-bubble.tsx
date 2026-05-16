import { cn } from '@/lib/utils'
import { Label } from './typography'

interface CategoryBubbleProps {
  name: string
  imageUrl?: string
  selected?: boolean
  onClick?: () => void
  className?: string
}

export function CategoryBubble({ name, imageUrl, selected, onClick, className }: CategoryBubbleProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn('flex flex-col items-center gap-3 cursor-pointer group', className)}
    >
      <div
        className="size-22.5 rounded-full flex items-center justify-center transition-all"
        style={
          selected
            ? {
                padding: '5px',
                background: 'linear-gradient(to bottom, #00bc7d, #009966)',
              }
            : {
                padding: '5px',
                background: '#00000000',
              }
        }
      >
        <div
          className={cn(
            'size-full rounded-full overflow-hidden bg-stroke transition-all',
            !selected && 'group-hover:ring-2 group-hover:ring-brand'
          )}
        >
          {imageUrl && (
            <img src={imageUrl} alt={name} className="w-full h-full object-cover" />
          )}
        </div>
      </div>
      <Label className={cn('text-center', selected ? 'text-brand' : 'text-heading')}>
        {name}
      </Label>
    </button>
  )
}
