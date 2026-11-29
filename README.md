 # The Grand Budapest Hotel · Full Stack App

Aplicación web full stack inspirada en *The Grand Budapest Hotel*: un sitio para explorar las suites, pre-reservar, hacer check-in online, consultar la carta del hotel y visitar la pastelería Mendl's. Nació como web estática en HTML, CSS y JavaScript y la reconstruí como aplicación React + TypeScript conectada a una API REST propia con Node.js, Express y MongoDB Atlas.

**[▶ Ver demo](https://full-stack-the-grand-budapest-hotel.vercel.app/)** · [Versión estática original](https://github.com/arperezch13/The-Grand-Budapest-Hotel)

## Lo más destacado

- **API REST con CRUD completo** (`GET`, `POST`, `PUT`, `DELETE`) sobre MongoDB Atlas, con validación de datos y códigos de error claros (`400` / `404`).
- **Frontend en React 19 + TypeScript** con componentes reutilizables, hooks propios y rutas con React Router.
- **Resiliencia:** si la API no responde, la interfaz sigue funcionando con datos locales tipados.
- **Bilingüe (EN/ES)** con un contexto global de idioma y la elección guardada en `localStorage`.
- **Responsive** con menú lateral, animaciones de scroll, contador y efecto de escritura.
- **Despliegue en Vercel**: la API exporta `app` para funcionar como función serverless.

## Stack

| Capa | Tecnologías |
| --- | --- |
| Frontend | React 19, TypeScript, Vite, React Router |
| Backend | Node.js, Express 5 (ejecutado con `tsx`) |
| Base de datos | MongoDB Atlas (driver oficial `mongodb`) |
| Calidad | ESLint, comprobación de tipos con `tsc` en el build |
| Despliegue | Vercel |

## Arquitectura

```mermaid
flowchart LR
    U[Usuario] --> F[React + TypeScript<br/>Vite · React Router]
    F -- fetch /api/rooms --> A[API Express 5]
    A --> DB[(MongoDB Atlas<br/>GHBudapestRoom.Rooms)]
    F -. si la API falla .-> L[Datos locales<br/>src/data/rooms.ts]
```

## Decisiones técnicas

- **Fallback de datos locales.** Las habitaciones existen también en `src/data/rooms.ts`. Si MongoDB o la API fallan, la web no se queda vacía; cuando la API responde, sus datos sustituyen a los locales durante la sesión.
- **Validación en el servidor.** Antes de guardar, la API comprueba cada campo (`slug` con formato `a-z0-9-`, textos obligatorios, `price` numérico ≥ 0, `amenities` como lista de textos) y **descarta los campos no previstos**, para que no entren datos inesperados en la base de datos.
- **Errores explícitos.** `PUT` y `DELETE` validan el `ObjectId`: devuelven `400` si no es válido y `404` si la habitación no existe. Cualquier ruta desconocida bajo `/api` devuelve `404`.
- **Un único modelo de habitación.** El tipo de TypeScript del frontend y la validación de la API describen la misma estructura, así un cambio en el modelo se detecta en el build.
- **Credenciales fuera del repositorio.** La conexión a MongoDB se lee de variables de entorno (`.env` en local, variables del proveedor en producción).

## Capturas

<table>
  <tr>
    <th>Inicio (página completa)</th>
    <th>Suites</th>
    <th>Reserva</th>
    <th>Móvil</th>
  </tr>
  <tr>
    <td valign="top"><img src="screenshots/home.png" alt="Página de inicio completa" width="220"></td>
    <td valign="top"><img src="screenshots/suites.png" alt="Suites y habitaciones" width="220"></td>
    <td valign="top"><img src="screenshots/book-now.png" alt="Formulario de reserva" width="220"></td>
    <td valign="top"><img src="screenshots/mobile.png" alt="Versión móvil" width="140"></td>
  </tr>
</table>

## Qué aprendí

- Pasar de una web estática a una arquitectura de componentes y separar responsabilidades (páginas, componentes, hooks, datos, traducciones).
- Diseñar una API REST pensando en quien la consume: respuestas con formato consistente, validación y códigos de estado correctos.
- Preparar una aplicación para producción: variables de entorno, build tipado y despliegue en Vercel.

---

## Instalación y ejecución en local

### Requisitos

- Node.js compatible con las versiones actuales de Vite y TypeScript.
- npm.
- MongoDB Atlas (solo para cargar las habitaciones desde la API).

### Instalación

```bash
npm install --legacy-peer-deps
```

Copia `.env.example` como `.env` en la raíz y rellena tus datos:

```env
MONGODB_URI=mongodb+srv://<usuario>:<contraseña>@<cluster>/<opciones>
PORT=3001
```

`MONGODB_URI` es obligatoria para iniciar el servidor. `PORT` es opcional (por defecto `3001`). El archivo `.env` está excluido de Git; no publiques credenciales.

La API utiliza la base de datos `GHBudapestRoom` y la colección `Rooms`.

### Desarrollo

Abre dos terminales en la raíz del proyecto:

```bash
npm run dev   # Frontend en http://localhost:5173
npm run api   # API en http://localhost:3001
```

La dirección de la API está en [`src/config.ts`](./src/config.ts). Si cambias el puerto o alojas la API en otra dirección, actualiza `API_URL`.

### Scripts

| Comando | Descripción |
| --- | --- |
| `npm run dev` | Servidor de desarrollo de Vite con HMR. |
| `npm run api` | Express con recarga automática (`tsx watch`). |
| `npm run build` | Comprueba TypeScript y genera la versión de producción en `dist/`. |
| `npm run preview` | Sirve localmente la compilación de producción. |
| `npm run lint` | Ejecuta ESLint. |

## Rutas del frontend

| Ruta | Página |
| --- | --- |
| `/` | Inicio |
| `/suites` | Suites y habitaciones |
| `/mendls` | Pastelería Mendl's |
| `/letter` | Carta del hotel |
| `/check-in` | Check-in |
| `/book-now` | Reserva |

Cualquier ruta no reconocida vuelve a la página de inicio.

## API

La API está en [`api/index.js`](./api/index.js).

| Método | Endpoint | Descripción |
| --- | --- | --- |
| `GET` | `/api/rooms` | Lista las habitaciones, ordenadas por precio descendente. |
| `POST` | `/api/rooms` | Crea una habitación (cuerpo validado). |
| `PUT` | `/api/rooms/:id` | Actualiza una habitación por su `ObjectId`. |
| `DELETE` | `/api/rooms/:id` | Elimina una habitación por su `ObjectId`. |

Ejemplo de respuesta de `GET /api/rooms`:

```json
{
  "success": true,
  "recurso": "Habitación",
  "total": 5,
  "data": []
}
```

Ejemplo de cuerpo para `POST` y `PUT`:

```json
{
  "slug": "new-suite",
  "name": "New Suite",
  "category": "Grand Luxury",
  "price": 500,
  "description": "Descripción de la habitación.",
  "amenities": ["Private Balcony", "Writing Desk"]
}
```

## Estructura del proyecto

```text
.
├── api/
│   └── index.js             # Servidor Express y CRUD de habitaciones
├── public/
│   └── Media/               # Imágenes, vídeos y fuentes
├── src/
│   ├── components/          # Componentes agrupados por sección
│   ├── context/             # Estado global del idioma
│   ├── data/                # Datos locales y opciones de formularios
│   ├── hooks/               # Hooks de UI, formularios y datos
│   ├── languages/           # Traducciones EN/ES
│   ├── pages/               # Páginas asociadas a las rutas
│   ├── styles/              # Hojas de estilo por sección
│   ├── App.tsx              # Configuración de rutas
│   └── main.tsx             # Punto de entrada de React
├── index.html
├── package.json
└── vite.config.ts
```

## Producción

```bash
npm run build
npm run preview
```

En el despliegue, configura `MONGODB_URI` como variable de entorno del proveedor y asegúrate de que el frontend pueda acceder a la URL pública de la API.

## Próximos pasos

- Añadir tests automáticos a la API (Vitest + Supertest).
- Conectar el formulario de reserva a un endpoint propio para guardar las pre-reservas.

## Notas de desarrollo

- Si se modifica el modelo de una habitación, actualiza tanto la validación de [`api/index.js`](./api/index.js) como el tipo y el fallback de [`src/data/rooms.ts`](./src/data/rooms.ts).
- Si se añade una página, registra su ruta en [`src/App.tsx`](./src/App.tsx) y actualiza la navegación.
- Los recursos estáticos se sirven desde `public`, por lo que sus rutas se resuelven desde `/Media/...`.

---

Desarrollado por **Ana Reyna Pérez Chavarría** · [LinkedIn](https://www.linkedin.com/in/anaperezchavarria/) · [GitHub](https://github.com/arperezch13)
