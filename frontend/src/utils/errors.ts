export function getApiError(error: unknown, fallback: string): string {
  const e = error as { response?: { data?: { error?: string } } }
  return e?.response?.data?.error || fallback
}
