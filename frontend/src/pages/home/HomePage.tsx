import Header from '@/components/layout/Header'
import Spinner from '@/components/common/Spinner';
import { useEffect, useState } from 'react';
import type { ActivityType } from '@/types';
import { CategoryBubble } from '@/components/ui/category-bubble';
import { getImageUrl } from '@/utils/images';
import { useNavigate } from 'react-router';
import { getApiError } from '@/utils/errors';
import activityService from '@/services/activityService';

const handleCreateActivity = () => {return};

export default function HomePage() {
  const navigate = useNavigate()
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
      const [typesRes] = await Promise.all([
        activityService.getTypes()
      ])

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

        {/* Tipos de atividade */}
        {!loading && types.length > 0 && (
          <section className="flex flex-col gap-4">
            <h2 className="font-display text-[28px] leading-8 text-heading">
              Tipos de atividade
            </h2>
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
          </section>
        )}

        
      </main>
    </div>
  )
}
