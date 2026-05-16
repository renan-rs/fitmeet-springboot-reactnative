import { ChevronDown } from 'lucide-react'
import { Button } from '@/components/ui/button'
import ActivityCardSmall from '@/components/activity/ActivityCardSmall'
import type { Activity } from '@/types'

interface ActivityCardSmallSectionProps {
  title?: string
  activities: Activity[]
  emptyMessage?: string
  hasMore?: boolean
  onLoadMore?: () => void
  loadingMore?: boolean
  onActivityClick: (activity: Activity) => void
}

export default function ActivityCardSmallSection({
  title,
  activities,
  emptyMessage,
  hasMore,
  onLoadMore,
  loadingMore = false,
  onActivityClick,
}: ActivityCardSmallSectionProps) {
  return (
    <div className="flex flex-col gap-4">
      {title && <h2 className="text-2xl font-display">{title}</h2>}
      {activities.length === 0 && emptyMessage ? (
        <p className="font-body text-sm text-hint">{emptyMessage}</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {activities.map((a) => (
            <ActivityCardSmall key={a.id} activity={a} onClick={onActivityClick} />
          ))}
        </div>
      )}
      {hasMore && onLoadMore && (
        <Button onClick={onLoadMore} disabled={loadingMore} className="self-center px-8">
          {loadingMore ? 'Carregando...' : 'Ver mais'}
          <ChevronDown size={20} />
        </Button>
      )}
    </div>
  )
}
