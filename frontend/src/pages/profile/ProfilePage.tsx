import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router'
import { Trophy, Pencil, User, CircleX } from 'lucide-react'
import Header from '@/components/layout/header'
import Spinner from '@/components/common/spinner'
import { useUser } from '@/contexts/UserContext'
import { getImageUrl } from '@/utils/images'
import imageXpLevel from '@/assets/image_xp_level.png'
import { EmptyList, Small, Subtitle, TextError, TextSm, Title } from '@/components/ui/typography'
import ActivityCardSmallSection from '@/components/activity/activity-card-small-section'
import type { Activity } from '@/types'
import { getApiError } from '@/utils/errors'
import activityService from '@/services/activityService'
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel'
import ActivityModalCreateEdit from '@/components/activity/activity-modal-create-edit'
import ActivityModal from '@/components/activity/activity-modal'
import { useActivityModals } from '@/hooks/useActivityModals'

const INITIAL_SIZE = 12
const LOAD_MORE_SIZE = 8
const GRADIENT = 'linear-gradient(to right, #009966, #00bc7d)'

export default function ProfilePage() {
  const navigate = useNavigate()
  const { user, refreshUser } = useUser()

  const [allCreatorActivities, setAllCreatorActivities] = useState<Activity[]>([])
  const [allParticipantActivities, setAllParticipantActivities] = useState<Activity[]>([])
  const [creatorActivities, setCreatorActivities] = useState<Activity[]>([])
  const [participantActivities, setParticipantActivities] = useState<Activity[]>([])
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
      setLoading(false)
      setError(null)
    }
    try {
      const [[creatorAll, participantAll]] = await Promise.all([
        Promise.all([
          activityService.getAllCreatorActivities(),
          activityService.getAllParticipantActivities(),
        ]),
        refreshUser(),
      ])
      // atividades que o usuário criou
      // ordena por data de criação (createdAt DESC), mais recente para mais antiga
      // se a atividade estiver encerrada (completedAt), vai para o fim da lista
      const sortedCreator = [...creatorAll].sort((a, b) => {
        const aEnded = a.completedAt ? 1 : 0
        const bEnded = b.completedAt ? 1 : 0
        if (aEnded !== bEnded) return aEnded - bEnded
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      })
      // atividades que o usuário participou ou está participando,
      // ordena por data de agendamento (scheduledDate ASC), mais próxima para mais distante
      // se o usuário estiver aprovado e a atividade encerrada, vai para o fim da lista
      const sortedParticipant = [...participantAll].sort((a, b) => {
        const aEnded = (a.userSubscriptionStatus === 'APPROVED' && !!a.completedAt) ? 1 : 0
        const bEnded = (b.userSubscriptionStatus === 'APPROVED' && !!b.completedAt) ? 1 : 0
        if (aEnded !== bEnded) return aEnded - bEnded
        return new Date(a.scheduledDate).getTime() - new Date(b.scheduledDate).getTime()
      })
      setAllCreatorActivities(sortedCreator)
      setCreatorActivities(sortedCreator.slice(0, INITIAL_SIZE))
      setAllParticipantActivities(sortedParticipant)
      setParticipantActivities(sortedParticipant.slice(0, INITIAL_SIZE))

      const allFresh = [...creatorAll, ...participantAll]
      setSelectedActivity((prev) => prev ? (allFresh.find((a) => a.id === prev.id) ?? prev) : null)
    } catch (e: unknown) {
      if (!silent) setError(getApiError(e, 'Erro ao carregar perfil.'))
    } finally {
      if (!silent) setLoading(false)
    }
  }

  function loadMoreCreator() {
    setCreatorActivities((prev) => allCreatorActivities.slice(0, prev.length + LOAD_MORE_SIZE))
  }

  function loadMoreParticipant() {
    setParticipantActivities((prev) => allParticipantActivities.slice(0, prev.length + LOAD_MORE_SIZE))
  }

  const achievements = user?.achievements ?? []

  const xpPercent = user ? Math.min(100, (user.xp / 1000) * 100) : 0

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
        <main className="max-w-7xl mx-auto px-6 space-y-12 pb-10 pt-6">
          {/* Profile card */}
          <div className="p-10 rounded-lg bg-panel-light grid gap-4">
            {/* Edit button */}
            <div className="flex justify-end">
              <button
                onClick={() => navigate('/profile/edit')}
                className="p-3 border border-hint rounded text-hint text-xs flex items-center gap-1.5 cursor-pointer hover:bg-ghost transition-colors"
              >
                <Pencil size={16} />
                Editar perfil
              </button>
            </div>

            <div className="grid gap-10">
              {/* Avatar + name */}
              <div className="grid justify-items-center gap-4">
                <div className="w-48 h-48 rounded-full overflow-hidden bg-stroke flex items-center justify-center">
                  {user?.avatar ? (
                    <img
                      src={getImageUrl(user.avatar)}
                      alt={user.name}
                      className="w-48 h-48 rounded-full object-cover"
                    />
                  ) : (
                    <User size={64} className="text-hint" />
                  )}
                </div>
                <Title>{user?.name}</Title>
              </div>

              {/* XP card + Achievements card */}
              <div className="flex justify-center gap-3 flex-wrap">
                {/* XP / Level card */}
                <div className="w-96 p-8 bg-panel rounded-lg grid content-center gap-8">
                  <div className="flex justify-between items-center">
                    <div className="grid gap-2">
                      <TextSm className='font-semibold'>Seu nível é</TextSm>
                      <Subtitle className='text-2xl font-bold'>{user?.level}</Subtitle>
                    </div>
                    <img src={imageXpLevel} alt="" className="pointer-events-none" />
                  </div>
                  <div className="grid gap-2">
                    <div className="flex items-end justify-between">
                      <Small className='font-medium' >Pontos para o próximo nível</Small>
                      <span className='font-body font-bold text-md'>
                        <>{user?.xp}/1000 <span className='font-body text-xs'>pts</span></>
                      </span>
                    </div>
                    <div className="h-1 relative">
                      <div
                        className="h-full rounded absolute left-0"
                        style={{ width: `${xpPercent}%`, background: GRADIENT }}
                      />
                      <div className="w-full h-full rounded bg-neutral-300/50" />
                    </div>
                  </div>
                </div>

                {/* Achievements card */}
                <div className="w-96 py-6 bg-panel rounded-lg flex justify-center items-center">
                  {achievements.length === 0 ? (
                    <EmptyList>Você ainda não possui conquistas.</EmptyList>
                  ) : (
                    <Carousel opts={{align: "start"}}
                      className="space-y-4">
                      <CarouselContent>
                        {achievements.map((achievement, achievementIdx) => (
                          <CarouselItem 
                            key={achievementIdx}
                            className='w-24 max-w-24 grid justify-items-center gap-2'>
                              <div className="w-20 h-20 rounded-full bg-chip flex items-center justify-center">
                                <Trophy size={32} className="text-gold" />
                              </div>
                              <span className="text-xs text-body text-center leading-4">
                                {achievement.criterion}
                              </span>
                          </CarouselItem>
                        ))}
                      </CarouselContent>
                      <CarouselPrevious type="button" className="-left-8 active:scale-95 active:translate-y-0"/>
                      <CarouselNext type="button" className="-right-8 active:scale-95 active:translate-y-0"/>
                    </Carousel>
                  )}
                </div>

              </div>
            </div>
          </div>
          {/* Minhas atividades */}
          <ActivityCardSmallSection
            title="Minhas atividades"
            activities={creatorActivities}
            emptyMessage="Você ainda não criou nenhuma atividade."
            hasMore={creatorActivities.length < allCreatorActivities.length}
            onLoadMore={loadMoreCreator}
            onActivityClick={openActivity}
          />

          {/* Histórico de atividades */}
          <ActivityCardSmallSection
            title="Histórico de atividades"
            activities={participantActivities}
            emptyMessage="Você ainda não participou de nenhuma atividade."
            hasMore={participantActivities.length < allParticipantActivities.length}
            onLoadMore={loadMoreParticipant}
            onActivityClick={openActivity}
          />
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
