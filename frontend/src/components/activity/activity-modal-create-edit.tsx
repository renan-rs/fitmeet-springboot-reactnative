import { useState, useEffect, useRef } from 'react'
import { ImageIcon } from 'lucide-react'
import { getImageUrl } from '@/utils/images'
import { Buttons } from '../ui/buttons'
import { Input } from '@/components/ui/input'
import { FormField } from '@/components/ui/form-field'
import { Dialog, DialogClose, DialogContent } from '@/components/ui/dialog'
import activityService from '@/services/activityService'
import { getApiError } from '@/utils/errors'
import MapPicker from './map-picker'
import type { Activity, ActivityType } from '@/types'
import { Label, TextError, TextSm, Title } from '../ui/typography'
import { Textarea } from '../ui/textarea'
import { CategoryBubble } from '../ui/category-bubble'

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
      //return new Date(initialActivity.scheduledDate).toISOString().slice(0, 16)
      const date = new Date(initialActivity.scheduledDate)
      const offsetMs = date.getTimezoneOffset() * 60 * 1000
      return new Date(date.getTime() - offsetMs).toISOString().slice(0, 16)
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
  //const [userTimezone, setUserTimezone] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    activityService.getTypes().then((ts) => {
      setTypes(ts)
      if (initialActivity) {
        const match = ts.find((t) => t.name === initialActivity.type)
        if (match) setSelectedTypeId(match.id)
      }
      //const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
      //setUserTimezone(tz);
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
      <DialogContent className="border-none bg-white w-full sm:max-w-2xl md:max-w-3xl max-h-[90vh] overflow-y-auto p-12 gap-12 rounded-lg shadow-lg">
        <Title>{isEdit ? 'Editar atividade' : 'Nova atividade'}</Title>

        <div className="flex flex-col gap-10 ">

          {/* Two-column form */}
          <div className="flex flex-col md:flex-row gap-12">
            {/* ── Left column ── */}
            <div className="flex-1 flex flex-col gap-4">
              <FormField label="Imagem *">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full h-32 rounded-lg border border-stroke cursor-pointer hover:border-brand transition-colors"
                >
                  {imagePreview ? (
                    <img src={imagePreview} alt="Preview" className="w-full h-32 object-cover" />
                  ) : (
                    <div className="w-full h-32 flex flex-col items-center justify-center gap-2">
                      <ImageIcon size={32} className="text-hint" />
                      <TextSm className="text-hint">Selecionar imagem</TextSm>
                    </div>
                  )}
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg"
                  className="sr-only"
                  onChange={handleImageChange}
                  required
                />
              </FormField>
              <FormField label="Título *">
                <Input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Ex.: Aula de Ioga"
                  maxLength={70}
                  required
                />
              </FormField>
              <FormField label="Descrição *">
                <Textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Descreva a atividade..."
                  maxLength={255}
                  rows={4}
                  required
                />
              </FormField>
              <FormField label="Data *">
                <Input
                  type="datetime-local"
                  value={scheduledDate}
                  onChange={(e) => setScheduledDate(e.target.value)}
                  required
                />
              </FormField>
            </div>

            {/* ── Right column ── */}
            <div className="flex-1 flex flex-col gap-6">
              {/* Type selector */}
              <div className="flex flex-col gap-1.5">
                <Label>Tipo da atividade <span className='text-danger'>*</span></Label>
                <div className="flex flex-nowrap gap-2 overflow-x-auto w-full md:max-w-80 pb-2">
                  {types.map((type) => {
                    const selected = selectedTypeId === type.id
                    return (
                      <CategoryBubble
                        key={type.id}
                        name={type.name}
                        imageUrl={getImageUrl(type.image)}
                        selected={selected}
                        onClick={() => setSelectedTypeId(type.id)}
                      />
                    )
                  })}
                </div>
              </div>

              {/* Map picker */}
              <div className="flex flex-col gap-1.5">
                <Label>Ponto de encontro <span className='text-danger'>*</span></Label>
                <div className="flex w-full md:max-w-80 h-52 rounded-lg overflow-hidden">
                  <MapPicker value={location} onChange={(lat, lng) => setLocation({ lat, lng })} />
                </div>
                {/*}
                {location && (
                  <Small className="text-hint">
                    {location.lat.toFixed(5)}, {location.lng.toFixed(5)}
                  </Small>
                )}
                */}
              </div>

              {/* Privacy toggle */}
              <div className="flex flex-col gap-1.5">
                <Label>Requer aprovação para participar? <span className='text-danger'>*</span></Label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setIsPrivate(true)}
                    className={`px-6 py-3 rounded font-body font-bold text-base transition-colors cursor-pointer ${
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
                    className={`px-6 py-3 rounded font-body font-bold text-base transition-colors cursor-pointer ${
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
            <TextError className="text-danger">{error}</TextError>
          )}

          <div className="flex-1 flex items-center justify-end gap-2">
            {isEdit ? (
              <>
                <Buttons
                  type="button"
                  variant="outline-danger"
                  onClick={handleDelete}
                  disabled={loading}
                >
                  Cancelar atividade
                </Buttons>
                <Buttons
                  type="button"
                  onClick={handleSubmit}
                  disabled={loading}
                >
                  {loading ? 'Salvando...' : 'Confirmar'}
                </Buttons>
              </>
            ) : (
              <>
                <DialogClose
                  render={<Buttons variant="outline-neutral" disabled={loading} />}
                >
                  Cancelar
                </DialogClose>
                <Buttons
                  type="button"
                  onClick={handleSubmit}
                  disabled={loading}
                >
                  {loading ? 'Criando...' : 'Criar'}
                </Buttons>
              </>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
