import { useState, useEffect } from 'react'
import { Users, Lock, Globe, CheckCircle2, Check, CalendarDays, UserCheck, X } from 'lucide-react'
import { getImageUrl } from '@/utils/images'
import { formatActivityDate } from '@/utils/format'
import { Buttons } from '../ui/buttons'
import { Input } from '@/components/ui/input'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { Subtitle, BodyText, Label, Title } from '@/components/ui/typography'
import { ParticipantItem } from '@/components/activity/participant-item'
import activityService from '@/services/activityService'
import { getApiError } from '@/utils/errors'
import MapView from './map-view'
import type { Activity, Participant } from '@/types'
import Spinner from '../common/spinner'
import { cn } from '@/lib/utils'

function isNearOrStarted(scheduledDate: string): boolean {
  return Date.now() >= new Date(scheduledDate).getTime() - 30 * 60 * 1000
}

function isActivityStarted(scheduledDate: string): boolean {
  return Date.now() >= new Date(scheduledDate).getTime()
}

interface ActivityModalProps {
  activity: Activity
  userId: string
  onClose: () => void
  onEdit: (activity: Activity) => void
  onActivityUpdated?: () => void
}

export default function ActivityModal({
  activity,
  userId,
  onClose,
  onEdit,
  onActivityUpdated,
}: ActivityModalProps) {
  const [participants, setParticipants] = useState<Participant[]>([])
  const [loadingParticipants, setLoadingParticipants] = useState(true)
  const [status, setStatus] = useState<'WAITING' | 'APPROVED' | 'REJECTED' | null>(
    activity.userSubscriptionStatus ?? null
  )
  const [checkedIn, setCheckedIn] = useState(false)
  const [checkInCode, setCheckInCode] = useState('')
  const [participantCount, setParticipantCount] = useState(activity.participantCount)
  const [actionLoading, setActionLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const isCreator = activity.creator.id === userId
  const isNear = isNearOrStarted(activity.scheduledDate)
  const isStarted = isActivityStarted(activity.scheduledDate)
  const isEnded = !!activity.completedAt

  useEffect(() => {
    activityService
      .getParticipants(activity.id)
      .then((ps) => {
        setParticipants(ps)
        const mine = ps.find((p) => p.userId === userId)
        if (mine?.confirmedAt) setCheckedIn(true)
      })
      .catch(() => {})
      .finally(() => setLoadingParticipants(false))
  }, [activity.id, userId])

  async function handleSubscribe() {
    setActionLoading(true)
    setError(null)
    try {
      await activityService.subscribe(activity.id)
      setStatus(activity.private ? 'WAITING' : 'APPROVED')
      const ps = await activityService.getParticipants(activity.id)
      setParticipants(ps)
      setParticipantCount((c) => c + 1)
      onActivityUpdated?.()
    } catch (e: unknown) {
      setError(getApiError(e, 'Erro ao participar da atividade'))
    } finally {
      setActionLoading(false)
    }
  }

  async function handleUnsubscribe() {
    setActionLoading(true)
    setError(null)
    try {
      await activityService.unsubscribe(activity.id)
      setStatus(null)
      const ps = await activityService.getParticipants(activity.id)
      setParticipants(ps)
      setParticipantCount((c) => Math.max(0, c - 1))
      onActivityUpdated?.()
    } catch (e: unknown) {
      setError(getApiError(e, 'Erro ao cancelar inscrição'))
    } finally {
      setActionLoading(false)
    }
  }

  async function handleCheckIn() {
    if (!checkInCode.trim()) return
    setActionLoading(true)
    setError(null)
    try {
      await activityService.checkIn(activity.id, checkInCode.trim())
      setCheckedIn(true)
    } catch (e: unknown) {
      setError(getApiError(e, 'Código de confirmação inválido'))
    } finally {
      setActionLoading(false)
    }
  }

  async function handleApprove(participantId: string, approved: boolean) {
    setError(null)
    try {
      await activityService.approve(activity.id, participantId, approved)
      setParticipants((prev) =>
        prev.map((p) =>
          p.id === participantId
            ? { ...p, subscriptionStatus: approved ? 'APPROVED' : 'REJECTED' }
            : p
        )
      )
    } catch (e: unknown) {
      setError(getApiError(e, 'Erro ao processar aprovação'))
    }
  }

  async function handleConclude() {
    //if (!window.confirm('Deseja encerrar esta atividade?')) return
    setActionLoading(true)
    setError(null)
    try {
      await activityService.conclude(activity.id)
      onActivityUpdated?.()
      onClose()
    } catch (e: unknown) {
      setError(getApiError(e, 'Erro ao encerrar atividade'))
    } finally {
      setActionLoading(false)
    }
  }

  const approvedParticipants = participants.filter(
    (p) => p.subscriptionStatus === 'APPROVED' && p.userId !== activity.creator.id
  )
  const inscribedParticipants = participants.filter((p) => p.userId !== activity.creator.id)

  function renderParticipantAction(p: Participant) {
    if (!activity.private) {
      return (
        <div className="size-7 rounded-full bg-brand flex items-center justify-center shrink-0">
          <Check size={14} className="text-white" />
        </div>
      )
    }
    if (p.subscriptionStatus === 'WAITING') {
      return (
        <div className="flex gap-1.5 shrink-0">
          <button
            onClick={() => handleApprove(p.id, true)}
            disabled={isNear}
            className="size-7 rounded-full bg-brand flex items-center justify-center cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            title="Aprovar"
          >
            <Check size={14} className="text-white" />
          </button>
          <button
            onClick={() => handleApprove(p.id, false)}
            disabled={isNear}
            className="size-7 rounded-full bg-danger flex items-center justify-center cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            title="Reprovar"
          >
            <X size={14} className="text-white" />
          </button>
        </div>
      )
    }
    if (p.subscriptionStatus === 'APPROVED') {
      return (
        <div className="size-7 rounded-full bg-brand flex items-center justify-center shrink-0 opacity-40">
          <Check size={14} className="text-white" />
        </div>
      )
    }
    if (p.subscriptionStatus === 'REJECTED') {
      return (
        <div className="size-7 rounded-full bg-danger flex items-center justify-center shrink-0 opacity-40">
          <X size={14} className="text-white" />
        </div>
      )
    }
    return null
  }

  return (
    <Dialog open onOpenChange={(open: boolean) => { if (!open) onClose() }}>
      <DialogContent className="border-none bg-white md:max-w-4xl max-h-[80vh] overflow-y-auto p-12 gap-4 rounded-lg shadow-lg">
        {/* Two-column layout */}
        <div className="flex flex-col md:flex-row flex-wrap gap-x-10 gap-y-10">

            {/* ── Left column ── */}
            <div className="flex-1 content-between flex flex-col gap-y-10">
              <div className="space-y-6">
                {activity.image && (
                  <img
                    src={getImageUrl(activity.image)}
                    alt={activity.title}
                    className="w-full rounded-lg aspect-video object-cover"
                  />
                )}
                <div className="space-y-2">
                  <Title>{activity.title}</Title>
                  <BodyText>{activity.description}</BodyText>
                </div>
                <div className="space-y-3">
                  <div className="flex items-center gap-1.5">
                    <CalendarDays size={28} className="text-brand shrink-0" />
                    <BodyText>
                      {formatActivityDate(activity.scheduledDate)}
                    </BodyText>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Users size={28} className="text-brand shrink-0" />
                    <BodyText>{participantCount} participantes</BodyText>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {activity.private ? (
                      <>
                        <Lock size={28} className="text-brand shrink-0" />
                        <BodyText>Mediante aprovação</BodyText>
                      </>
                    ) : (
                      <>
                        <Globe size={28} className="text-brand shrink-0" />
                        <BodyText>Aberta ao público</BodyText>
                      </>
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-auto">
                {/* ── ACTION AREA ── */}
                {isCreator ? (
                  isEnded ? (
                    <Buttons variant="outline-neutral" disabled className="w-56">
                      Atividade encerrada
                    </Buttons>
                  ) : isNear ? (
                    <Buttons onClick={handleConclude} disabled={actionLoading} className="w-56">
                      Encerrar atividade
                    </Buttons>
                  ) : (
                    <Buttons variant="outline-neutral" onClick={() => onEdit(activity)} className="w-56">
                      Editar
                    </Buttons>
                  )
                ) : isEnded ? (
                  <Buttons variant="outline-neutral" disabled className="w-56">
                    Atividade encerrada
                  </Buttons>
                ) : status === 'REJECTED' ? (
                  <Buttons variant="danger" disabled className="w-56">
                    Inscrição negada
                  </Buttons>
                ) : isStarted && status !== 'APPROVED' ? (
                  <Buttons variant="outline-neutral" disabled className="w-62">
                    Atividade em andamento
                  </Buttons>
                ) : status === null ? (
                  <Buttons onClick={handleSubscribe} disabled={actionLoading} className="w-56">
                    Participar
                  </Buttons>
                ) : status === 'WAITING' ? (
                  <Buttons disabled className="w-56 opacity-70">
                    Aguardando aprovação
                  </Buttons>
                ) : status === 'APPROVED' && !isNear ? (
                  <Buttons
                    variant="outline-danger"
                    onClick={handleUnsubscribe}
                    disabled={actionLoading}
                    className="w-56"
                  >
                    Desinscrever
                  </Buttons>
                ) : status === 'APPROVED' && isNear ? (
                  <div className="flex flex-col gap-3">
                    <Subtitle>Faça seu Check-in</Subtitle>
                    <div className="flex gap-2">
                      <Input
                        type="text"
                        value={checkInCode}
                        onChange={(e) =>
                          !checkedIn && setCheckInCode(e.target.value.toUpperCase().slice(0, 6))
                        }
                        disabled={checkedIn}
                        placeholder={checkedIn ? 'Presença confirmada' : 'Código de confirmação'}
                        className="flex-1 h-12"
                      />
                      <Buttons
                        onClick={handleCheckIn}
                        disabled={actionLoading || checkedIn || !checkInCode.trim()}
                        className="h-12 px-4 rounded-lg"
                      >
                        {checkedIn ? <CheckCircle2 size={20} /> : 'Confirmar'}
                      </Buttons>
                    </div>
                  </div>
                ) : null}
              </div>

              {error && <Label className="font-body text-sm text-danger">{error}</Label>}
            </div>

            {/* ── Right column ── */}
            <div className="flex-1 content-start flex flex-col gap-y-6">
              <div className="flex flex-col gap-y-2">
                <Subtitle>Ponto de encontro</Subtitle>
                <div className="min-h-48 grid flex-1">
                  <MapView lat={activity.address.latitude} lng={activity.address.longitude} />
                </div>
              </div>

              <div className="flex flex-col gap-y-2">
                <Subtitle>Participantes</Subtitle>
                <div className={cn("max-h-46 overflow-y-auto space-y-3", isCreator && isNear && !isEnded ? "max-h-48" : "max-h-60")}>
                  {/* Organizer always first */}
                  <ParticipantItem
                    name={activity.creator.name}
                    avatarUrl={activity.creator.avatar ? getImageUrl(activity.creator.avatar) : undefined}
                    role="Organizador"
                  />

                  {/* Participants list */}
                  {loadingParticipants ? (
                    <div className="flex justify-center py-2">
                      <Spinner />
                    </div>
                  ) : isCreator ? (
                    inscribedParticipants.map((p) => (
                      <ParticipantItem
                        key={p.id}
                        name={p.name}
                        avatarUrl={p.avatar ? getImageUrl(p.avatar) : undefined}
                        actions={renderParticipantAction(p)}
                      />
                    ))
                  ) : (
                    approvedParticipants.map((p) => (
                      <ParticipantItem
                        key={p.id}
                        name={p.name}
                        avatarUrl={p.avatar ? getImageUrl(p.avatar) : undefined}
                      />
                    ))
                  )}
                </div>
              </div>

              {/* Check-in code — organizer only, 30min before start */}
              {isCreator && isNear && !isEnded && (
                <div className="mt-auto p-6 space-y-1 rounded-lg bg-neutral-100">
                  <Label className="font-body font-semibold text-body flex items-center gap-2">
                    <UserCheck size={24} className="text-brand shrink-0" />
                    Código de check-in
                  </Label>
                  <span className="text-black text-3xl font-display">
                    {activity.confirmationCode}
                  </span>
                </div>
              )}
            </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
