import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router'
import { Trophy, Pencil, User } from 'lucide-react'
import Header from '@/components/layout/header'
import Spinner from '@/components/common/spinner'
import { useUser } from '@/contexts/UserContext'
import { getImageUrl } from '@/utils/images'
import imageXpLevel from '@/assets/image_xp_level.png'
import { BodyText, EmptyList, Label, Small, Subtitle, TextSm, Title } from '@/components/ui/typography'

const GRADIENT = 'linear-gradient(to right, #009966, #00bc7d)'

export default function ProfilePage() {
  const navigate = useNavigate()
  const carouselRef = useRef<HTMLDivElement>(null)
  const { user, refreshUser } = useUser()

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [activeDot, setActiveDot] = useState(0)

  const handleCreateActivity = () => {};

  useEffect(() => {
    loadAll()
  }, [])

  async function loadAll(silent = false) {
    if (!silent) {
      setLoading(false)
      setError(null)
    }
  }

  function handleCarouselScroll() {
    if (!carouselRef.current) return
    const page = Math.round(carouselRef.current.scrollLeft / carouselRef.current.offsetWidth)
    setActiveDot(page)
  }

  function scrollToPage(page: number) {
    if (!carouselRef.current) return
    carouselRef.current.scrollLeft = page * carouselRef.current.offsetWidth
    setActiveDot(page)
  }

  const achievements = user?.achievements ?? []
  const achievementPages: (typeof achievements)[] = []
  for (let i = 0; i < achievements.length; i += 3) {
    achievementPages.push(achievements.slice(i, i + 3))
  }

  const xpPercent = user ? Math.min(100, (user.xp / 1000) * 100) : 0

  return (
    <div className="min-h-screen bg-white">
      <Header onCreateActivity={handleCreateActivity} />

      {loading ? (
        <div className="flex items-center justify-center py-40">
          <Spinner />
        </div>
      ) : error ? (
        <p className="font-body text-sm text-danger text-center py-40">{error}</p>
      ) : (
        <main className="max-w-7xl mx-auto px-6 space-y-12 pb-10 pt-6">
          {/* Profile card */}
          <div className="p-10 rounded-lg bg-neutral-100 grid gap-4">
            {/* Edit button */}
            <div className="flex justify-end">
              <button
                onClick={() => navigate('/profile/edit')}
                className="p-3 border border-neutral-400 rounded text-neutral-400 text-xs flex items-center gap-1.5 cursor-pointer hover:bg-neutral-200 transition-colors"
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
                <div className="w-96 p-8 bg-neutral-200/50 rounded-lg grid content-center gap-8">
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
                <div className="w-96 py-6 bg-neutral-200/50 rounded-lg flex justify-center items-center">
                  {achievementPages.length === 0 ? (
                    <EmptyList>Nenhuma conquista ainda.</EmptyList>
                  ) : (
                    <div className="space-y-4">
                      <div
                        ref={carouselRef}
                        onScroll={handleCarouselScroll}
                        className="flex w-80 overflow-x-scroll snap-x snap-mandatory scroll-smooth no-scrollbar"
                      >
                        {achievementPages.map((page, pageIdx) => (
                          <div
                            key={pageIdx}
                            className="flex shrink-0 w-80 snap-start gap-4 px-4"
                          >
                            {page.map((a) => (
                              <div key={a.id} className="flex-1 grid justify-items-center gap-2">
                                <div className="w-20 h-20 rounded-full bg-neutral-300/50 flex items-center justify-center">
                                  <Trophy size={32} className="text-gold" />
                                </div>
                                <span className="text-xs text-body text-center leading-4">
                                  {a.criterion}
                                </span>
                              </div>
                            ))}
                          </div>
                        ))}
                      </div>
                      {achievementPages.length > 1 && (
                        <div className="flex justify-center gap-2">
                          {achievementPages.map((_, i) => (
                            <button
                              key={i}
                              onClick={() => scrollToPage(i)}
                              className={`size-2 rounded-full cursor-pointer transition-colors ${
                                i === activeDot ? 'bg-brand' : 'bg-neutral-300'
                              }`}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </main>
      )}

    </div>
  )
}
