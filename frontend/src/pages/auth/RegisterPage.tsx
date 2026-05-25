import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { Buttons } from '@/components/ui/buttons'
import { Input } from '@/components/ui/input'
import { PasswordInput } from '@/components/ui/password-input'
import { FormField } from '@/components/ui/form-field'
import { Logo } from '@/components/ui/logo'
import authService from '@/services/authService'
import { getApiError } from '@/utils/errors'
import heroImage from '@/assets/login-hero.jpg'
import { BodyText, TextError, TextSm, Title } from '@/components/ui/typography'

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
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  function validate(): FormErrors {
    const errors: FormErrors = {}

    if (!name.trim()) errors.name = 'Nome é obrigatório'
    else if (!/^[a-zA-ZÀ-ÿ\s\-.]+$/.test(name.trim())) errors.name = 'Nome deve conter apenas letras, espaço, hífen ou ponto'
    else if (/(.)\1{2,}/i.test(name.trim())) errors.name = 'Nome não pode ter 3 ou mais letras iguais seguidas'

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
    setError(null)
    setLoading(true)
    try {
      await authService.register({
        name: name.trim(),
        cpf: cpf.replace(/\D/g, ''),
        email,
        password,
      })
      navigate('/sign-in')
    } catch (err: unknown) {
      setError(getApiError(err, 'Erro ao criar conta. Tente novamente.'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-white flex">
      <div className="hidden md:block w-1/2 p-3 shrink-0">
        <img src={heroImage} alt="" className="rounded-xl h-full w-full object-cover" />
      </div>

      <div className="flex-1 h-screen py-8 overflow-y-auto grid content-start justify-center pt-16">
        <div className="w-80 space-y-12">
          <Logo />

          <div className="space-y-8">
            <div className="space-y-6">
              <div className="space-y-3">
                <Title>Crie sua conta</Title>
                <BodyText>
                  Cadastre-se para encontrar parceiros de treino e começar a se exercitar ao ar livre. Vamos juntos! 💪
                </BodyText>
              </div>

              {error && <TextError className="text-danger">{error}</TextError>}

              <form onSubmit={handleSubmit} noValidate className="space-y-6">
                <div className="space-y-4">
                  <FormField label="Nome completo *" error={errors.name}>
                    <Input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Ex.: João Silva"
                      error={!!errors.name}
                    />
                  </FormField>

                  <FormField label="CPF *" error={errors.cpf}>
                    <Input
                      type="text"
                      inputMode="numeric"
                      value={cpf}
                      onChange={(e) => setCpf(formatCPF(e.target.value))}
                      placeholder="Ex.: 123.456.789-01"
                      error={!!errors.cpf}
                    />
                  </FormField>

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
                  {loading ? 'Cadastrando...' : 'Cadastrar'}
                </Buttons>
              </form>
            </div>

            <TextSm className='block text-center'>
              Já tem uma conta?{' '}
              <Link to="/sign-in" className="font-bold hover:underline">Faça login</Link>
            </TextSm>
          </div>
        </div>
      </div>
    </div>
  )
}
