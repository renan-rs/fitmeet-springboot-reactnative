import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import RegisterPage from '@/pages/auth/RegisterPage'

// --- Mocks ---

const mockNavigate = vi.fn()
vi.mock('react-router', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-router')>()
  return { ...actual, useNavigate: () => mockNavigate }
})

vi.mock('@/services/authService', () => ({
  default: { register: vi.fn() },
}))

import authService from '@/services/authService'
const mockRegister = vi.mocked(authService.register)

// --- Helpers ---

function renderPage() {
  return render(<MemoryRouter><RegisterPage /></MemoryRouter>)
}

// Preenche todos os campos obrigatórios com dados válidos (CPF real: 529.982.247-25)
async function fillValidForm(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByPlaceholderText(/joão silva/i), 'João Silva')
  await user.type(screen.getByPlaceholderText(/123\.456\.789-01/i), '52998224725')
  await user.type(screen.getByPlaceholderText(/joao@email\.com/i), 'joao@email.com')
  await user.type(screen.getByPlaceholderText(/joao123/i), 'senha123')
}

// --- Testes ---

describe('RegisterPage — validações de campo', () => {
  beforeEach(() => { vi.clearAllMocks() })

  it('exibe erro quando nome está vazio', async () => {
    const user = userEvent.setup()
    renderPage()

    await user.click(screen.getByRole('button', { name: /cadastrar/i }))

    expect(screen.getByText(/nome é obrigatório/i)).toBeInTheDocument()
    expect(mockRegister).not.toHaveBeenCalled()
  })

  it('exibe erro quando CPF está vazio', async () => {
    const user = userEvent.setup()
    renderPage()

    await user.type(screen.getByPlaceholderText(/joão silva/i), 'João Silva')
    await user.click(screen.getByRole('button', { name: /cadastrar/i }))

    expect(screen.getByText(/cpf é obrigatório/i)).toBeInTheDocument()
    expect(mockRegister).not.toHaveBeenCalled()
  })

  it('exibe erro quando CPF tem formato inválido (menos de 11 dígitos)', async () => {
    const user = userEvent.setup()
    renderPage()

    await user.type(screen.getByPlaceholderText(/joão silva/i), 'João Silva')
    await user.type(screen.getByPlaceholderText(/123\.456\.789-01/i), '123456')
    await user.click(screen.getByRole('button', { name: /cadastrar/i }))

    expect(screen.getByText(/cpf inválido/i)).toBeInTheDocument()
    expect(mockRegister).not.toHaveBeenCalled()
  })

  it('exibe erro quando CPF tem 11 dígitos mas dígitos verificadores errados', async () => {
    // CPF estruturalmente plausível mas matematicamente inválido
    const user = userEvent.setup()
    renderPage()

    await user.type(screen.getByPlaceholderText(/joão silva/i), 'João Silva')
    await user.type(screen.getByPlaceholderText(/123\.456\.789-01/i), '12345678900')
    await user.click(screen.getByRole('button', { name: /cadastrar/i }))

    expect(screen.getByText(/cpf inválido/i)).toBeInTheDocument()
    expect(mockRegister).not.toHaveBeenCalled()
  })

  it('exibe erro quando e-mail tem formato inválido', async () => {
    const user = userEvent.setup()
    renderPage()

    await user.type(screen.getByPlaceholderText(/joão silva/i), 'João Silva')
    await user.type(screen.getByPlaceholderText(/123\.456\.789-01/i), '52998224725')
    await user.type(screen.getByPlaceholderText(/joao@email\.com/i), 'nao-e-email')
    await user.click(screen.getByRole('button', { name: /cadastrar/i }))

    expect(screen.getByText(/formato de e-mail inválido/i)).toBeInTheDocument()
    expect(mockRegister).not.toHaveBeenCalled()
  })

  it('exibe erro quando senha tem menos de 6 caracteres', async () => {
    const user = userEvent.setup()
    renderPage()

    await user.type(screen.getByPlaceholderText(/joão silva/i), 'João Silva')
    await user.type(screen.getByPlaceholderText(/123\.456\.789-01/i), '52998224725')
    await user.type(screen.getByPlaceholderText(/joao@email\.com/i), 'joao@email.com')
    await user.type(screen.getByPlaceholderText(/joao123/i), '123')
    await user.click(screen.getByRole('button', { name: /cadastrar/i }))

    expect(screen.getByText(/pelo menos 6 caracteres/i)).toBeInTheDocument()
    expect(mockRegister).not.toHaveBeenCalled()
  })
})

describe('RegisterPage — campo de senha', () => {
  it('começa com a senha oculta e alterna para visível ao clicar no botão', async () => {
    const user = userEvent.setup()
    renderPage()

    const passwordInput = screen.getByPlaceholderText(/joao123/i)
    expect(passwordInput).toHaveAttribute('type', 'password')

    await user.click(screen.getByRole('button', { name: /mostrar senha/i }))
    expect(passwordInput).toHaveAttribute('type', 'text')

    await user.click(screen.getByRole('button', { name: /ocultar senha/i }))
    expect(passwordInput).toHaveAttribute('type', 'password')
  })
})

describe('RegisterPage — navegação', () => {
  it('o link "Faça login" aponta para /login', () => {
    renderPage()
    // Garante que quem já tem conta consegue ir para o login
    expect(screen.getByRole('link', { name: /faça login/i })).toHaveAttribute('href', '/sign-in')
  })
})

describe('RegisterPage — integração com a API', () => {
  beforeEach(() => { vi.clearAllMocks() })

  it('chama o serviço com dados corretos e redireciona para /login no sucesso', async () => {
    const user = userEvent.setup()
    mockRegister.mockResolvedValue(undefined)
    renderPage()

    await fillValidForm(user)
    await user.click(screen.getByRole('button', { name: /cadastrar/i }))

    await waitFor(() => {
      expect(mockRegister).toHaveBeenCalledWith({
        name: 'João Silva',
        cpf: '52998224725',   // sem formatação — a página remove a máscara antes de enviar
        email: 'joao@email.com',
        password: 'senha123',
      })
      // Após cadastro bem-sucedido, não loga automaticamente — vai para o login
      expect(mockNavigate).toHaveBeenCalledWith('/sign-in')
    })
  })

  it('exibe mensagem de erro quando e-mail ou CPF já estão cadastrados (409)', async () => {
    const user = userEvent.setup()
    mockRegister.mockRejectedValue({
      response: { data: { error: 'O e-mail ou CPF informado já pertence a outro usuário.' } },
    })
    renderPage()

    await fillValidForm(user)
    await user.click(screen.getByRole('button', { name: /cadastrar/i }))

    await waitFor(() => {
      expect(screen.getByText(/e-mail ou CPF informado já pertence/i)).toBeInTheDocument()
    })
    expect(mockNavigate).not.toHaveBeenCalled()
  })

  it('usa mensagem fallback quando a API não retorna detalhes do erro', async () => {
    const user = userEvent.setup()
    mockRegister.mockRejectedValue(new Error('Network Error'))
    renderPage()

    await fillValidForm(user)
    await user.click(screen.getByRole('button', { name: /cadastrar/i }))

    await waitFor(() => {
      expect(screen.getByText(/erro ao criar conta/i)).toBeInTheDocument()
    })
  })
})
