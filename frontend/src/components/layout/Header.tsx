import { useNavigate } from 'react-router'
import { PlusCircle, LogOut, User } from 'lucide-react'
import { getImageUrl } from '@/utils/images'
import { useAuth } from '@/contexts/AuthContext'
import { useUser } from '@/contexts/UserContext'
import { Buttons } from '@/components/ui/buttons'
import { Logo } from '@/components/ui/logo'
import { ParticipantItem } from '../activity/participant-item'

const GRADIENT = 'linear-gradient(to bottom, #00bc7d, #009966)'

interface HeaderProps {
  onCreateActivity?: () => void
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
      <div className="max-w-7xl mx-auto px-6 h-18 flex items-center">
        <div className="flex items-center justify-between w-full">
          <button onClick={() => navigate('/home')} className="cursor-pointer">
            <Logo />
          </button>

          <div className="flex items-center gap-5 shrink-0">
            {onCreateActivity && (
              <Buttons className='w-auto px-3 h-10 gap-x-1' size="sm" onClick={onCreateActivity}>
                <PlusCircle size={20} />
                Criar atividade
              </Buttons>
            )}

            <div className="relative group">
              {/* Avatar with gradient border, level badge and hover dropdown */}
              <button onClick={() => navigate('/profile')} className="cursor-pointer">
                <ParticipantItem
                  name={user?.name}
                  avatarUrl={user?.avatar ? getImageUrl(user.avatar) : undefined}
                  level={user?.level}
                  onlyIcon={true}
                />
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
