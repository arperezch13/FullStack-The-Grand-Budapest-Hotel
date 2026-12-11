# The Grand Budapest Hotel · Full Stack App

🇬🇧 English · 🇪🇸 [Leer en español](README.es.md)

Full stack web app inspired by *The Grand Budapest Hotel*: explore the suites, make a pre-booking, check in online, browse the hotel menu and visit Mendl's patisserie. It started as a static site in HTML, CSS and JavaScript, and I rebuilt it as a React + TypeScript app connected to my own REST API built with Node.js, Express and MongoDB Atlas.

**[▶ Live demo](https://full-stack-the-grand-budapest-hotel.vercel.app/)** · [Original static version](https://github.com/arperezch13/The-Grand-Budapest-Hotel)

## Highlights

- **Staff login with JWT.** Passwords are hashed with `bcryptjs`, `POST /api/auth/login` returns a token that expires in 8 hours, and the `requireAuth` middleware protects the write endpoints.
- **REST API with full CRUD** (`GET`, `POST`, `PUT`, `DELETE`) on MongoDB Atlas through **Mongoose** schemas, with validation and clear error codes (`400` / `401` / `404` / `500`).
- **Admin panel** (`/admin`, protected route) to list, create, edit and delete suites.
- **React 19 + TypeScript front end** with reusable components, custom hooks, React Router, lazy-loaded pages (`React.lazy` + `Suspense`) and absolute import aliases (`@components`, `@hooks`…).
- **Resilience:** if the API is down, the interface keeps working with typed local data.
- **Bilingual (EN/ES)** through a global language context, with the choice saved in `localStorage`.
- **Responsive** side menu, scroll animations, a counter and a typewriter effect.
- **Deployment-ready:** the API exports `app` so it runs as a serverless function on Vercel, reusing the database connection between requests.

## Stack

| Layer | Technologies |
| --- | --- |
| Front end | React 19, TypeScript, Vite, React Router |
| Back end | Node.js, Express 5 (run with `tsx`), `cors`, `morgan` |
| Database | MongoDB Atlas with **Mongoose** |
| Authentication | `jsonwebtoken` (JWT) and `bcryptjs` |
| Quality | ESLint, TypeScript type checking on build |
| Deployment | Vercel |

## Architecture

```mermaid
flowchart LR
    U[User] --> F[React + TypeScript<br/>Vite · React Router]
    F -- GET /api/rooms --> A[Express 5 API]
    F -- POST /api/auth/login<br/>Bearer token --> A
    A --> DB[(MongoDB Atlas<br/>GHBudapestRoom<br/>Rooms · Users)]
    F -. if the API fails .-> L[Local data<br/>src/data/rooms.ts]
```

## Technical decisions

- **Layered back end.** `routes/` define the URLs, `controllers/` hold the logic, `models/` hold the Mongoose schemas and `middlewares/` hold authentication, 404 and error handling.
- **Authentication.** The login compares the password with the stored hash (`bcrypt.compare`) and answers with the same generic message (`401`) for an unknown email or a wrong password, so valid emails are not revealed. The token travels in the `Authorization: Bearer <token>` header and is verified with `jwt.verify`.
- **Schema validation.** Mongoose validates on create and on update (`runValidators: true`): `slug` in `a-z0-9-` format, required text fields, `price` ≥ 0 and `amenities` as a list of strings.
- **Centralised errors.** One error middleware answers `400` (Mongoose validation or invalid id) and `500` (anything unexpected, without leaking details). Unknown routes return `404`.
- **Serverless-friendly connection.** `api/db.js` caches the `mongoose.connect` promise globally so Vercel does not open a new connection per request.
- **Local data fallback.** Rooms also live in `src/data/rooms.ts`. If MongoDB or the API fails, the site never shows an empty page.
- **Secrets out of the repository.** Everything sensitive (`MONGODB_URI`, `JWT_SECRET`, seed passwords) comes from environment variables. The front end only reads `VITE_API_URL`.

## Screenshots

<table>
  <tr>
    <th>Home (full page)</th>
    <th>Suites</th>
    <th>Booking</th>
    <th>Mobile</th>
  </tr>
  <tr>
    <td valign="top"><img src="screenshots/home.png" alt="Full home page" width="220"></td>
    <td valign="top"><img src="screenshots/suites.png" alt="Suites and rooms" width="220"></td>
    <td valign="top"><img src="screenshots/book-now.png" alt="Booking form" width="220"></td>
    <td valign="top"><img src="screenshots/mobile.png" alt="Mobile version" width="140"></td>
  </tr>
</table>

## What I learned

- Moving from a static site to a component-based architecture, separating responsibilities (pages, components, hooks, data, translations).
- Designing a REST API with its consumers in mind: consistent responses, validation and correct status codes.
- Implementing authentication end to end: password hashing, JWT, protected endpoints and protected routes in React.
- Getting an app ready for production: environment variables, a type-checked build and deployment on Vercel.

---

## Run it locally

### Requirements

- Node.js compatible with current versions of Vite and TypeScript.
- npm.
- A MongoDB Atlas cluster. Its Network Access list must allow your IP (and `0.0.0.0/0` for Vercel).

### Installation

```bash
npm install
```

Copy `.env.example` to `.env` in the project root and fill in your details:

```env
# Back end
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>/<options>
PORT=3001
JWT_SECRET=<long-random-string>

# Passwords for the test users (npm run seed:users), at least 8 characters
SEED_PASSWORD_1=<password>
SEED_PASSWORD_2=<password>
SEED_PASSWORD_3=<password>

# Front end (Vite)
VITE_API_URL=http://localhost:3001
```

| Variable | Used by | Notes |
| --- | --- | --- |
| `MONGODB_URI` | API | Required. The API uses the `GHBudapestRoom` database. |
| `PORT` | API | Optional (defaults to `3001`). |
| `JWT_SECRET` | API | Required: the server warns clearly if it is missing. |
| `SEED_PASSWORD_1/2/3` | `seed:users` script | Only needed to create the users; not needed on Vercel. |
| `VITE_API_URL` | Front end | URL of the API. Leave it empty in production to use the same domain. |

The `.env` file is excluded from Git; never publish credentials.

### Create the test users

```bash
npm run seed:users
```

The script creates (or updates) three users in the database that `MONGODB_URI` points to. It is safe to run it more than once because it matches users by email. It only prints the emails, never the passwords.

| Name | Email | Role |
| --- | --- | --- |
| Gustave H. | gustave@grandbudapest.com | admin |
| Zero Moustafa | zero@grandbudapest.com | staff |
| Agatha | agatha@grandbudapest.com | staff |

The passwords are the ones you set in `SEED_PASSWORD_1/2/3`. To create the users in production, run the script with the `MONGODB_URI` of the Atlas cluster used by the deployed app.

### Development

Open two terminals in the project root:

```bash
npm run dev   # Front end at http://localhost:5173
npm run api   # API at http://localhost:3001
```

The API address is read from `VITE_API_URL` in [`src/config.ts`](./src/config.ts).

### Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Vite development server with HMR. |
| `npm run api` | Express with auto-reload (`tsx watch`). |
| `npm run seed:users` | Creates or updates the three test users. |
| `npm run build` | Type-checks and builds for production into `dist/`. |
| `npm run preview` | Serves the production build locally. |
| `npm run lint` | Runs ESLint. |

## Front-end routes

| Route | Page | Access |
| --- | --- | --- |
| `/` | Home | Public |
| `/suites` | Suites and rooms | Public |
| `/mendls` | Mendl's patisserie | Public |
| `/letter` | Letter to M. Gustave | Public |
| `/check-in` | Check-in | Public |
| `/book-now` | Booking | Public |
| `/login` | Staff login | Public |
| `/admin` | Suites admin panel | **Login required** (redirects to `/login`) |

Any unknown route redirects to the home page. After login, the session is kept in `localStorage` and validated against `/api/auth/me` when the app loads.

## API

The API starts in [`api/index.js`](./api/index.js). All the requests, ready to run, are in [`api/requests.http`](./api/requests.http) (VS Code "REST Client" extension).

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/login` | No | Body `{ email, password }`. Returns `{ token, user }`; `401` if wrong. |
| `GET` | `/api/auth/me` | Token | Returns the current user. |
| `GET` | `/api/rooms` | No | Lists rooms, sorted by price (highest first). |
| `POST` | `/api/rooms` | Token | Creates a room (validated by the schema). |
| `PUT` | `/api/rooms/:id` | Token | Updates a room by its `ObjectId`. |
| `DELETE` | `/api/rooms/:id` | Token | Deletes a room by its `ObjectId`. |

Protected endpoints need the header `Authorization: Bearer <token>`.

| Status | When |
| --- | --- |
| `200` / `201` | Success / created. |
| `400` | Validation error (schema) or invalid `ObjectId`. |
| `401` | Missing, invalid or expired token; wrong credentials. |
| `404` | Room or route not found. |
| `500` | Unexpected server error. |

Example `GET /api/rooms` response:

```json
{
  "success": true,
  "recurso": "Habitación",
  "total": 5,
  "data": []
}
```

Example body for `POST` and `PUT`:

```json
{
  "slug": "new-suite",
  "name": "New Suite",
  "category": "Grand Luxury",
  "price": 500,
  "description": "Room description.",
  "amenities": ["Private Balcony", "Writing Desk"]
}
```

## Project structure

```text
.
├── api/
│   ├── index.js             # Start-up and global middlewares (cors, morgan, json)
│   ├── db.js                # mongoose.connect with a cached connection
│   ├── models/              # Mongoose schemas: Room, User
│   ├── controllers/         # Logic of each endpoint: rooms, auth
│   ├── routes/              # router.route() groups: rooms, auth
│   ├── middlewares/         # requireAuth, notFound (404), errorHandler (400/500)
│   ├── utils/               # JWT helpers
│   └── requests.http        # Every API request, ready to run
├── scripts/
│   └── seed-users.js        # Creates the 3 test users
├── public/
│   └── Media/               # Images, videos and fonts
├── src/
│   ├── components/          # Components grouped by section (auth, admin, layout…)
│   ├── context/             # Global state: language and session
│   ├── data/                # Local data and form options
│   ├── hooks/               # UI, form and data hooks
│   ├── languages/           # EN/ES translations
│   ├── pages/               # Pages mapped to routes (lazy-loaded)
│   ├── styles/              # Stylesheets by section
│   ├── utils/               # Helpers and API client
│   ├── App.tsx              # Routes, React.lazy + Suspense, protected routes
│   └── main.tsx             # React entry point
├── .env.example
├── index.html
├── package.json
└── vite.config.ts           # Plugins and import aliases (@components…)
```

## Production

```bash
npm run build
npm run preview
```

On Vercel, add these variables in **Settings → Environment Variables** and redeploy:

- `MONGODB_URI` (the same Atlas cluster where the users were created).
- `JWT_SECRET` (a long random string, different from the local one).
- `VITE_API_URL`: leave it empty so the front end calls the same domain, or set the public URL.

## Next steps

- Add automated API tests (Vitest + Supertest).
- Connect the booking form to its own endpoint to store pre-bookings.

## Development notes

- If you change the room model, update the schema in [`api/models/Room.js`](./api/models/Room.js) and the type and fallback in [`src/data/rooms.ts`](./src/data/rooms.ts).
- If you add a page, load it with `React.lazy` and register its route in [`src/App.tsx`](./src/App.tsx); wrap it in `ProtectedRoute` if it needs a session.
- If you add an alias, declare it in both [`vite.config.ts`](./vite.config.ts) and [`tsconfig.app.json`](./tsconfig.app.json).
- Static assets are served from `public`, so their paths resolve from `/Media/...`. Folder names are case-sensitive on Vercel (`/Media/Fonts`, not `/Media/fonts`).

---

Built by **Ana Reyna Pérez Chavarría** · [LinkedIn](https://www.linkedin.com/in/anaperezchavarria/) · [GitHub](https://github.com/arperezch13)
