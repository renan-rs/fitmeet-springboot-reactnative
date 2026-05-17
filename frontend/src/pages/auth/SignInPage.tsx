import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { Buttons } from '@/components/ui/buttons'
import { Input } from '@/components/ui/input'
import { PasswordInput } from '@/components/ui/password-input'
import { FormField } from '@/components/ui/form-field'
import { Logo } from '@/components/ui/logo'
import authService from '@/services/authService'
import { getApiError } from '@/utils/errors'
import { useAuth } from '@/contexts/AuthContext'
import heroImage from '@/assets/login-hero.jpg'
import { Label, TextSm } from '@/components/ui/typography'

export default function SignInPage() {
  const navigate = useNavigate()
  const { login } = useAuth()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({})
  const [error, setError] = useState<string | null>(null)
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
    setError(null)
    setLoading(true)
    try {
      const data = await authService.login({ email, password })
      login(data.token)
      navigate('/home')
    } catch (e: unknown) {
      setError(getApiError(e, 'E-mail ou senha inválidos. Tente novamente.'))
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

              {error && <Label className="font-body text-sm text-danger">{error}</Label>}

              <form onSubmit={handleSubmit} noValidate className="space-y-6">
                <div className="space-y-4">
                  <FormField label="E-mail *" error={errors.email}>
                    <Input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Ex.: joao@email.com"
                      error={!!errors.email}
                    />
                  </FormField>

                  <FormField label="Senha *" error={errors.password}>
                    <PasswordInput
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Ex.: joao123"
                      error={!!errors.password}
                    />
                  </FormField>
                </div>

                <Buttons type="submit" disabled={loading} className="w-full">
                  {loading ? 'Entrando...' : 'Entrar'}
                </Buttons>
              </form>
            </div>

            <TextSm>
              Ainda não tem uma conta?{' '}
              <Link to="/register" className="font-bold hover:underline">Cadastre-se</Link>
            </TextSm>
          </div>
        </div>
      </div>
    </div>
  )
}
