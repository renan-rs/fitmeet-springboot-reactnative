import { useState, useEffect, useRef } from 'react'
import { ImageIcon } from 'lucide-react'
import { getImageUrl } from '@/utils/images'
import { Buttons } from '../ui/buttons'
import { Input } from '@/components/ui/input'
import { FormField } from '@/components/ui/form-field'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import activityService from '@/services/activityService'
import { getApiError } from '@/utils/errors'
import MapPicker from './map-picker'
import type { Activity, ActivityType } from '@/types'
import { Label, Small, Title } from '../ui/typography'
import { Textarea } from '../ui/textarea'

interface LatLng {
  lat: number
  lng: number
}

interface ActivityModalCreateEditProps {
  initialActivity?: Activity
  onClose: () => void
  onSuccess: (activity: Activity) => void
  onDelete?: () => void
}

export default function ActivityModalCreateEdit({
  initialActivity,
  onClose,
  onSuccess,
  onDelete,
}: ActivityModalCreateEditProps) {
  const isEdit = !!initialActivity
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [types, setTypes] = useState<ActivityType[]>([])
  const [title, setTitle] = useState(initialActivity?.title ?? '')
  const [description, setDescription] = useState(initialActivity?.description ?? '')
  const [scheduledDate, setScheduledDate] = useState(() => {
    if (initialActivity?.scheduledDate) {
      return new Date(initialActivity.scheduledDate).toISOString().slice(0, 16)
    }
    return ''
  })
  const [selectedTypeId, setSelectedTypeId] = useState<string | null>(
    initialActivity ? (types.find((t) => t.name === initialActivity.type)?.id ?? null) : null
  )
  const [location, setLocation] = useState<LatLng | undefined>(
    initialActivity
      ? { lat: initialActivity.address.latitude, lng: initialActivity.address.longitude }
      : undefined
  )
  const [isPrivate, setIsPrivate] = useState(initialActivity?.['private'] ?? false)
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(
    initialActivity?.image ? getImageUrl(initialActivity.image) : null
  )
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    activityService.getTypes().then((ts) => {
      setTypes(ts)
      if (initialActivity) {
        const match = ts.find((t) => t.name === initialActivity.type)
        if (match) setSelectedTypeId(match.id)
      }
    })
  }, [])

  function handleImageChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    if (!['image/png', 'image/jpeg'].includes(file.type)) {
      setError('A imagem deve ser PNG ou JPG.')
      return
    }
    setImageFile(file)
    setImagePreview(URL.createObjectURL(file))
    setError(null)
  }

  function validate(): string | null {
    if (!title.trim()) return 'Informe o título da atividade.'
    if (!description.trim()) return 'Informe a descrição.'
    if (!scheduledDate) return 'Informe a data e horário.'
    if (!selectedTypeId) return 'Selecione um tipo de atividade.'
    if (!location) return 'Selecione o ponto de encontro no mapa.'
    if (!imageFile && !initialActivity?.image) return 'Selecione uma imagem.'
    return null
  }

  async function handleSubmit() {
    const validationError = validate()
    if (validationError) {
      setError(validationError)
      return
    }

    setLoading(true)
    setError(null)

    const formData = new FormData()
    formData.append('title', title.trim())
    formData.append('description', description.trim())
    formData.append('typeId', selectedTypeId!)
    formData.append('address', JSON.stringify({ latitude: location!.lat, longitude: location!.lng }))
    formData.append('scheduledDate', new Date(scheduledDate).toISOString())
    formData.append('private', String(isPrivate))
    if (imageFile) formData.append('image', imageFile)

    try {
      let result: Activity
      if (isEdit) {
        result = await activityService.update(initialActivity!.id, formData)
      } else {
        result = await activityService.create(formData)
      }
      onSuccess(result)
    } catch (e: unknown) {
      setError(getApiError(e, 'Erro ao salvar atividade'))
    } finally {
      setLoading(false)
    }
  }

  async function handleDelete() {
    //if (!window.confirm('Deseja cancelar esta atividade? Esta ação não pode ser desfeita.')) return
    setLoading(true)
    setError(null)
    try {
      await activityService.delete(initialActivity!.id)
      onDelete ? onDelete() : onClose()
    } catch (e: unknown) {
      setError(getApiError(e, 'Erro ao cancelar atividade'))
      setLoading(false)
    }
  }

  return (
    <Dialog open onOpenChange={(open: boolean) => { if (!open) onClose() }}>
      <DialogContent showCloseButton={true} className="border-none bg-white md:max-w-4xl max-h-[90vh] overflow-y-auto p-12 gap-4 rounded-lg shadow-lg">
        {/* Header */}
        <div>
          <Title>{isEdit ? 'Editar atividade' : 'Nova atividade'}</Title>
        </div>

        {/* Two-column form */}
        <div className="flex flex-col md:flex-row gap-8">
          {/* ── Left column ── */}
          <div className="flex-1 min-w-0 flex flex-col gap-y-6">
            {/* Image upload */}
            <FormField label="Imagem *">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full h-32 rounded-lg border border-stroke overflow-hidden relative cursor-pointer hover:border-brand transition-colors"
              >
                {imagePreview ? (
                  <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center gap-2">
                    <ImageIcon size={32} className="text-hint" />
                    <span className="font-body text-sm text-hint">Selecionar imagem</span>
                  </div>
                )}
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg"
                className="sr-only"
                onChange={handleImageChange}
              />
            </FormField>

            <FormField label="Título *">
              <Input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ex.: Aula de Ioga"
                maxLength={70}
              />
            </FormField>

            <FormField label="Descrição *">
              <Textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Descreva a atividade..."
                maxLength={255}
                rows={4}
              />
            </FormField>

            <FormField label="Data *">
              <Input
                type="datetime-local"
                value={scheduledDate}
                onChange={(e) => setScheduledDate(e.target.value)}
              />
            </FormField>
          </div>

          {/* ── Right column ── */}
          <div className="flex-1 min-w-0 flex flex-col gap-y-6 ">
            {/* Type selector */}
            <div className="flex flex-col gap-2">
              <Label>Tipo da atividade *</Label>
              <div className="flex flex-wrap md:flex-nowrap gap-3 min-h-0 md:overflow-x-scroll md:max-w-[400px] pb-2">
                {types.map((type) => {
                  const selected = selectedTypeId === type.id
                  return (
                    <button
                      key={type.id}
                      type="button"
                      onClick={() => setSelectedTypeId(type.id)}
                      className="flex flex-col items-center gap-1 cursor-pointer"
                    >
                      <div
                        className="size-[72px] rounded-full overflow-hidden transition-all"
                        style={{
                          padding: selected ? '3px' : '0px',
                          background: selected
                            ? 'linear-gradient(to bottom, #00bc7d, #009966)'
                            : 'transparent',
                          outline: selected ? 'none' : '1px solid #e5e5e5',
                          borderRadius: '9999px',
                        }}
                      >
                        <div className="size-full rounded-full overflow-hidden bg-stroke">
                          {type.image && (
                            <img
                              src={getImageUrl(type.image)}
                              alt={type.name}
                              className="size-full object-cover"
                            />
                          )}
                        </div>
                      </div>
                      <span
                        className={`font-body text-xs text-center leading-4 ${
                          selected ? 'text-brand font-semibold' : 'text-body'
                        }`}
                      >
                        {type.name}
                      </span>
                    </button>
                  )
                })}
                {types.map((type) => {
                  const selected = selectedTypeId === type.id
                  return (
                    <button
                      key={type.id}
                      type="button"
                      onClick={() => setSelectedTypeId(type.id)}
                      className="flex flex-col items-center gap-1 cursor-pointer"
                    >
                      <div
                        className="size-[72px] rounded-full overflow-hidden transition-all"
                        style={{
                          padding: selected ? '3px' : '0px',
                          background: selected
                            ? 'linear-gradient(to bottom, #00bc7d, #009966)'
                            : 'transparent',
                          outline: selected ? 'none' : '1px solid #e5e5e5',
                          borderRadius: '9999px',
                        }}
                      >
                        <div className="size-full rounded-full overflow-hidden bg-stroke">
                          {type.image && (
                            <img
                              src={getImageUrl(type.image)}
                              alt={type.name}
                              className="size-full object-cover"
                            />
                          )}
                        </div>
                      </div>
                      <span
                        className={`font-body text-xs text-center leading-4 ${
                          selected ? 'text-brand font-semibold' : 'text-body'
                        }`}
                      >
                        {type.name}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Map picker */}
            <div className="flex flex-col gap-2">
              <Label>
                Ponto de encontro *
              </Label>
              <p className="font-body text-xs text-hint">Clique no mapa para selecionar</p>
              <div className="w-full h-45 rounded-[10px] overflow-hidden">
                <MapPicker value={location} onChange={(lat, lng) => setLocation({ lat, lng })} />
              </div>
              {location && (
                <Small className="font-body text-xs text-hint">
                  {location.lat.toFixed(5)}, {location.lng.toFixed(5)}
                </Small>
              )}
            </div>

            {/* Privacy toggle */}
            <div className="flex flex-col gap-2">
              <Label className="font-body font-semibold text-base text-body">
                Requer aprovação para participar? *
              </Label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setIsPrivate(true)}
                  className={`h-11 px-6 rounded font-body font-bold text-base transition-colors cursor-pointer ${
                    isPrivate
                      ? 'bg-body text-white'
                      : 'border border-stroke text-body hover:border-body'
                  }`}
                >
                  Sim
                </button>
                <button
                  type="button"
                  onClick={() => setIsPrivate(false)}
                  className={`h-11 px-6 rounded font-body font-bold text-base transition-colors cursor-pointer ${
                    !isPrivate
                      ? 'bg-body text-white'
                      : 'border border-stroke text-body hover:border-body'
                  }`}
                >
                  Não
                </button>
              </div>
            </div>
          </div>
        </div>

        {error && (
          <Label className="text-danger">{error}</Label>
        )}

        {/* Footer */}
        <div className="flex items-center justify-end gap-4">
          {isEdit ? (
            <>
              <Buttons
                type="button"
                variant="outline-danger"
                onClick={handleDelete}
                disabled={loading}
                className="flex-1 md:flex-none md:w-56"
              >
                Excluir atividade
              </Buttons>
              <Buttons
                type="button"
                onClick={handleSubmit}
                disabled={loading}
                className="flex-1 md:flex-none md:w-56"
              >
                {loading ? 'Salvando...' : 'Confirmar'}
              </Buttons>
            </>
          ) : (
            <Buttons
              type="button"
              onClick={handleSubmit}
              disabled={loading}
              className="flex-1 md:flex-none md:w-56"
            >
              {loading ? 'Criando...' : 'Criar'}
            </Buttons>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
