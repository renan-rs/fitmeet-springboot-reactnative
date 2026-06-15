export function validateEmail(email: string): string | null {
  if (!email.trim()) return 'O e-mail é obrigatório';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return 'Formato de e-mail inválido';
  return null;
}

// required=true → obrigatório; required=false → opcional mas mínimo 6 se preenchido
export function validatePassword(password: string, required = true): string | null {
  if (!password.trim()) return required ? 'A senha é obrigatória' : null;
  if (password.trim().length < 6) return 'A senha deve ter pelo menos 6 caracteres';
  return null;
}

// withFormat=true → aplica regex de nome (usado no cadastro); false → só obrigatoriedade (edição)
export function validateName(name: string, withFormat = false): string | null {
  if (!name.trim()) return 'O nome é obrigatório';
  if (withFormat) {
    if (!/^[a-zA-ZÀ-ÿ\s\-.]+$/.test(name.trim()))
      return 'Nome deve conter apenas letras, espaço, hífen ou ponto';
    if (/(.)\1{2,}/i.test(name.trim()))
      return 'Nome não pode ter 3 ou mais letras iguais seguidas';
  }
  return null;
}
