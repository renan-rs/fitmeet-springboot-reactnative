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
      className={cn('flex flex-col items-center gap-3 cursor-pointer group outline-none', className)}
    >
      <div
        className={cn(
          'size-22.5 rounded-full flex items-center justify-center transition-all'
        )}
      >
          <div
            className={cn(
              'size-20 flex items-center justify-center rounded-full overflow-hidden bg-white transition-all',
              !selected 
                ? 'group-hover:ring-offset-2 group-hover:ring-brand'
                : 'ring-2 ring-offset-2 ring-brand'
            )}
          >
            {imageUrl && (
              <img src={imageUrl} alt={name} className="w-full h-full rounded-full object-cover" />
            )}
          </div>
      </div>
      <Label className={cn('text-center', selected ? 'text-brand' : 'text-heading')}>
        {name}
      </Label>
    </button>
  )
}
