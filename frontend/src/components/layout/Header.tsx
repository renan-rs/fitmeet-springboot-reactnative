import { useNavigate } from 'react-router'
import { PlusCircle, LogOut, User } from 'lucide-react'
import { getImageUrl } from '@/utils/images'
import { useAuth } from '@/contexts/AuthContext'
import { useUser } from '@/contexts/UserContext'
import { Button } from '@/components/ui/button'
import { Logo } from '@/components/ui/Logo'

const GRADIENT = 'linear-gradient(to bottom, #00bc7d, #009966)'

interface HeaderProps {
  onCreateActivity: () => void
}

export default function Header({ onCreateActivity }: HeaderProps) {
  const navigate = useNavigate()
  const { logout } = useAuth()
  const { user } = useUser()

  function handleLogout() {
    logout()
    navigate('/sign-in')
  }

  return (
    <header className="sticky top-0 z-20 bg-white border-b border-stroke">
      <div className="max-w-[1220px] mx-auto px-6 h-[72px] flex items-center">
        <div className="flex items-center justify-between w-full">
          <button onClick={() => navigate('/home')} className="cursor-pointer">
            <Logo />
          </button>

          <div className="flex items-center gap-5 shrink-0">
            <Button size="sm" onClick={onCreateActivity}>
              <PlusCircle size={20} />
              Criar atividade
            </Button>

            {/* Avatar with gradient border, level badge and hover dropdown */}
            <div className="relative group pb-2">
              <button onClick={() => navigate('/profile')} className="cursor-pointer">
                <div className="rounded-full p-0.5 relative" style={{ background: GRADIENT }}>
                  <div className="bg-white rounded-full p-1">
                    <div className="size-11 rounded-full overflow-hidden bg-stroke">
                      {user?.avatar ? (
                        <img
                          src={getImageUrl(user.avatar)}
                          alt={user.name}
                          className="size-full object-cover"
                        />
                      ) : (
                        <div className="size-full flex items-center justify-center">
                          <User size={20} className="text-hint" />
                        </div>
                      )}
                    </div>
                  </div>
                  <div
                    className="py-1 px-2.5 rounded font-body font-bold text-xs leading-none text-white absolute -bottom-1.5 left-1/2 -translate-x-1/2 whitespace-nowrap"
                    style={{ background: GRADIENT }}
                  >
                    {user?.level ?? 0}
                  </div>
                </div>
              </button>

              <div className="absolute top-full right-0 z-50 hidden min-w-32 rounded-md border border-stroke bg-white p-1 shadow-md group-hover:block group-focus-within:block">
                <button
                  onClick={handleLogout}
                  className="flex w-full items-center gap-2 rounded px-3 py-2 font-body text-sm font-semibold text-left text-body hover:bg-ghost cursor-pointer"
                >
                  <LogOut size={16} />
                  Sair
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}
