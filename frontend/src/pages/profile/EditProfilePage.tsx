import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router'
import { Camera, ChevronLeft, Trash2, User } from 'lucide-react'
import { Buttons } from '@/components/ui/buttons'
import { Input } from '@/components/ui/input'
import { FormField } from '@/components/ui/form-field'
import { PasswordInput } from '@/components/ui/password-input'
import { CategoryBubble } from '@/components/ui/category-bubble'
import Header from '@/components/layout/header'
import Spinner from '@/components/common/spinner'
import { useUser } from '@/contexts/UserContext'
import userService from '@/services/userService'
import { getApiError } from '@/utils/errors'
import activityService from '@/services/activityService'
import { getImageUrl } from '@/utils/images'
import type { ActivityType } from '@/types'
import { BodyText, TextError } from '@/components/ui/typography'
import ConfirmDeactivateModal from '@/components/common/confirm-deactivate-modal'
import ActivityModalCreateEdit from '@/components/activity/activity-modal-create-edit'
import { useActivityModals } from '@/hooks/useActivityModals'

export default function EditProfilePage() {
  const navigate = useNavigate()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const { user, refreshUser } = useUser()
  const hasInitializedForm = useRef(false)

  const [types, setTypes] = useState<ActivityType[]>([])

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null)
  const [selectedPrefs, setSelectedPrefs] = useState<string[]>([])

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [avatarLoading, setAvatarLoading] = useState(false)
  const [errors, setErrors] = useState<{ name?: string; email?: string; password?: string }>({})
  const [error, setError] = useState<string | null>(null)
  const [showDeactivate, setShowDeactivate] = useState(false)

  const {
      handleCreateActivity,
      showFormModal, editingActivity,
      handleFormClose, handleFormSuccess, handleFormDelete
    } = useActivityModals(() => {})

  useEffect(() => {
    if (user && !hasInitializedForm.current) {
      hasInitializedForm.current = true
      setName(user.name)
      setEmail(user.email)
      setAvatarPreview(user.avatar ? getImageUrl(user.avatar) : null)
    }
  }, [user])

  useEffect(() => {
    Promise.all([
      activityService.getTypes(),
      userService.getPreferences(),
    ])
      .then(([typesRes, prefsRes]) => {
        setTypes(typesRes)
        setSelectedPrefs(prefsRes.map((p) => p.typeId))
      })
      .finally(() => setLoading(false))
  }, [])

  function validate(): boolean {
    const errs: { name?: string; email?: string; password?: string } = {}
    if (!name.trim()) errs.name = 'Nome é obrigatório'
    else if (!/^[a-zA-ZÀ-ÿ\s\-.]+$/.test(name.trim())) errs.name = 'Nome deve conter apenas letras, espaço, hífen ou ponto'
    else if (/(.)\1{2,}/i.test(name.trim())) errs.name = 'Nome não pode ter 3 ou mais letras iguais seguidas'

    if (!email.trim()) errs.email = 'E-mail é obrigatório'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) errs.email = 'Formato de e-mail inválido'

    if (password && password.trim().length < 6) errs.password = 'Senha deve ter pelo menos 6 caracteres'

    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  async function handleAvatarChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    if (!['image/png', 'image/jpeg'].includes(file.type)) {
      setError('A imagem deve ser PNG ou JPG.')
      return
    }
    setAvatarPreview(URL.createObjectURL(file))
    setAvatarLoading(true)
    setError(null)
    try {
      await userService.updateAvatar(file)
      await refreshUser()
    } catch (e: unknown) {
      setError(getApiError(e, 'Erro ao atualizar foto de perfil'))
    } finally {
      setAvatarLoading(false)
    }
  }

  async function handleSave() {
    if (!validate()) return

    setSaving(true)
    setError(null)
    try {
      const body: { name?: string; email?: string; password?: string } = {
        name: name.trim(),
        email: email.trim(),
      }
      if (password.trim()) body.password = password.trim()

      await Promise.all([
        userService.updateProfile(body),
        userService.definePreferences(selectedPrefs),
      ])
      await refreshUser()
      navigate('/profile')
    } catch (e: unknown) {
      setError(getApiError(e, 'Erro ao salvar perfil'))
    } finally {
      setSaving(false)
    }
  }

  function togglePref(typeId: string) {
    setSelectedPrefs((prev) =>
      prev.includes(typeId) ? prev.filter((id) => id !== typeId) : [...prev, typeId]
    )
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <Spinner />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-white">
      <Header onCreateActivity={handleCreateActivity} />

      <main className="max-w-7xl mx-auto px-6 space-y-14">
        <div className="w-full sm:max-w-80 mx-auto py-10">
          <button
            onClick={() => navigate('/profile')}
            className="mb-10 flex items-center gap-1.5 cursor-pointer"
          >
            <ChevronLeft size={20} />
            <BodyText className="font-bold">Voltar para o perfil</BodyText>
          </button>

          {/* Avatar */}
          <div className="w-max mx-auto relative">
            <div className="w-48 h-48 rounded-full overflow-hidden bg-stroke flex items-center justify-center">
              {avatarPreview ? (
                <img src={avatarPreview} alt="Avatar" className="size-full object-cover" />
              ) : (
                <User size={64} className="text-hint" />
              )}
            </div>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={avatarLoading}
              className="absolute bottom-2 right-2 size-10 rounded-full bg-white shadow flex items-center justify-center cursor-pointer disabled:opacity-60"
              aria-label="Alterar foto"
            >
              <Camera size={20} className="text-body" />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg"
              className="sr-only"
              onChange={handleAvatarChange}
            />
          </div>

          {/* Form fields */}
          <div className="space-y-4 mt-10 mb-6">
            <FormField label="Nome completo *" error={errors.name}>
              <Input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex.: João Silva"
                error={!!errors.name}
              />
            </FormField>

            <FormField label="CPF">
              <Input
                type="text"
                value={user?.cpf ?? ''}
                disabled
                placeholder="Ex.: 123.456.789-01"
              />
            </FormField>

            <FormField label="E-mail *" error={errors.email}>
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Ex.: joao@email.com"
                error={!!errors.email}
              />
            </FormField>

            <FormField label="Senha" error={errors.password}>
              <PasswordInput
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Ex.: joao123"
                error={!!errors.password}
              />
            </FormField>

            <FormField label="Preferências">
              <div className="p-1 flex overflow-x-auto gap-2">
                {types.map((type) => (
                  <CategoryBubble
                    key={type.id}
                    name={type.name}
                    imageUrl={type.image ? getImageUrl(type.image) : undefined}
                    selected={selectedPrefs.includes(type.id)}
                    onClick={() => togglePref(type.id)}
                    className="shrink-0"
                  />
                ))}
              </div>
            </FormField>
          </div>

          {error && <TextError className="text-danger mb-4">{error}</TextError>}

          <div className="flex gap-1.5">
            <Buttons
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="flex-1"
            >
              {saving ? 'Salvando...' : 'Editar'}
            </Buttons>
            <Buttons
              type="button"
              variant="outline-neutral"
              onClick={() => navigate('/profile')}
              disabled={saving}
              className="flex-1"
            >
              Cancelar
            </Buttons>
          </div>

          <button
            type="button"
            onClick={() => setShowDeactivate(true)}
            className="h-12 p-3 mt-6 text-danger flex items-center justify-center gap-1 mx-auto cursor-pointer hover:opacity-80 transition-opacity"
          >
            <Trash2 size={16} />
            Desativar minha conta
          </button>
        </div>
      </main>

      {showDeactivate && (
        <ConfirmDeactivateModal onClose={() => setShowDeactivate(false)} />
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
