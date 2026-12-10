/// <reference types="vite/client" />

// Tipado de las variables de entorno propias. Vite solo expone al navegador las que empiezan por VITE_
interface ImportMetaEnv {
  /** URL base de la API (p. ej. http://localhost:3001). Si está vacía se usa el mismo dominio. */
  readonly VITE_API_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
