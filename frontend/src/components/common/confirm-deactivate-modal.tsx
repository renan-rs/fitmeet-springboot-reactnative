import { useState } from 'react'
import { useNavigate } from 'react-router'
import { useAuth } from '@/contexts/AuthContext'
import { Buttons } from '../ui/buttons'
import { Dialog, DialogContent, DialogClose } from '@/components/ui/dialog'
import userService from '@/services/userService'
import { getApiError } from '@/utils/errors'
import { BodyText, TextError, Title } from '../ui/typography'

interface ConfirmDeactivateModalProps {
  onClose: () => void
}

export default function ConfirmDeactivateModal({ onClose }: ConfirmDeactivateModalProps) {
  const navigate = useNavigate()
  const { logout } = useAuth()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleDeactivate() {
    setLoading(true)
    setError(null)
    try {
      await userService.deactivate()
      logout()
      navigate('/login')
    } catch (e: unknown) {
      setError(getApiError(e, 'Erro ao desativar conta'))
      setLoading(false)
    }
  }

  return (
    <Dialog open onOpenChange={(open: boolean) => { if (!open) onClose() }}>
      <DialogContent showCloseButton={false} className="bg-white gap-4 rounded-lg p-12 w-full max-w-xl md:max-w-xl">
        <Title>Tem certeza que deseja desativar sua conta?</Title>
        <BodyText>
          Ao desativar sua conta, todos os seus dados e histórico de atividades serão
          permanentemente removidos.{' '}
          <strong>Esta ação é irreversível e não poderá ser desfeita.</strong>
        </BodyText>
        {error && <TextError className="text-danger">{error}</TextError>}
        <div className="mt-8 flex justify-end gap-1.5">
          <DialogClose
            render={<Buttons variant="outline-neutral" disabled={loading} className="w-auto px-6" />}
          >
            Cancelar
          </DialogClose>
          <Buttons
            variant="danger"
            onClick={handleDeactivate}
            disabled={loading}
            className="w-auto px-6"
          >
            {loading ? 'Desativando...' : 'Desativar'}
          </Buttons>
        </div>
      </DialogContent>
    </Dialog>
  )
}
