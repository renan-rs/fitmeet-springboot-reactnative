import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/Input'
import { PasswordInput } from '@/components/ui/PasswordInput'
import { Logo } from '@/components/ui/Logo'
import authService from '@/services/authService'
import { getApiError } from '@/utils/errors'
import { useAuth } from '@/contexts/AuthContext'
import heroImage from '@/assets/login-hero.jpg'

export default function SignInPage() {
  const navigate = useNavigate()
  const { login } = useAuth()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({})
  const [apiError, setApiError] = useState('')
  const [loading, setLoading] = useState(false)

  function validate() {
    const errors: { email?: string; password?: string } = {}
    if (!email) errors.email = 'E-mail é obrigatório'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = 'Formato de e-mail inválido'
    if (!password) errors.password = 'Senha é obrigatória'
    else if (password.length < 6) errors.password = 'Senha deve ter pelo menos 6 caracteres'
    return errors
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const errors = validate()
    if (Object.keys(errors).length > 0) { setErrors(errors); return }
    setErrors({})
    setApiError('')
    setLoading(true)
    try {
      const data = await authService.login({ email, password })
      login(data.token)
      navigate('/home')
    } catch (e: unknown) {
      setApiError(getApiError(e, 'E-mail ou senha inválidos. Tente novamente.'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-white flex">
      <div className="hidden lg:block w-1/2 p-3 shrink-0">
        <img src={heroImage} alt="" className="rounded-xl h-full w-full object-cover" />
      </div>

      <div className="flex-1 h-screen grid content-center justify-center">
        <div className="w-80 space-y-12">
          <Logo />

          <div className="space-y-8">
            <div className="space-y-6">
              <div className="space-y-3">
                <h1 className="font-display text-[32px] leading-9 text-heading">Bem-vindo de volta!</h1>
                <p className="font-body text-base text-body">
                  Encontre parceiros para treinar ao ar livre. Conecte-se e comece agora! 💪
                </p>
              </div>

              {apiError && <p className="font-body text-sm text-danger">{apiError}</p>}

              <form onSubmit={handleSubmit} noValidate className="space-y-6">
                <div className="space-y-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="font-body font-semibold text-base text-body">
                      E-mail <span className="text-danger">*</span>
                    </label>
                    <Input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Ex.: joao@email.com"
                      error={!!errors.email}
                    />
                    {errors.email && <p className="font-body text-xs text-danger">{errors.email}</p>}
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="font-body font-semibold text-base text-body">
                      Senha <span className="text-danger">*</span>
                    </label>
                    <PasswordInput
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Ex.: joao123"
                      error={!!errors.password}
                    />
                    {errors.password && <p className="font-body text-xs text-danger">{errors.password}</p>}
                  </div>
                </div>

                <Button type="submit" disabled={loading} className="w-full">
                  {loading ? 'Entrando...' : 'Entrar'}
                </Button>
              </form>
            </div>

            <p className="text-center font-body text-sm text-body">
              Ainda não tem uma conta?{' '}
              <Link to="/register" className="font-bold hover:underline">Cadastre-se</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
