import { useUser } from '@/contexts/UserContext'
import Header from '@/components/layout/Header'

const handleCreateActivity = () => {return};

export default function HomePage() {
  const { user } = useUser()

  return (
    <div className="min-h-screen bg-white">
      <Header onCreateActivity={handleCreateActivity} />
            <h2 className="font-display text-[28px] leading-8 text-heading">
              {user?.name}
            </h2>
    </div>
  )
}
