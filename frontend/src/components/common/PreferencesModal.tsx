import { useState } from 'react'
import { getApiError } from '@/utils/errors'
import { getImageUrl } from '@/utils/images'
import { Buttons } from '../ui/buttons'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import userService from '@/services/userService'
import type { ActivityType } from '@/types'
import { Title } from '../ui/typography'
import { CategoryBubble } from '../ui/category-bubble'

interface PreferencesModalProps {
  types: ActivityType[]
  onClose: () => void
}

export default function PreferencesModal({ types, onClose }: PreferencesModalProps) {
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  function toggle(id: string) {
    setSelected((prev) => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  async function handleConfirm() {
    if (selected.size === 0) { onClose(); return }
    setSaving(true)
    setError(null)
    try {
      await userService.definePreferences(Array.from(selected))
      onClose()
    } catch (e: unknown) {
      setError(getApiError(e, 'Erro ao salvar preferências.'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open onOpenChange={(open: boolean) => { if (!open) onClose() }}>
      <DialogContent showCloseButton={false} className="bg-white rounded-xl p-8 w-full max-w-xl md:max-w-xl flex flex-col gap-6">
        <div className="flex items-center justify-center">
          <Title>Selecione as suas atividades preferidas</Title>
        </div>

        <div className="grid grid-cols-4 gap-6 justify-items-center">
          {types.map((type) => {
            return (
              <CategoryBubble
              key={type.id}
              name={type.name}
              imageUrl={type.image ? getImageUrl(type.image) : undefined}
              selected={selected.has(type.id)}
              onClick={() => toggle(type.id)}
            />
            )
          })}
        </div>

        {error && <p className="font-body text-sm text-danger text-center">{error}</p>}
        <div className="flex gap-3 justify-center pt-2">
          <Buttons variant="outline-neutral" onClick={onClose} className="flex-1 px-6">
            Pular
          </Buttons>
          <Buttons onClick={handleConfirm} disabled={saving} className="flex-1 px-6">
            {saving ? 'Salvando...' : 'Confirmar'}
          </Buttons>
        </div>
      </DialogContent>
    </Dialog>
  )
}
