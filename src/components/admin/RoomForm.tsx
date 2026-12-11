/* Formulario para crear o editar una habitación (panel de administración).
  Usa estado controlado. Los campos se guardan como texto y se convierten al enviar:
   el precio a número y los servicios (separados por comas) a una lista. */

import { useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'

import type { AdminRoom, RoomPayload } from '@hooks/useAdminRooms'
import { useLanguage } from '@hooks/useLanguage'

interface RoomFormProps {
  /** Habitación que se edita; null = crear una nueva */
  room: AdminRoom | null
  saving: boolean
  error: string
  onSubmit: (payload: RoomPayload) => void
  onCancel: () => void
}

type Field = 'slug' | 'name' | 'category' | 'price' | 'description' | 'amenities'

export default function RoomForm({ room, saving, error, onSubmit, onCancel }: RoomFormProps) {
  const { t } = useLanguage()
  const text = t.auth.admin

  // Valores iniciales: los de la habitación al editar o vacíos al crear.
  // El padre usa key={room?._id} para que este componente se reinicie al cambiar de habitación.
  const [values, setValues] = useState<Record<Field, string>>({
    slug: room?.slug ?? '',
    name: room?.name ?? '',
    category: room?.category ?? '',
    price: room ? String(room.price) : '',
    description: room?.description ?? '',
    amenities: room?.amenities.join(', ') ?? '',
  })
  // localError: fallos detectados en el navegador antes de enviar.
  // La prop "error" trae los que devuelve el servidor (validaciones del schema)
  const [localError, setLocalError] = useState('')

  // Un solo manejador para todos los campos: el atributo "name" del input indica cuál se cambia
  const handleChange = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = event.target
    setValues((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const price = Number(values.price)
    if (values.price.trim() === '' || Number.isNaN(price)) {
      setLocalError(text.errorPrice)
      return
    }
    setLocalError('')
    onSubmit({
      slug: values.slug.trim(),
      name: values.name.trim(),
      category: values.category.trim(),
      price,
      description: values.description.trim(),
      // "a, b, c" → ['a','b','c'], descartando entradas vacías
      amenities: values.amenities
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean),
    })
  }

  const shownError = localError || error

  return (
    <form className="admin-form" onSubmit={handleSubmit} noValidate>
      <h2 className="admin-card__title">{room ? text.editTitle : text.newTitle}</h2>

      <div className="admin-form__grid">
        <label className="admin-field">
          <span className="admin-label">{text.slug}</span>
          <input className="admin-input" name="slug" value={values.slug} onChange={handleChange} />
        </label>
        <label className="admin-field">
          <span className="admin-label">{text.name}</span>
          <input className="admin-input" name="name" value={values.name} onChange={handleChange} />
        </label>
        <label className="admin-field">
          <span className="admin-label">{text.category}</span>
          <input className="admin-input" name="category" value={values.category} onChange={handleChange} />
        </label>
        <label className="admin-field">
          <span className="admin-label">{text.price}</span>
          <input
            className="admin-input"
            name="price"
            inputMode="decimal"
            value={values.price}
            onChange={handleChange}
          />
        </label>
        <label className="admin-field admin-field--wide">
          <span className="admin-label">{text.description}</span>
          <textarea
            className="admin-input admin-input--area"
            name="description"
            rows={3}
            value={values.description}
            onChange={handleChange}
          />
        </label>
        <label className="admin-field admin-field--wide">
          <span className="admin-label">{text.amenities}</span>
          <input className="admin-input" name="amenities" value={values.amenities} onChange={handleChange} />
        </label>
      </div>

      {shownError && (
        <p className="admin-error" role="alert">
          {shownError}
        </p>
      )}

      <div className="admin-form__actions">
        <button className="admin-btn" type="submit" disabled={saving}>
          {saving ? text.saving : room ? text.save : text.create}
        </button>
        {room && (
          <button className="admin-btn admin-btn--ghost" type="button" onClick={onCancel} disabled={saving}>
            {text.cancel}
          </button>
        )}
      </div>
    </form>
  )
}
