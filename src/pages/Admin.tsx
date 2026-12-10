/* Panel de administración (/admin, ruta protegida): listar, crear, editar y borrar habitaciones */

import { useState } from 'react'

import RoomForm from '@components/admin/RoomForm'
import PageLoader from '@components/layout/PageLoader'
import { useAdminRooms } from '@hooks/useAdminRooms'
import type { AdminRoom, RoomPayload } from '@hooks/useAdminRooms'
import { useAuth } from '@hooks/useAuth'
import { useDocumentTitle } from '@hooks/useDocumentTitle'
import { useLanguage } from '@hooks/useLanguage'
import type { ApiError } from '@utils/api'
import '@styles/admin.css'

export default function Admin() {
  const { t } = useLanguage()
  const { user } = useAuth()
  const { rooms, loading, loadError, createRoom, updateRoom, deleteRoom } = useAdminRooms()
  const text = t.auth.admin

  const [editing, setEditing] = useState<AdminRoom | null>(null) // null = formulario de "nueva suite"
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')
  const [notice, setNotice] = useState('') // mensaje de éxito

  useDocumentTitle(text.pageTitle)

  // Convierte un error de la API en un texto en el idioma activo.
  // Los errores de validación (400) traen un mensaje del servidor y se muestran tal cual.
  const describe = (error: ApiError) => {
    if (error.status === 0) return text.errorNetwork
    if (error.status === 401) return text.errorExpired
    return error.message
  }

  // Crear o guardar cambios, según haya una habitación en edición
  const handleSubmit = async (payload: RoomPayload) => {
    setSaving(true)
    setFormError('')
    setNotice('')
    const error = editing ? await updateRoom(editing._id, payload) : await createRoom(payload)
    setSaving(false)

    if (error) {
      setFormError(describe(error))
      return
    }
    setNotice(editing ? text.updated : text.created)
    setEditing(null) // vuelve al formulario de "nueva suite"
  }

  const handleDelete = async (room: AdminRoom) => {
    // confirm() evita borrar por un clic accidental
    if (!window.confirm(text.confirmDelete.replace('{name}', room.name))) return
    setNotice('')
    setFormError('')
    const error = await deleteRoom(room._id)
    if (error) {
      setFormError(describe(error))
      return
    }
    // Si se borra justo la que se estaba editando, se limpia el formulario
    if (editing?._id === room._id) setEditing(null)
    setNotice(text.deleted)
  }

  return (
    <div className="admin-page">
      <section className="admin-hero">
        <p className="admin-eyebrow">{text.eyebrow}</p>
        <h1 className="admin-title">{text.title}</h1>
        <p className="admin-lead">
          {text.lead.replace('{name}', user?.name ?? '').replace('{role}', user?.role ?? '')}
        </p>
      </section>

      <section className="admin-body">
        <div className="admin-card">
          <h2 className="admin-card__title">{text.listTitle}</h2>

          {notice && (
            <p className="admin-notice" role="status">
              {notice}
            </p>
          )}

          {loading ? (
            <PageLoader message={text.loadingRooms} />
          ) : loadError ? (
            <p className="admin-error" role="alert">
              {describe(loadError)}
            </p>
          ) : rooms.length === 0 ? (
            <p className="admin-empty">{text.empty}</p>
          ) : (
            <ul className="admin-list">
              {/* key = _id de MongoDB: identificador único y estable */}
              {rooms.map((room) => (
                <li className="admin-row" key={room._id}>
                  <div className="admin-row__info">
                    <strong>{room.name}</strong>
                    <span>
                      {room.category} · {room.price} {text.priceUnit}
                    </span>
                  </div>
                  <div className="admin-row__actions">
                    <button
                      className="admin-btn admin-btn--small"
                      type="button"
                      onClick={() => {
                        setEditing(room)
                        setFormError('')
                        setNotice('')
                      }}
                    >
                      {text.edit}
                    </button>
                    <button
                      className="admin-btn admin-btn--small admin-btn--danger"
                      type="button"
                      onClick={() => handleDelete(room)}
                    >
                      {text.remove}
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="admin-card">
          {/* key: al cambiar de habitación editada el formulario se reinicia con sus valores */}
          <RoomForm
            key={editing?._id ?? 'new'}
            room={editing}
            saving={saving}
            error={formError}
            onSubmit={handleSubmit}
            onCancel={() => {
              setEditing(null)
              setFormError('')
            }}
          />
        </div>
      </section>
    </div>
  )
}
