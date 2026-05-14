export function getImageUrl(fileName: string): string {
  if (!fileName) return ''
  if (fileName.startsWith('http')) return fileName
  return `${import.meta.env.VITE_API_URL}/images/${fileName}`
}
