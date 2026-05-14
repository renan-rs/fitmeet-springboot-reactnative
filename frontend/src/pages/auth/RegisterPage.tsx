import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/Input'
import { PasswordInput } from '@/components/ui/PasswordInput'
import { Logo } from '@/components/ui/Logo'
import authService from '@/services/authService'
import { getApiError } from '@/utils/errors'
import heroImage from '@/assets/login-hero.jpg'

function formatCPF(value: string): string {
  const d = value.replace(/\D/g, '').slice(0, 11)
  return d
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})\.(\d{3})(\d)/, '$1.$2.$3')
    .replace(/(\d{3})\.(\d{3})\.(\d{3})(\d)/, '$1.$2.$3-$4')
}

function isValidCPF(cpf: string): boolean {
  const d = cpf.replace(/\D/g, '')
  if (d.length !== 11 || /^(\d)\1+$/.test(d)) return false
  const calc = (len: number) => {
    let sum = 0
    for (let i = 0; i < len; i++) sum += parseInt(d[i]) * (len + 1 - i)
    const rem = (sum * 10) % 11
    return rem >= 10 ? 0 : rem
  }
  return calc(9) === parseInt(d[9]) && calc(10) === parseInt(d[10])
}

type FormErrors = { name?: string; cpf?: string; email?: string; password?: string }

export default function RegisterPage() {
  const navigate = useNavigate()

  const [name, setName] = useState('')
  const [cpf, setCpf] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<FormErrors>({})
  const [apiError, setApiError] = useState('')
  const [loading, setLoading] = useState(false)

  function validate(): FormErrors {
    const errors: FormErrors = {}
    if (!name.trim()) errors.name = 'Nome é obrigatório'
    if (!cpf) errors.cpf = 'CPF é obrigatório'
    else if (!isValidCPF(cpf)) errors.cpf = 'CPF inválido'
    if (!email) errors.email = 'E-mail é obrigatório'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = 'Formato de e-mail inválido'
    if (!password.trim()) errors.password = 'Senha é obrigatória'
    else if (password.trim().length < 6) errors.password = 'Senha deve ter pelo menos 6 caracteres'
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
      await authService.register({
        name: name.trim(),
        cpf: cpf.replace(/\D/g, ''),
        email,
        password,
      })
      navigate('/login')
    } catch (err: unknown) {
      setApiError(getApiError(err, 'Erro ao criar conta. Tente novamente.'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-white flex">
      <div className="hidden lg:block w-1/2 p-3 shrink-0">
        <img src={heroImage} alt="" className="rounded-xl h-full w-full object-cover" />
      </div>

      <div className="flex-1 h-screen py-8 overflow-y-auto grid content-start justify-center pt-16">
        <div className="w-80 space-y-12">
          <Logo />

          <div className="space-y-8">
            <div className="space-y-6">
              <div className="space-y-3">
                <h1 className="font-display text-[32px] leading-9 text-heading">Crie sua conta</h1>
                <p className="font-body text-base text-body">
                  Cadastre-se para encontrar parceiros de treino e começar a se exercitar ao ar livre. Vamos juntos! 💪
                </p>
              </div>

              {apiError && <p className="font-body text-sm text-danger">{apiError}</p>}

              <form onSubmit={handleSubmit} noValidate className="space-y-6">
                <div className="space-y-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="font-body font-semibold text-base text-body">
                      Nome completo <span className="text-danger">*</span>
                    </label>
                    <Input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Ex.: João Silva"
                      error={!!errors.name}
                    />
                    {errors.name && <p className="font-body text-xs text-danger">{errors.name}</p>}
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="font-body font-semibold text-base text-body">
                      CPF <span className="text-danger">*</span>
                    </label>
                    <Input
                      type="text"
                      inputMode="numeric"
                      value={cpf}
                      onChange={(e) => setCpf(formatCPF(e.target.value))}
                      placeholder="Ex.: 123.456.789-01"
                      error={!!errors.cpf}
                    />
                    {errors.cpf && <p className="font-body text-xs text-danger">{errors.cpf}</p>}
                  </div>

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
                  {loading ? 'Cadastrando...' : 'Cadastrar'}
                </Button>
              </form>
            </div>

            <p className="text-center font-body text-sm text-body">
              Já tem uma conta?{' '}
              <Link to="/sign-in" className="font-bold hover:underline">Faça login</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
