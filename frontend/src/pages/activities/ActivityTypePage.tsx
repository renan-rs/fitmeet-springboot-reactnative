import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router'
import Header from '@/components/layout/header'
import Spinner from '@/components/common/spinner'
import ActivityCardLarge from '@/components/activity/activity-card-large'
import { CategoryBubble } from '@/components/ui/category-bubble'
import activityService from '@/services/activityService'
import { getImageUrl } from '@/utils/images'
import { getApiError } from '@/utils/errors'
import type { Activity, ActivityType } from '@/types'
import { Subtitle, TextError } from '@/components/ui/typography'
import ActivityCardSmallSection from '@/components/activity/activity-card-small-section'
import { useUser } from '@/contexts/UserContext'
import { useActivityModals } from '@/hooks/useActivityModals'
import ActivityModal from '@/components/activity/activity-modal'
import ActivityModalCreateEdit from '@/components/activity/activity-modal-create-edit'
import { EmptyBox } from '@/components/ui/empty-box'
import { CircleX } from 'lucide-react'

const POPULAR_SIZE = 8
const SMALL_PAGE_SIZE = 8

export default function ActivityTypePage() {
  const { typeId } = useParams<{ typeId: string }>()
  const navigate = useNavigate()
  const { user } = useUser()

  const [currentType, setCurrentType] = useState<ActivityType | null>(null)
  const [otherTypes, setOtherTypes] = useState<ActivityType[]>([])
  const [popularActivities, setPopularActivities] = useState<Activity[]>([])
  const [allActivities, setAllActivities] = useState<Activity[]>([])
  const [activities, setActivities] = useState<Activity[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const {
      selectedActivity, setSelectedActivity,
      openActivity, handleEditActivity, handleCreateActivity,
      showFormModal, editingActivity,
      handleFormClose, handleFormSuccess, handleFormDelete
    } = useActivityModals(() => loadAll(true))

  useEffect(() => {
    if (typeId) loadAll()
  }, [typeId])

  async function loadAll(silent = false) {
    if (!silent) {
      setLoading(true)
      setError(null)
      setActivities([])
      setPopularActivities([])
      setAllActivities([])
    }
    try {
      const [typesRes, allRes] = await Promise.all([
        activityService.getTypes(),
        activityService.getAllActivities({ typeId }),
      ])

      const found = typesRes.find((t) => t.id === typeId) ?? null
      setCurrentType(found)
      setOtherTypes(typesRes.filter((t) => t.id !== typeId))

      const sorted = [...allRes].sort((a, b) => b.participantCount - a.participantCount)
      setPopularActivities(sorted.slice(0, POPULAR_SIZE))
      // ignora os populares ActivityCardLarge para não repetir nos pequenos
      const remaining = sorted.slice(POPULAR_SIZE)
      setAllActivities(remaining)
      setActivities(remaining.slice(0, SMALL_PAGE_SIZE * 2))
      // refresh nos dados do modal após qualquer mudança
      setSelectedActivity((prev) => prev ? (sorted.find((a) => a.id === prev.id) ?? prev) : null)
    } catch (e: unknown) {
      if (!silent) setError(getApiError(e, 'Erro ao carregar atividades.'))
    } finally {
      if (!silent) setLoading(false)
    }
  }

  function handleLoadMore() {
    setActivities((prev) => allActivities.slice(0, prev.length + SMALL_PAGE_SIZE))
  }

  return (
    <div className="min-h-screen bg-white">
      <Header onCreateActivity={handleCreateActivity} />

      {loading ? (
        <div className="flex items-center justify-center py-40">
          <Spinner />
        </div>
      ) : error ? (
        <div className="p-10 bg-ghost rounded-lg mx-auto w-2xl flex justify-center items-center">
          <CircleX size={40} className='text-danger'/>
          <TextError className="flex-1 text-danger pl-4">{error}</TextError>
        </div>
      ) : (
        <main className="max-w-7xl mx-auto px-6 py-10 space-y-14">
          {/* Popular em [tipo] — CardLarge + CardSmall sob o mesmo título */}
          <section className="flex flex-col gap-6">
            <Subtitle>Popular em {currentType?.name}</Subtitle>
            {popularActivities.length === 0 ? (
              <EmptyBox message="Este tipo de atividade ainda não possui atividades cadastradas." />
            ) : (
              <>
              {popularActivities.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-3 gap-y-8">
                  {popularActivities.map((a) => (
                    <ActivityCardLarge key={a.id} activity={a} onClick={openActivity} />
                  ))}
                </div>
              )}
              {activities.length > 0 && (
                <ActivityCardSmallSection
                  activities={activities}
                  hasMore={activities.length < allActivities.length}
                  onLoadMore={handleLoadMore}
                  onActivityClick={openActivity}
                />
              )}
              </>
            )}
          </section>

          {/* Outros Tipos de atividade */}
          <section className="flex flex-col gap-4">
            <Subtitle>Outros Tipos de atividade</Subtitle>
            {otherTypes.length > 0 ? (
              <div className="flex gap-3 overflow-x-auto pb-1">
                {otherTypes.map((type) => (
                  <CategoryBubble
                    key={type.id}
                    name={type.name}
                    imageUrl={type.image ? getImageUrl(type.image) : undefined}
                    onClick={() => navigate(`/activities/type/${type.id}`)}
                    className="shrink-0"
                  />
                ))}
              </div>
            ) : (
              <EmptyBox message="Nenhum outro tipo de atividade cadastrado." />
            )}
          </section>
        </main>
      )}

      {selectedActivity && user && (
        <ActivityModal
          activity={selectedActivity}
          userId={user.id}
          onClose={() => setSelectedActivity(null)}
          onEdit={handleEditActivity}
          onActivityUpdated={() => loadAll(true)}
        />
      )}

      {showFormModal && (
        <ActivityModalCreateEdit
          initialActivity={editingActivity}
          onClose={handleFormClose}
          onSuccess={handleFormSuccess}
          onDelete={handleFormDelete}
        />
      )}
    </div>
  )
}
