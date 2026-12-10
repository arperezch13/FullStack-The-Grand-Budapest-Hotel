/* Lógica del panel de administración: lista las habitaciones y permite crear, editar y borrar.
   Crear, editar y borrar envían el token JWT; si el servidor responde 401 (sesión caducada) se cierra la sesión. */

import { useCallback, useEffect, useState } from 'react'

import type { Room } from '@data/rooms'
import { useAuth } from '@hooks/useAuth'
import { clearRoomsCache } from '@hooks/useRooms'
import { apiFetch, ApiError } from '@utils/api'

/* Habitación tal como llega de la API: incluye el _id de MongoDB, necesario para editar y borrar */
export interface AdminRoom extends Room {
  _id: string
}

/* Datos que se envían al crear o editar (sin _id) */
export type RoomPayload = Omit<Room, 'id'>

export function useAdminRooms() {
  const { token, logout } = useAuth()
  const [rooms, setRooms] = useState<AdminRoom[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<ApiError | null>(null)

  // Lee las habitaciones (GET público, no necesita token)
  const load = useCallback(async () => {
    try {
      const response = await apiFetch<{ data: AdminRoom[] }>('/api/rooms')
      setRooms(response.data)
      setLoadError(null)
    } catch (error) {
      setLoadError(error instanceof ApiError ? error : new ApiError(-1, 'unknown'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  // Ejecuta una operación protegida. Devuelve null si fue bien o el error si falló.
  const run = async (operation: () => Promise<unknown>): Promise<ApiError | null> => {
    try {
      await operation()
      clearRoomsCache() // las páginas públicas volverán a pedir los datos nuevos
      await load()
      return null
    } catch (error) {
      const apiError = error instanceof ApiError ? error : new ApiError(-1, 'unknown')
      if (apiError.status === 401) logout() // token caducado: ProtectedRoute redirigirá al login
      return apiError
    }
  }

  const createRoom = (payload: RoomPayload) =>
    run(() => apiFetch('/api/rooms', { method: 'POST', token, body: payload }))

  const updateRoom = (id: string, payload: RoomPayload) =>
    run(() => apiFetch(`/api/rooms/${id}`, { method: 'PUT', token, body: payload }))

  const deleteRoom = (id: string) => run(() => apiFetch(`/api/rooms/${id}`, { method: 'DELETE', token }))

  return { rooms, loading, loadError, createRoom, updateRoom, deleteRoom }
}
