/* Dirección del servidor (API Express).
   Se lee SOLO de la variable de entorno VITE_API_URL, sin valor de reserva en el código:
   - Desarrollo: archivo .env (VITE_API_URL=http://localhost:3001)
   - Producción: panel de Vercel (Settings > Environment Variables), y hay que volver a desplegar
     porque Vite escribe el valor dentro del código al hacer el build. */

export const API_URL: string = import.meta.env.VITE_API_URL.replace(/\/$/, '')
