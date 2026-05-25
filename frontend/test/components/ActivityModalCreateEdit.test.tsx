import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor, fireEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { Activity, ActivityType } from '@/types'

// --- Mocks ---

vi.mock('@/components/ui/dialog', () => ({
  Dialog: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  DialogContent: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  DialogClose: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}))

// MapPicker usa Leaflet — substituímos por um botão simples que chama onChange
// para poder simular a seleção de um ponto nos testes
vi.mock('@/components/activity/map-picker', () => ({
  default: ({ onChange }: { onChange: (lat: number, lng: number) => void }) => (
    <button type="button" data-testid="map-picker" onClick={() => onChange(-23.55, -46.63)}>
      Selecionar ponto
    </button>
  ),
}))

vi.mock('@/utils/images', () => ({
  getImageUrl: (f: string) => `http://localhost:4566/images/${f}`,
}))

vi.mock('@/services/activityService', () => ({
  default: {
    getTypes: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  },
}))

import activityService from '@/services/activityService'
import ActivityModalCreateEdit from '@/components/activity/activity-modal-create-edit'
const mockGetTypes = vi.mocked(activityService.getTypes)
const mockCreate   = vi.mocked(activityService.create)

// --- Helpers ---

const mockTypes: ActivityType[] = [
  { id: 'type-1', name: 'Corrida', description: '', image: '' },
  { id: 'type-2', name: 'Ciclismo', description: '', image: '' },
]

const defaultProps = {
  onClose: vi.fn(),
  onSuccess: vi.fn(),
  onDelete: vi.fn(),
}

// --- Testes ---

describe('ActivityModalCreateEdit — validações do formulário (modo criar)', () => {
  beforeEach(() => {
    // Tipos carregados corretamente por padrão
    mockGetTypes.mockResolvedValue(mockTypes)
    vi.clearAllMocks()
    // Re-aplicar após clearAllMocks
    mockGetTypes.mockResolvedValue(mockTypes)
  })

  async function renderAndSubmit() {
    const user = userEvent.setup()
    render(<ActivityModalCreateEdit {...defaultProps} />)
    // Aguarda os tipos carregarem antes de tentar submeter
    await screen.findByText('Corrida')
    await user.click(screen.getByRole('button', { name: /criar/i }))
    return user
  }

  it('exibe erro de título quando o campo está vazio', async () => {
    await renderAndSubmit()
    expect(screen.getByText(/informe o título/i)).toBeInTheDocument()
    expect(mockCreate).not.toHaveBeenCalled()
  })

  it('exibe erro de descrição quando título está preenchido mas descrição não', async () => {
    const user = userEvent.setup()
    render(<ActivityModalCreateEdit {...defaultProps} />)
    await screen.findByText('Corrida')

    await user.type(screen.getByPlaceholderText(/aula de ioga/i), 'Corrida no Parque')
    await user.click(screen.getByRole('button', { name: /criar/i }))

    expect(screen.getByText(/informe a descrição/i)).toBeInTheDocument()
    expect(mockCreate).not.toHaveBeenCalled()
  })

  it('exibe erro de data quando título e descrição estão preenchidos mas data não', async () => {
    const user = userEvent.setup()
    render(<ActivityModalCreateEdit {...defaultProps} />)
    await screen.findByText('Corrida')

    await user.type(screen.getByPlaceholderText(/aula de ioga/i), 'Corrida no Parque')
    await user.type(screen.getByPlaceholderText(/descreva a atividade/i), 'Uma corrida leve')
    await user.click(screen.getByRole('button', { name: /criar/i }))

    expect(screen.getByText(/informe a data/i)).toBeInTheDocument()
    expect(mockCreate).not.toHaveBeenCalled()
  })

  it('exibe erro de tipo quando nenhum tipo de atividade foi selecionado', async () => {
    const user = userEvent.setup()
    const { container } = render(<ActivityModalCreateEdit {...defaultProps} />)
    await screen.findByText('Corrida')

    await user.type(screen.getByPlaceholderText(/aula de ioga/i), 'Corrida no Parque')
    await user.type(screen.getByPlaceholderText(/descreva a atividade/i), 'Uma corrida leve')

    // Preenche o campo de data diretamente (datetime-local não é interativo via userEvent)
    const dateInput = container.querySelector('input[type="datetime-local"]') as HTMLInputElement
    await userEvent.type(dateInput, '2025-12-01T10:00')

    await user.click(screen.getByRole('button', { name: /criar/i }))

    expect(screen.getByText(/selecione um tipo/i)).toBeInTheDocument()
    expect(mockCreate).not.toHaveBeenCalled()
  })

  it('exibe erro de localização quando o ponto no mapa não foi selecionado', async () => {
    const user = userEvent.setup()
    const { container } = render(<ActivityModalCreateEdit {...defaultProps} />)
    await screen.findByText('Corrida')

    await user.type(screen.getByPlaceholderText(/aula de ioga/i), 'Corrida no Parque')
    await user.type(screen.getByPlaceholderText(/descreva a atividade/i), 'Uma corrida leve')

    const dateInput = container.querySelector('input[type="datetime-local"]') as HTMLInputElement
    await userEvent.type(dateInput, '2025-12-01T10:00')

    // Seleciona tipo mas não seleciona local
    await user.click(screen.getByText('Corrida'))
    await user.click(screen.getByRole('button', { name: /criar/i }))

    expect(screen.getByText(/selecione o ponto/i)).toBeInTheDocument()
    expect(mockCreate).not.toHaveBeenCalled()
  })

  it('exibe erro de imagem quando todos os outros campos estão preenchidos mas imagem não', async () => {
    const user = userEvent.setup()
    const { container } = render(<ActivityModalCreateEdit {...defaultProps} />)
    await screen.findByText('Corrida')

    await user.type(screen.getByPlaceholderText(/aula de ioga/i), 'Corrida no Parque')
    await user.type(screen.getByPlaceholderText(/descreva a atividade/i), 'Uma corrida leve')

    const dateInput = container.querySelector('input[type="datetime-local"]') as HTMLInputElement
    await userEvent.type(dateInput, '2025-12-01T10:00')

    await user.click(screen.getByText('Corrida'))
    await user.click(screen.getByTestId('map-picker')) // seleciona ponto no mapa mockado
    await user.click(screen.getByRole('button', { name: /criar/i }))

    expect(screen.getByText(/selecione uma imagem/i)).toBeInTheDocument()
    expect(mockCreate).not.toHaveBeenCalled()
  })

  it('rejeita arquivo que não é PNG nem JPG e exibe mensagem de erro', async () => {
    const { container } = render(<ActivityModalCreateEdit {...defaultProps} />)
    await screen.findByText('Corrida')

    const fileInput = container.querySelector('input[type="file"]') as HTMLInputElement
    const invalidFile = new File(['conteudo'], 'documento.pdf', { type: 'application/pdf' })

    // user.upload() não dispara onChange em inputs com classe sr-only (visualmente ocultos).
    // fireEvent.change contorna essa verificação de visibilidade.
    fireEvent.change(fileInput, { target: { files: [invalidFile] } })

    expect(screen.getByText(/imagem deve ser PNG ou JPG/i)).toBeInTheDocument()
    expect(mockCreate).not.toHaveBeenCalled()
  })

  it('aceita arquivo PNG e exibe o preview', async () => {
    const { container } = render(<ActivityModalCreateEdit {...defaultProps} />)
    await screen.findByText('Corrida')

    const fileInput = container.querySelector('input[type="file"]') as HTMLInputElement
    const pngFile = new File(['image-data'], 'foto.png', { type: 'image/png' })

    fireEvent.change(fileInput, { target: { files: [pngFile] } })

    // Preview aparece como <img> com alt "Preview"
    await waitFor(() => {
      expect(screen.getByAltText('Preview')).toBeInTheDocument()
    })
    // Sem mensagem de erro de tipo
    expect(screen.queryByText(/imagem deve ser PNG ou JPG/i)).not.toBeInTheDocument()
  })
})

// ─── Modo edição ─────────────────────────────────────────────────────────────

// Atividade existente usada como ponto de partida do formulário de edição.
// O tipo é "Corrida" para bater com mockTypes[0].name e ativar a seleção automática.
const editActivity: Activity = {
  id: 'act-edit',
  title: 'Corrida no Parque',
  description: 'Uma corrida tranquila pelo parque',
  type: 'Corrida',
  confirmationCode: '',
  participantCount: 3,
  image: 'corrida.jpg',
  address: { latitude: -23.55, longitude: -46.63 },
  scheduledDate: '2025-12-01T10:00:00',
  createdAt: '2025-11-01T10:00:00',
  completedAt: '',
  creator: { id: 'user-1', name: 'Ana', avatar: '' },
  userSubscriptionStatus: null,
  private: false,
}

describe('ActivityModalCreateEdit — modo edição', () => {
  beforeEach(() => {
    mockGetTypes.mockResolvedValue(mockTypes)
    vi.clearAllMocks()
    mockGetTypes.mockResolvedValue(mockTypes)
  })

  it('preenche título e descrição com os dados da atividade existente', async () => {
    render(<ActivityModalCreateEdit {...defaultProps} initialActivity={editActivity} />)
    await screen.findByText('Corrida')

    // Os campos devem exibir os valores da atividade, não ficar em branco
    expect(screen.getByPlaceholderText(/aula de ioga/i)).toHaveValue('Corrida no Parque')
    expect(screen.getByPlaceholderText(/descreva a atividade/i)).toHaveValue('Uma corrida tranquila pelo parque')
  })

  it('exibe o preview da imagem existente ao abrir no modo edição', async () => {
    render(<ActivityModalCreateEdit {...defaultProps} initialActivity={editActivity} />)
    await screen.findByText('Corrida')

    // A URL é montada via getImageUrl — verificamos apenas que o preview aparece
    expect(screen.getByAltText('Preview')).toBeInTheDocument()
  })

  it('exibe botão "Confirmar" (não "Criar") e opção de cancelar atividade', async () => {
    render(<ActivityModalCreateEdit {...defaultProps} initialActivity={editActivity} />)
    await screen.findByText('Corrida')

    expect(screen.getByRole('button', { name: /confirmar/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /cancelar atividade/i })).toBeInTheDocument()
    // O botão "Criar" não deve aparecer no modo edição
    expect(screen.queryByRole('button', { name: /^criar$/i })).not.toBeInTheDocument()
  })
})
