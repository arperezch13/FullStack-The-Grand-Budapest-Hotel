# The Grand Budapest Hotel · Full Stack App

🇬🇧 [Read in English](README.md) · 🇪🇸 Español

Aplicación web full stack inspirada en *The Grand Budapest Hotel*: un sitio para explorar las suites, pre-reservar, hacer check-in online, consultar la carta del hotel y visitar la pastelería Mendl's. Nació como web estática en HTML, CSS y JavaScript y la reconstruí como aplicación React + TypeScript conectada a una API REST propia con Node.js, Express y MongoDB Atlas.

**[▶ Ver demo](https://full-stack-the-grand-budapest-hotel.vercel.app/)** · [Versión estática original](https://github.com/arperezch13/The-Grand-Budapest-Hotel)

## Lo más destacado

- **Inicio de sesión del personal con JWT.** Las contraseñas se guardan cifradas con `bcryptjs`, `POST /api/auth/login` devuelve un token que caduca en 8 horas y el middleware `requireAuth` protege los endpoints de escritura.
- **API REST con CRUD completo** (`GET`, `POST`, `PUT`, `DELETE`) sobre MongoDB Atlas mediante schemas de **Mongoose**, con validación y códigos de error claros (`400` / `401` / `404` / `500`).
- **Panel de administración** (`/admin`, ruta protegida) para listar, crear, editar y borrar suites.
- **Frontend en React 19 + TypeScript** con componentes reutilizables, hooks propios, React Router, páginas de carga diferida (`React.lazy` + `Suspense`) y alias de importación absolutos (`@components`, `@hooks`…).
- **Resiliencia:** si la API no responde, la interfaz sigue funcionando con datos locales tipados.
- **Bilingüe (EN/ES)** mediante un contexto global de idioma, con la elección guardada en `localStorage`.
- **Responsive**, con menú lateral, animaciones al hacer scroll, un contador y un efecto de máquina de escribir.
- **Listo para desplegar:** la API exporta `app` y funciona como función serverless en Vercel, reutilizando la conexión a la base de datos entre peticiones.

## Stack

| Capa | Tecnologías |
| --- | --- |
| Frontend | React 19, TypeScript, Vite, React Router |
| Backend | Node.js, Express 5 (ejecutado con `tsx`), `cors`, `morgan` |
| Base de datos | MongoDB Atlas con **Mongoose** |
| Autenticación | `jsonwebtoken` (JWT) y `bcryptjs` |
| Calidad | ESLint, comprobación de tipos en el build |
| Despliegue | Vercel |

## Arquitectura

```mermaid
flowchart LR
    U[Usuario] --> F[React + TypeScript<br/>Vite · React Router]
    F -- GET /api/rooms --> A[API Express 5]
    F -- POST /api/auth/login<br/>token Bearer --> A
    A --> DB[(MongoDB Atlas<br/>GHBudapestRoom<br/>Rooms · Users)]
    F -. si la API falla .-> L[Datos locales<br/>src/data/rooms.ts]
```

## Decisiones técnicas

- **Backend por capas.** `routes/` define las URL, `controllers/` contiene la lógica, `models/` los schemas de Mongoose y `middlewares/` la autenticación, el 404 y el tratamiento de errores.
- **Autenticación.** El login compara la contraseña con el hash guardado (`bcrypt.compare`) y responde con el mismo mensaje genérico (`401`) si el email no existe o la contraseña es incorrecta, para no revelar qué emails son válidos. El token viaja en la cabecera `Authorization: Bearer <token>` y se verifica con `jwt.verify`.
- **Validación con schemas.** Mongoose valida al crear y al actualizar (`runValidators: true`): `slug` con formato `a-z0-9-`, textos obligatorios, `price` ≥ 0 y `amenities` como lista de textos.
- **Errores centralizados.** Un middleware de errores responde `400` (validación de Mongoose o id inválido) y `500` (cualquier fallo inesperado, sin filtrar detalles). Las rutas desconocidas devuelven `404`.
- **Conexión pensada para serverless.** `api/db.js` guarda la promesa de `mongoose.connect` en una variable global para que Vercel no abra una conexión nueva en cada petición.
- **Datos locales de respaldo.** Las habitaciones también están en `src/data/rooms.ts`. Si MongoDB o la API fallan, la web nunca se queda vacía.
- **Secretos fuera del repositorio.** Todo lo sensible (`MONGODB_URI`, `JWT_SECRET`, contraseñas del seed) viene de variables de entorno. El frontend solo lee `VITE_API_URL`.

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
- Implementar la autenticación de principio a fin: cifrado de contraseñas, JWT, endpoints protegidos y rutas protegidas en React.
- Preparar una aplicación para producción: variables de entorno, build tipado y despliegue en Vercel.

---

## Instalación y ejecución en local

### Requisitos

- Node.js compatible con las versiones actuales de Vite y TypeScript.
- npm.
- Un clúster de MongoDB Atlas. Su lista de Network Access debe permitir tu IP (y `0.0.0.0/0` para Vercel).

### Instalación

```bash
npm install
```

Copia `.env.example` como `.env` en la raíz del proyecto y rellena tus datos:

```env
# Backend
MONGODB_URI=mongodb+srv://<usuario>:<contraseña>@<cluster>/<opciones>
PORT=3001
JWT_SECRET=<cadena-larga-aleatoria>

# Contraseñas de los usuarios de prueba (npm run seed:users), mínimo 8 caracteres
SEED_PASSWORD_1=<contraseña>
SEED_PASSWORD_2=<contraseña>
SEED_PASSWORD_3=<contraseña>

# Frontend (Vite)
VITE_API_URL=http://localhost:3001
```

| Variable | La usa | Notas |
| --- | --- | --- |
| `MONGODB_URI` | API | Obligatoria. La API usa la base de datos `GHBudapestRoom`. |
| `PORT` | API | Opcional (por defecto `3001`). |
| `JWT_SECRET` | API | Obligatoria: el servidor avisa con un error claro si falta. |
| `SEED_PASSWORD_1/2/3` | Script `seed:users` | Solo para crear los usuarios; no hacen falta en Vercel. |
| `VITE_API_URL` | Frontend | URL de la API. En producción déjala vacía para usar el mismo dominio. |

El archivo `.env` está excluido de Git; nunca publiques credenciales.

### Crear los usuarios de prueba

```bash
npm run seed:users
```

El script crea (o actualiza) tres usuarios en la base de datos a la que apunte `MONGODB_URI`. Se puede ejecutar varias veces sin duplicar nada, porque busca a cada usuario por su email. Solo muestra los emails, nunca las contraseñas.

| Nombre | Email | Rol |
| --- | --- | --- |
| Gustave H. | gustave@grandbudapest.com | admin |
| Zero Moustafa | zero@grandbudapest.com | staff |
| Agatha | agatha@grandbudapest.com | staff |

Las contraseñas son las que pongas en `SEED_PASSWORD_1/2/3`. Para crear los usuarios en producción, ejecuta el script con el `MONGODB_URI` del clúster de Atlas que usa la aplicación desplegada.

### Desarrollo

Abre dos terminales en la raíz del proyecto:

```bash
npm run dev   # Frontend en http://localhost:5173
npm run api   # API en http://localhost:3001
```

La dirección de la API se lee de `VITE_API_URL` en [`src/config.ts`](./src/config.ts).

### Scripts

| Comando | Descripción |
| --- | --- |
| `npm run dev` | Servidor de desarrollo de Vite con HMR. |
| `npm run api` | Express con recarga automática (`tsx watch`). |
| `npm run seed:users` | Crea o actualiza los tres usuarios de prueba. |
| `npm run build` | Comprueba los tipos y genera el build de producción en `dist/`. |
| `npm run preview` | Sirve el build de producción en local. |
| `npm run lint` | Ejecuta ESLint. |

## Rutas del frontend

| Ruta | Página | Acceso |
| --- | --- | --- |
| `/` | Inicio | Pública |
| `/suites` | Suites y habitaciones | Pública |
| `/mendls` | Pastelería Mendl's | Pública |
| `/letter` | Carta a M. Gustave | Pública |
| `/check-in` | Check-in | Pública |
| `/book-now` | Reservas | Pública |
| `/login` | Inicio de sesión del personal | Pública |
| `/admin` | Panel de administración de suites | **Requiere sesión** (redirige a `/login`) |

Cualquier ruta desconocida redirige a la página de inicio. Tras iniciar sesión, la sesión se guarda en `localStorage` y se valida con `/api/auth/me` al cargar la aplicación.

## API

La API arranca en [`api/index.js`](./api/index.js). Todas las peticiones, listas para ejecutar, están en [`api/requests.http`](./api/requests.http) (extensión "REST Client" de VS Code).

| Método | Endpoint | Autenticación | Descripción |
| --- | --- | --- | --- |
| `POST` | `/api/auth/login` | No | Cuerpo `{ email, password }`. Devuelve `{ token, user }`; `401` si falla. |
| `GET` | `/api/auth/me` | Token | Devuelve el usuario actual. |
| `GET` | `/api/rooms` | No | Lista las habitaciones, de mayor a menor precio. |
| `POST` | `/api/rooms` | Token | Crea una habitación (validada por el schema). |
| `PUT` | `/api/rooms/:id` | Token | Modifica una habitación por su `ObjectId`. |
| `DELETE` | `/api/rooms/:id` | Token | Elimina una habitación por su `ObjectId`. |

Los endpoints protegidos necesitan la cabecera `Authorization: Bearer <token>`.

| Código | Cuándo |
| --- | --- |
| `200` / `201` | Correcto / creado. |
| `400` | Error de validación (schema) o `ObjectId` inválido. |
| `401` | Token ausente, inválido o caducado; credenciales incorrectas. |
| `404` | Habitación o ruta no encontrada. |
| `500` | Error inesperado del servidor. |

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
  "slug": "nueva-suite",
  "name": "Nueva Suite",
  "category": "Grand Luxury",
  "price": 500,
  "description": "Descripción de la habitación.",
  "amenities": ["Balcón privado", "Escritorio"]
}
```

## Estructura del proyecto

```text
.
├── api/
│   ├── index.js             # Arranque y middlewares globales (cors, morgan, json)
│   ├── db.js                # mongoose.connect con conexión reutilizada
│   ├── models/              # Schemas de Mongoose: Room, User
│   ├── controllers/         # Lógica de cada endpoint: rooms, auth
│   ├── routes/              # Grupos con router.route(): rooms, auth
│   ├── middlewares/         # requireAuth, notFound (404), errorHandler (400/500)
│   ├── utils/               # Utilidades de JWT
│   └── requests.http        # Todas las peticiones de la API, listas para ejecutar
├── scripts/
│   └── seed-users.js        # Crea los 3 usuarios de prueba
├── public/
│   └── Media/               # Imágenes, vídeos y fuentes
├── src/
│   ├── components/          # Componentes agrupados por sección (auth, admin, layout…)
│   ├── context/             # Estado global: idioma y sesión
│   ├── data/                # Datos locales y opciones de formularios
│   ├── hooks/               # Hooks de interfaz, formularios y datos
│   ├── languages/           # Traducciones EN/ES
│   ├── pages/               # Páginas asociadas a rutas (carga diferida)
│   ├── styles/              # Hojas de estilo por sección
│   ├── utils/               # Utilidades y cliente de la API
│   ├── App.tsx              # Rutas, React.lazy + Suspense, rutas protegidas
│   └── main.tsx             # Punto de entrada de React
├── .env.example
├── index.html
├── package.json
└── vite.config.ts           # Plugins y alias de importación (@components…)
```

## Producción

```bash
npm run build
npm run preview
```

En Vercel añade estas variables en **Settings → Environment Variables** y vuelve a desplegar:

- `MONGODB_URI` (el mismo clúster de Atlas donde se crearon los usuarios).
- `JWT_SECRET` (una cadena larga y aleatoria, distinta de la local).
- `VITE_API_URL`: déjala vacía para que el frontend llame al mismo dominio, o pon la URL pública.

## Próximos pasos

- Añadir tests automáticos a la API (Vitest + Supertest).
- Conectar el formulario de reserva a un endpoint propio para guardar las pre-reservas.

## Notas de desarrollo

- Si se modifica el modelo de una habitación, actualiza el schema de [`api/models/Room.js`](./api/models/Room.js) y el tipo y el fallback de [`src/data/rooms.ts`](./src/data/rooms.ts).
- Si se añade una página, cárgala con `React.lazy` y registra su ruta en [`src/App.tsx`](./src/App.tsx); envuélvela en `ProtectedRoute` si necesita sesión.
- Si se añade un alias, decláralo en [`vite.config.ts`](./vite.config.ts) y en [`tsconfig.app.json`](./tsconfig.app.json).
- Los recursos estáticos se sirven desde `public`, por lo que sus rutas se resuelven desde `/Media/...`. En Vercel los nombres de carpeta distinguen mayúsculas (`/Media/Fonts`, no `/Media/fonts`).

---

Desarrollado por **Ana Reyna Pérez Chavarría** · [LinkedIn](https://www.linkedin.com/in/anaperezchavarria/) · [GitHub](https://github.com/arperezch13)
