import axios from 'axios'

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080',
  headers: { 'Content-Type': 'application/json' },
})

export function getErrorMessage(err: unknown) {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data as any
    return data?.message || data?.error || err.message
  }
  if (err instanceof Error) return err.message
  return 'Ocurrió un error inesperado'
}


