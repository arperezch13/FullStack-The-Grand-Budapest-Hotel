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
  // Suite pendiente de confirmar el borrado (null = ninguna). Es la confirmación dentro de la página, sin ventana emergente del navegador
  const [pendingDelete, setPendingDelete] = useState<AdminRoom | null>(null)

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

  // Se llama al pulsar "Sí, eliminar": la confirmación se muestra dentro de la propia fila,
  // sin ventanas emergentes (esas ventanas bloquean la interfaz)
  const handleDelete = async (room: AdminRoom) => {
    setPendingDelete(null)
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
          {text.lead.replace('{name}', user?.name ?? '')}
        </p>
      </section>

      {/* Onda al final del banner morado: el color de la onda es el del banner y el fondo es el de la página.
          aria-hidden: es solo decoración */}
      <div className="admin-wave" aria-hidden="true">
        <svg viewBox="0 0 1440 320" preserveAspectRatio="none">
          <path d="M0,32L30,48C60,64,120,96,180,122.7C240,149,300,171,360,181.3C420,192,480,192,540,160C600,128,660,64,720,69.3C780,75,840,149,900,197.3C960,245,1020,267,1080,245.3C1140,224,1200,160,1260,128C1320,96,1380,96,1410,96L1440,96L1440,0L0,0Z"></path>
        </svg>
      </div>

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
                  {pendingDelete?._id === room._id ? (
                    <>
                      <p className="admin-row__confirm">
                        {text.confirmDelete.replace('{name}', room.name)}
                      </p>
                      <div className="admin-row__actions">
                        <button
                          className="admin-btn admin-btn--small admin-btn--danger"
                          type="button"
                          onClick={() => handleDelete(room)}
                        >
                          {text.confirmYes}
                        </button>
                        <button
                          className="admin-btn admin-btn--small"
                          type="button"
                          onClick={() => setPendingDelete(null)}
                        >
                          {text.cancel}
                        </button>
                      </div>
                    </>
                  ) : (
                    <>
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
                          onClick={() => {
                            setPendingDelete(room)
                            setNotice('')
                          }}
                        >
                          {text.remove}
                        </button>
                      </div>
                    </>
                  )}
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
