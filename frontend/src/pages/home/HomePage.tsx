import Header from '@/components/layout/header'
import Spinner from '@/components/common/spinner';
import { useEffect, useState } from 'react';
import type { Activity, ActivityType } from '@/types';
import { CategoryBubble } from '@/components/ui/category-bubble';
import { getImageUrl } from '@/utils/images';
import { useNavigate } from 'react-router';
import { getApiError } from '@/utils/errors';
import activityService from '@/services/activityService';
import { EmptyList, Label, Subtitle, TextError } from '@/components/ui/typography';
import ActivityCardLarge from '@/components/activity/activity-card-large';
import { ChevronRight, CircleX } from 'lucide-react';
import ActivityCardSmall from '@/components/activity/activity-card-small';
import userService from '@/services/userService';
import PreferencesModal from '@/components/common/preferences-modal';
import ActivityModalCreateEdit from '@/components/activity/activity-modal-create-edit';
import { useActivityModals } from '@/hooks/useActivityModals';
import ActivityModal from '@/components/activity/activity-modal';
import { useUser } from '@/contexts/UserContext';
import { EmptyBox } from '@/components/ui/empty-box';

export default function HomePage() {
  const navigate = useNavigate()
  const { user } = useUser()

  const [recommended, setRecommended] = useState<Activity[]>([])
  const [types, setTypes] = useState<ActivityType[]>([])
  const [activitiesByType, setActivitiesByType] = useState<Record<string, Activity[]>>({})
  const [showPreferences, setShowPreferences] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const {
    selectedActivity, setSelectedActivity,
    openActivity, handleEditActivity, handleCreateActivity,
    showFormModal, editingActivity,
    handleFormClose, handleFormSuccess, handleFormDelete
  } = useActivityModals(() => loadAll(true))

  useEffect(() => {
    loadAll()
  }, [])

  async function loadAll(silent = false) {
    if (!silent) {
      setLoading(true)
      setError(null)
    }
    try {
      const [activitiesRes, typesRes, prefsRes] = await Promise.all([
        activityService.getActivities({ pageSize: 8 }),
        activityService.getTypes(),
        userService.getPreferences()
      ])

      setRecommended(activitiesRes.activities)
      setTypes(typesRes)

      if (!silent && prefsRes.length === 0) setShowPreferences(true)

      // resultado atividades por tipo, blocos de 6 itens para cada tipo
      const results = await Promise.all(
        typesRes.map((t) => activityService.getActivities({ typeId: t.id, pageSize: 6 }))
      )
      const byType: Record<string, Activity[]> = {}
      typesRes.forEach((t, i) => {
        byType[t.id] = results[i].activities
      })
      setActivitiesByType(byType)

      const allFresh = [...activitiesRes.activities, ...Object.values(byType).flat()]
      setSelectedActivity((prev) => prev ? (allFresh.find((a) => a.id === prev.id) ?? prev) : null)
    } catch (e: unknown) {
      if (!silent) setError(getApiError(e, 'Erro ao carregar atividades.'))
    } finally {
      if (!silent) setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-white">
      <Header onCreateActivity={handleCreateActivity} />

      <main className="max-w-7xl mx-auto px-6 py-10 space-y-14">
        {loading && (
          <div className="flex items-center justify-center py-20">
            <Spinner />
          </div>
        )}
        {!loading && error && (
          <div className="p-10 bg-ghost rounded-lg mx-auto w-2xl flex justify-center items-center">
            <CircleX size={40} className='text-danger'/>
            <TextError className="flex-1 text-danger pl-4">{error}</TextError>
          </div>
        )}

        {/* Recomendado para você */}
        <section className="flex flex-col gap-4">
          <Subtitle>Recomendado para você</Subtitle>
          {!loading && recommended.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-3 gap-y-8">
              {recommended.map((a) => (
                <ActivityCardLarge key={a.id} activity={a} onClick={openActivity} />
              ))}
            </div>
          ) : (
            <EmptyBox message="Nenhuma atividade cadastrada." />
          )}
        </section>

        {/* Tipos de atividade */}
        <section className="flex flex-col gap-4">
          <Subtitle>Tipos de atividade</Subtitle>
          {!loading && types.length > 0 ? (
            <div className="flex gap-3 overflow-x-auto pb-2">
              {types.map((type) => (
                <CategoryBubble
                  key={type.id}
                  name={type.name}
                  imageUrl={type.image ? getImageUrl(type.image) : undefined}
                  onClick={() => navigate(`/activities/type/${type.id}`)}
                />
              ))}
            </div>
          ) : (
            <EmptyBox message="Nenhum tipo de atividade cadastrado." />
          )}
        </section>

        {/* Seções por tipo */}
        {!loading && types.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-7 gap-y-10">
            {types.map((type) => {
              const activities = activitiesByType[type.id] ?? []
              return (
                <div key={type.id} className="flex flex-col gap-4">
                  <div className="flex items-center justify-between">
                    <Subtitle>{type.name}</Subtitle>
                    {activities.length > 0 && (
                      <button
                        onClick={() => navigate(`/activities/type/${type.id}`)}
                        className="flex items-center gap-1 font-body font-bold text-sm text-brand hover:underline cursor-pointer"
                      >
                        Ver mais <ChevronRight size={16} />
                      </button>
                    )}
                  </div>
                  {activities.length > 0 ? (
                    <div className="grid grid-cols-2 gap-3">
                      {activities.map((a) => (
                        <ActivityCardSmall key={a.id} activity={a} onClick={openActivity} />
                      ))}
                    </div>
                  ) : (
                    <EmptyBox message="Nenhuma atividade cadastrada para este tipo de atividade." />
                  )}
                  
                </div>
              )
            })}
          </div>
        )}
      </main>

      {showPreferences && (
        <PreferencesModal types={types} onClose={() => setShowPreferences(false)} />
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
