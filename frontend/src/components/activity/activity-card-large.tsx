import { Users, Lock, CalendarDays } from 'lucide-react'
import { getImageUrl } from '@/utils/images'
import { formatActivityDate } from '@/utils/format'
import type { Activity } from '@/types'

interface ActivityCardLargeProps {
  activity: Activity
  onClick: (activity: Activity) => void
}

export default function ActivityCardLarge({ activity, onClick }: ActivityCardLargeProps) {
  return (
    <button
      onClick={() => onClick(activity)}
      className="flex flex-col gap-4 items-start text-left w-full cursor-pointer group"
    >
      <div className="relative w-full min-h-40 h-55 md:max-h-40 rounded-lg overflow-hidden shrink-0 bg-stroke">
        {activity.image && (
          <img
            src={getImageUrl(activity.image)}
            alt={activity.title}
            className="w-full h-full object-cover"
          />
        )}
        {activity.private && (
          <div className="absolute top-1.5 left-1.5 size-5.5 rounded-full bg-brand flex items-center justify-center">
            <Lock size={12} className="text-white" />
          </div>
        )}
      </div>

      <div className="flex flex-col gap-3 w-full">
        <p className="font-body font-semibold text-base leading-5 line-clamp-2 group-hover:text-brand transition-colors">
          {activity.title}
        </p>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 shrink-0">
            <CalendarDays size={20} className="text-brand shrink-0" />
            <span className="font-body text-xs leading-4 text-body whitespace-nowrap">
              {formatActivityDate(activity.scheduledDate)}
            </span>
          </div>
          <div className="w-px h-2.5 bg-hint shrink-0" />
          <div className="flex items-center gap-1.5 shrink-0">
            <Users size={20} className="text-brand shrink-0" />
            <span className="font-body text-xs leading-4 text-body">
              {activity.participantCount}
            </span>
          </div>
        </div>
      </div>
    </button>
  )
}
