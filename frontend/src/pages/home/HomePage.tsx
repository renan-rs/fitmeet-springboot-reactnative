import Header from '@/components/layout/header'
import Spinner from '@/components/common/spinner';
import { useEffect, useState } from 'react';
import type { Activity, ActivityType } from '@/types';
import { CategoryBubble } from '@/components/ui/category-bubble';
import { getImageUrl } from '@/utils/images';
import { useNavigate } from 'react-router';
import { getApiError } from '@/utils/errors';
import activityService from '@/services/activityService';
import { EmptyList, Subtitle } from '@/components/ui/typography';
import ActivityCardLarge from '@/components/activity/activity-card-large';

const handleCreateActivity = () => {return};

export default function HomePage() {
  const navigate = useNavigate()
  const [recommended, setRecommended] = useState<Activity[]>([])
  const [types, setTypes] = useState<ActivityType[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    loadAll()
  }, [])

  async function loadAll(silent = false) {
    if (!silent) {
      setLoading(true)
      setError(null)
    }
    try {
      const [activitiesRes, typesRes] = await Promise.all([
        activityService.getActivities({ pageSize: 8 }),
        activityService.getTypes()
      ])

      setRecommended(activitiesRes.activities)
      setTypes(typesRes)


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
          <p className="font-body text-sm text-danger text-center py-10">{error}</p>
        )}

        {/* Recomendado para você */}
        <section className="flex flex-col gap-4">
          <Subtitle>Recomendado para você</Subtitle>
          {!loading && recommended.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-3 gap-y-8">
              {recommended.map((a) => (
                <ActivityCardLarge key={a.id} activity={a} onClick={() => '/'} />
              ))}
            </div>
          ) : (
            <EmptyList>
              Nenhuma atividade cadastrada.
            </EmptyList>
          )}
        </section>

        {/* Tipos de atividade */}
        <section className="flex flex-col gap-4">
          <Subtitle>Tipos de atividade</Subtitle>
          {!loading && types.length > 0 ? (
            <div className="flex gap-3 overflow-x-auto pb-1">
              {types.map((type) => (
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
            <EmptyList>
              Nenhum tipo de atividade cadastrado.
            </EmptyList>
          )}
        </section>
      </main>
    </div>
  )
}
