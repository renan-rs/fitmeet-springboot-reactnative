import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import SignInPage from '@/pages/auth/SignInPage'

// --- Mocks ---

const mockNavigate = vi.fn()
vi.mock('react-router', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-router')>()
  return { ...actual, useNavigate: () => mockNavigate }
})

const mockAuthLogin = vi.fn()
vi.mock('@/contexts/AuthContext', () => ({
  useAuth: () => ({
    isAuthenticated: false,
    token: null,
    login: mockAuthLogin,
    logout: vi.fn(),
  }),
}))

vi.mock('@/services/authService', () => ({
  default: { login: vi.fn() },
}))

import authService from '@/services/authService'
const mockServiceLogin = vi.mocked(authService.login)

// --- Helpers ---

function renderPage() {
  return render(<MemoryRouter><SignInPage /></MemoryRouter>)
}

// --- Testes ---

describe('SignInPage — validações de campo', () => {
  beforeEach(() => { vi.clearAllMocks() })

  it('exibe erro quando e-mail está vazio ao submeter', async () => {
    const user = userEvent.setup()
    renderPage()

    await user.click(screen.getByRole('button', { name: /entrar/i }))

    expect(screen.getByText(/e-mail é obrigatório/i)).toBeInTheDocument()
    expect(mockServiceLogin).not.toHaveBeenCalled()
  })

  it('exibe erro quando e-mail tem formato inválido', async () => {
    const user = userEvent.setup()
    renderPage()

    await user.type(screen.getByPlaceholderText(/joao@email\.com/i), 'nao-e-email')
    await user.click(screen.getByRole('button', { name: /entrar/i }))

    expect(screen.getByText(/formato de e-mail inválido/i)).toBeInTheDocument()
    expect(mockServiceLogin).not.toHaveBeenCalled()
  })

  it('exibe erro quando senha está vazia', async () => {
    const user = userEvent.setup()
    renderPage()

    await user.type(screen.getByPlaceholderText(/joao@email\.com/i), 'joao@email.com')
    await user.click(screen.getByRole('button', { name: /entrar/i }))

    expect(screen.getByText(/senha é obrigatória/i)).toBeInTheDocument()
    expect(mockServiceLogin).not.toHaveBeenCalled()
  })

  it('exibe erro quando senha tem menos de 6 caracteres', async () => {
    const user = userEvent.setup()
    renderPage()

    await user.type(screen.getByPlaceholderText(/joao@email\.com/i), 'joao@email.com')
    await user.type(screen.getByPlaceholderText(/joao123/i), '123')
    await user.click(screen.getByRole('button', { name: /entrar/i }))

    expect(screen.getByText(/pelo menos 6 caracteres/i)).toBeInTheDocument()
    expect(mockServiceLogin).not.toHaveBeenCalled()
  })
})

describe('SignInPage — campo de senha', () => {
  it('começa com a senha oculta e alterna para visível ao clicar no botão', async () => {
    const user = userEvent.setup()
    renderPage()

    // O input começa como "password" — conteúdo não aparece na tela
    const passwordInput = screen.getByPlaceholderText(/joao123/i)
    expect(passwordInput).toHaveAttribute('type', 'password')

    // Clica no botão do olho para revelar
    await user.click(screen.getByRole('button', { name: /mostrar senha/i }))
    expect(passwordInput).toHaveAttribute('type', 'text')

    // Clica novamente para ocultar
    await user.click(screen.getByRole('button', { name: /ocultar senha/i }))
    expect(passwordInput).toHaveAttribute('type', 'password')
  })
})

describe('SignInPage — navegação', () => {
  it('o link "Cadastre-se" aponta para /register', () => {
    renderPage()
    // Garante que quem não tem conta consegue ir para o cadastro
    expect(screen.getByRole('link', { name: /cadastre-se/i })).toHaveAttribute('href', '/register')
  })
})

describe('SignInPage — integração com a API', () => {
  beforeEach(() => { vi.clearAllMocks() })

  it('chama o serviço com e-mail e senha e redireciona para /home no sucesso', async () => {
    const user = userEvent.setup()
    mockServiceLogin.mockResolvedValue({ token: 'jwt-token-abc' })
    renderPage()

    await user.type(screen.getByPlaceholderText(/joao@email\.com/i), 'joao@email.com')
    await user.type(screen.getByPlaceholderText(/joao123/i), 'senha123')
    await user.click(screen.getByRole('button', { name: /entrar/i }))

    await waitFor(() => {
      expect(mockServiceLogin).toHaveBeenCalledWith({ email: 'joao@email.com', password: 'senha123' })
      // Salva o token no contexto de auth
      expect(mockAuthLogin).toHaveBeenCalledWith('jwt-token-abc')
      expect(mockNavigate).toHaveBeenCalledWith('/home')
    })
  })

  it('exibe a mensagem de erro retornada pela API quando o login falha', async () => {
    const user = userEvent.setup()
    mockServiceLogin.mockRejectedValue({
      response: { data: { error: 'E-mail ou senha inválidos. Tente novamente.' } },
    })
    renderPage()

    await user.type(screen.getByPlaceholderText(/joao@email\.com/i), 'joao@email.com')
    await user.type(screen.getByPlaceholderText(/joao123/i), 'senha123')
    await user.click(screen.getByRole('button', { name: /entrar/i }))

    await waitFor(() => {
      expect(screen.getByText(/e-mail ou senha inválidos/i)).toBeInTheDocument()
    })
    expect(mockNavigate).not.toHaveBeenCalled()
  })

  it('usa mensagem fallback quando a API não retorna detalhes do erro', async () => {
    const user = userEvent.setup()
    mockServiceLogin.mockRejectedValue(new Error('Network Error'))
    renderPage()

    await user.type(screen.getByPlaceholderText(/joao@email\.com/i), 'joao@email.com')
    await user.type(screen.getByPlaceholderText(/joao123/i), 'senha123')
    await user.click(screen.getByRole('button', { name: /entrar/i }))

    await waitFor(() => {
      expect(screen.getByText(/e-mail ou senha inválidos/i)).toBeInTheDocument()
    })
  })
})
