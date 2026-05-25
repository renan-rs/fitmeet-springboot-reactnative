import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, act } from '@testing-library/react'
import ActivityModal from '@/components/activity/activity-modal'
import type { Activity, Participant } from '@/types'

// --- Mocks ---

// Dialog do base-ui usa portais e APIs do browser não disponíveis no jsdom
vi.mock('@/components/ui/dialog', () => ({
  Dialog: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  DialogContent: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}))

// Leaflet não funciona em jsdom
vi.mock('@/components/activity/MapView', () => ({
  default: () => <div data-testid="map-view" />,
}))

vi.mock('@/utils/images', () => ({
  getImageUrl: (filename: string) => `http://localhost:4566/images/${filename}`,
}))

vi.mock('@/services/activityService', () => ({
  default: {
    getParticipants: vi.fn(),
    subscribe: vi.fn(),
    unsubscribe: vi.fn(),
    checkIn: vi.fn(),
    approve: vi.fn(),
    conclude: vi.fn(),
  },
}))

import activityService from '@/services/activityService'
const mockGetParticipants = vi.mocked(activityService.getParticipants)

// --- Helpers ---

// Atividade de referência: começa às 10:00 de um dia fixo
const SCHEDULED = '2025-06-15T10:00:00'

// Horários para controlar a regra dos 30 minutos
const NOT_NEAR = new Date('2025-06-15T08:00:00') // 2h antes — fora da janela
const NEAR     = new Date('2025-06-15T09:45:00') // 15min antes — dentro da janela
const STARTED  = new Date('2025-06-15T10:30:00') // depois do início

function makeActivity(overrides?: Partial<Activity>): Activity {
  return {
    id: 'act-1',
    title: 'Corrida no Parque',
    description: 'Uma corrida tranquila pelo parque',
    type: 'Corrida',
    confirmationCode: 'ABC123',
    participantCount: 5,
    image: '',
    address: { latitude: -23.55, longitude: -46.63 },
    scheduledDate: SCHEDULED,
    createdAt: '2025-06-01T10:00:00',
    completedAt: '',
    creator: { id: 'creator-1', name: 'Ana Organizadora', avatar: '' },
    userSubscriptionStatus: null,
    private: false,
    ...overrides,
  }
}

const VIEWER_ID   = 'viewer-1'   // usuário participante (não é o criador)
const CREATOR_ID  = 'creator-1'  // mesmo id do activity.creator.id

const defaultProps = {
  onClose: vi.fn(),
  onEdit: vi.fn(),
  onActivityUpdated: vi.fn(),
}

// --- Testes ---

describe('ActivityModal — botões de ação do participante', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    // Por padrão não há participantes; cada teste pode sobrescrever
    mockGetParticipants.mockResolvedValue([])
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.clearAllMocks()
  })

  it('exibe "Participar" quando o usuário não está inscrito e a atividade não começou', async () => {
    vi.setSystemTime(NOT_NEAR)
    render(
      <ActivityModal
        activity={makeActivity({ userSubscriptionStatus: null })}
        userId={VIEWER_ID}
        {...defaultProps}
      />
    )
    await act(async () => { await vi.runAllTimersAsync() })
    expect(screen.getByRole('button', { name: /participar/i })).toBeInTheDocument()
  })

  it('exibe "Aguardando aprovação" (desabilitado) quando status é WAITING', async () => {
    vi.setSystemTime(NOT_NEAR)
    render(
      <ActivityModal
        activity={makeActivity({ userSubscriptionStatus: 'WAITING' })}
        userId={VIEWER_ID}
        {...defaultProps}
      />
    )
    await act(async () => { await vi.runAllTimersAsync() })
    const btn = screen.getByRole('button', { name: /aguardando aprovação/i })
    expect(btn).toBeDisabled()
  })

  it('exibe "Desinscrever" quando APPROVED e fora da janela de 30min', async () => {
    vi.setSystemTime(NOT_NEAR)
    render(
      <ActivityModal
        activity={makeActivity({ userSubscriptionStatus: 'APPROVED' })}
        userId={VIEWER_ID}
        {...defaultProps}
      />
    )
    await act(async () => { await vi.runAllTimersAsync() })
    expect(screen.getByRole('button', { name: /desinscrever/i })).toBeInTheDocument()
  })

  it('exibe formulário de check-in quando APPROVED e dentro da janela de 30min', async () => {
    vi.setSystemTime(NEAR)
    render(
      <ActivityModal
        activity={makeActivity({ userSubscriptionStatus: 'APPROVED' })}
        userId={VIEWER_ID}
        {...defaultProps}
      />
    )
    await act(async () => { await vi.runAllTimersAsync() })
    // O formulário tem um input de código e o título "Faça seu Check-in"
    expect(screen.getByText(/faça seu check-in/i)).toBeInTheDocument()
    expect(screen.getByPlaceholderText(/código de confirmação/i)).toBeInTheDocument()
  })

  it('exibe input desabilitado com "Presença confirmada" quando check-in já foi feito', async () => {
    vi.setSystemTime(NEAR)

    // Simula que o participante já fez check-in (confirmedAt preenchido)
    const participants: Participant[] = [{
      id: 'p-1',
      userId: VIEWER_ID,
      name: 'João',
      avatar: '',
      subscriptionStatus: 'APPROVED',
      confirmedAt: '2025-06-15T09:50:00',
    }]
    mockGetParticipants.mockResolvedValue(participants)

    render(
      <ActivityModal
        activity={makeActivity({ userSubscriptionStatus: 'APPROVED' })}
        userId={VIEWER_ID}
        {...defaultProps}
      />
    )

    // vi.useFakeTimers() bloqueia o polling interno do RTL (findBy*/waitFor usam setTimeout).
    // Avançar todos os timers fake desbloqueia as promises do useEffect e atualiza o estado.
    await act(async () => { await vi.runAllTimersAsync() })

    const input = screen.getByPlaceholderText(/presença confirmada/i)
    expect(input).toBeDisabled()
  })

  it('exibe "Inscrição negada" (desabilitado) quando status é REJECTED', async () => {
    vi.setSystemTime(NOT_NEAR)
    render(
      <ActivityModal
        activity={makeActivity({ userSubscriptionStatus: 'REJECTED' })}
        userId={VIEWER_ID}
        {...defaultProps}
      />
    )
    await act(async () => { await vi.runAllTimersAsync() })
    const btn = screen.getByRole('button', { name: /inscrição negada/i })
    expect(btn).toBeDisabled()
  })

  it('exibe "Atividade encerrada" (desabilitado) quando completedAt está preenchido', async () => {
    vi.setSystemTime(NOT_NEAR)
    render(
      <ActivityModal
        activity={makeActivity({ completedAt: '2025-06-15T12:00:00' })}
        userId={VIEWER_ID}
        {...defaultProps}
      />
    )
    await act(async () => { await vi.runAllTimersAsync() })
    // Pode aparecer mais de uma vez (participante e organizador têm o mesmo texto)
    const buttons = screen.getAllByRole('button', { name: /atividade encerrada/i })
    buttons.forEach((btn) => expect(btn).toBeDisabled())
  })

  it('exibe "Atividade em andamento" quando atividade já começou e usuário não está inscrito', async () => {
    // Atividade começou → isStarted=true, status=null → não pode mais se inscrever
    vi.setSystemTime(STARTED)
    render(
      <ActivityModal
        activity={makeActivity({ userSubscriptionStatus: null })}
        userId={VIEWER_ID}
        {...defaultProps}
      />
    )
    await act(async () => { await vi.runAllTimersAsync() })
    expect(screen.getByRole('button', { name: /atividade em andamento/i })).toBeDisabled()
  })
})

describe('ActivityModal — visão do organizador', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    mockGetParticipants.mockResolvedValue([])
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.clearAllMocks()
  })

  it('exibe botão "Editar" quando fora da janela de 30min', async () => {
    vi.setSystemTime(NOT_NEAR)
    render(
      <ActivityModal
        activity={makeActivity()}
        userId={CREATOR_ID}
        {...defaultProps}
      />
    )
    await act(async () => { await vi.runAllTimersAsync() })
    expect(screen.getByRole('button', { name: /editar/i })).toBeInTheDocument()
  })

  it('exibe "Encerrar atividade" e oculta "Editar" quando dentro da janela de 30min', async () => {
    vi.setSystemTime(NEAR)
    render(
      <ActivityModal
        activity={makeActivity()}
        userId={CREATOR_ID}
        {...defaultProps}
      />
    )
    await act(async () => { await vi.runAllTimersAsync() })
    expect(screen.getByRole('button', { name: /encerrar atividade/i })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /editar/i })).not.toBeInTheDocument()
  })

  it('exibe o código de check-in quando dentro da janela de 30min', async () => {
    vi.setSystemTime(NEAR)
    render(
      <ActivityModal
        activity={makeActivity({ confirmationCode: 'XY99ZZ' })}
        userId={CREATOR_ID}
        {...defaultProps}
      />
    )
    await act(async () => { await vi.runAllTimersAsync() })
    expect(screen.getByText('XY99ZZ')).toBeInTheDocument()
  })

  it('oculta o código de check-in quando fora da janela de 30min', async () => {
    vi.setSystemTime(NOT_NEAR)
    render(
      <ActivityModal
        activity={makeActivity({ confirmationCode: 'XY99ZZ' })}
        userId={CREATOR_ID}
        {...defaultProps}
      />
    )
    await act(async () => { await vi.runAllTimersAsync() })
    expect(screen.queryByText('XY99ZZ')).not.toBeInTheDocument()
  })

  it('exibe "Atividade encerrada" (desabilitado) quando completedAt está preenchido', async () => {
    vi.setSystemTime(NOT_NEAR)
    render(
      <ActivityModal
        activity={makeActivity({ completedAt: '2025-06-15T12:00:00' })}
        userId={CREATOR_ID}
        {...defaultProps}
      />
    )
    await act(async () => { await vi.runAllTimersAsync() })
    const btn = screen.getAllByRole('button', { name: /atividade encerrada/i })[0]
    expect(btn).toBeDisabled()
  })

  it('desabilita os botões de aprovar/reprovar quando dentro da janela de 30min', async () => {
    vi.setSystemTime(NEAR)

    // Participante aguardando aprovação em atividade privada
    const participants: Participant[] = [{
      id: 'p-1',
      userId: 'user-waiting',
      name: 'Maria',
      avatar: '',
      subscriptionStatus: 'WAITING',
      confirmedAt: null,
    }]
    mockGetParticipants.mockResolvedValue(participants)

    render(
      <ActivityModal
        activity={makeActivity({ private: true })}
        userId={CREATOR_ID}
        {...defaultProps}
      />
    )

    // Avança os fake timers para desbloquear o useEffect que carrega os participantes
    await act(async () => { await vi.runAllTimersAsync() })

    const approveBtn = screen.getByTitle('Aprovar')
    const rejectBtn  = screen.getByTitle('Reprovar')
    expect(approveBtn).toBeDisabled()
    expect(rejectBtn).toBeDisabled()
  })
})
