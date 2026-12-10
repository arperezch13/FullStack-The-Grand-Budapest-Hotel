/* Cliente mínimo para hablar con la API. Centraliza tres cosas:
   la URL base, la cabecera Authorization (token JWT) y el tratamiento de errores. */

import { API_URL } from '@config'

/* Error de la API. status 0 significa "no se pudo contactar con el servidor" */
export class ApiError extends Error {
  status: number

  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

interface ApiOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE'
  token?: string | null
  body?: unknown
}

export async function apiFetch<T>(path: string, { method = 'GET', token, body }: ApiOptions = {}): Promise<T> {
  const headers: Record<string, string> = {}
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  // El backend (requireAuth) lee esta cabecera: "Authorization: Bearer <token>"
  if (token) headers.Authorization = `Bearer ${token}`

  let response: Response
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    // fetch solo lanza excepción cuando no hay red o el servidor no responde
    throw new ApiError(0, 'network')
  }

  // Si la respuesta no es JSON válido, data queda en null
  const data = (await response.json().catch(() => null)) as { error?: string } | null
  if (!response.ok) throw new ApiError(response.status, data?.error ?? `Error ${response.status}`)
  return data as T
}
