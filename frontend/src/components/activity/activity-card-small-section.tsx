import { ChevronDown } from 'lucide-react'
import { Buttons } from '@/components/ui/buttons'
import ActivityCardSmall from '@/components/activity/activity-card-small'
import type { Activity } from '@/types'
import { EmptyList, Subtitle } from '../ui/typography'
import { EmptyBox } from '../ui/empty-box'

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
      {title && <Subtitle>{title}</Subtitle>}
      {activities.length === 0 && emptyMessage ? (
        <EmptyBox message={emptyMessage} />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {activities.map((a) => (
            <ActivityCardSmall key={a.id} activity={a} onClick={onActivityClick} />
          ))}
        </div>
      )}
      {hasMore && onLoadMore && (
        <Buttons onClick={onLoadMore} disabled={loadingMore} className="w-auto h-10 self-center px-3 gap-1">
          {loadingMore ? 'Carregando...' : 'Ver mais'}
          <ChevronDown size={20} />
        </Buttons>
      )}
    </div>
  )
}
