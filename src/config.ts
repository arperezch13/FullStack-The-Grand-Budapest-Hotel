/* Dirección del servidor (API Express).
   Se lee de la variable de entorno VITE_API_URL (archivo .env en desarrollo, panel de Vercel en producción).
   Si no está definida se usa una cadena vacía: las peticiones van al mismo dominio ("/api/..."),
   que es lo que ocurre en Vercel, donde la web y la API comparten URL. */

export const API_URL: string = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '')
