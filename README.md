# The Grand Budapest Hotel · Full Stack App

🇬🇧 English · 🇪🇸 [Leer en español](README.es.md)

Full stack web app inspired by *The Grand Budapest Hotel*: explore the suites, make a pre-booking, check in online, browse the hotel menu and visit Mendl's patisserie. It started as a static site in HTML, CSS and JavaScript, and I rebuilt it as a React + TypeScript app connected to my own REST API built with Node.js, Express and MongoDB Atlas.

**[▶ Live demo](https://full-stack-the-grand-budapest-hotel.vercel.app/)** · [Original static version](https://github.com/arperezch13/The-Grand-Budapest-Hotel)

## Highlights

- **REST API with full CRUD** (`GET`, `POST`, `PUT`, `DELETE`) on MongoDB Atlas, with data validation and clear error codes (`400` / `404`).
- **React 19 + TypeScript front end** with reusable components, custom hooks and React Router.
- **Resilience:** if the API is down, the interface keeps working with typed local data.
- **Bilingual (EN/ES)** through a global language context, with the choice saved in `localStorage`.
- **Responsive** side menu, scroll animations, a counter and a typewriter effect.
- **Deployment-ready:** the API exports `app` so it can be integrated with platforms such as Vercel.

## Stack

| Layer | Technologies |
| --- | --- |
| Front end | React 19, TypeScript, Vite, React Router |
| Back end | Node.js, Express 5 (run with `tsx`) |
| Database | MongoDB Atlas (official `mongodb` driver) |
| Quality | ESLint, TypeScript type checking on build |
| Deployment | Vercel |

## Architecture

```mermaid
flowchart LR
    U[User] --> F[React + TypeScript<br/>Vite · React Router]
    F -- fetch /api/rooms --> A[Express 5 API]
    A --> DB[(MongoDB Atlas<br/>GHBudapestRoom.Rooms)]
    F -. if the API fails .-> L[Local data<br/>src/data/rooms.ts]
```

## Technical decisions

- **Local data fallback.** Rooms also live in `src/data/rooms.ts`. If MongoDB or the API fails, the site never shows an empty page; when the API responds, its data replaces the local data for the session.
- **Server-side validation.** Before saving, the API checks every field (`slug` in `a-z0-9-` format, required text fields, `price` as a number ≥ 0, `amenities` as a list of strings) and **drops any unexpected fields**, so no unplanned data reaches the database.
- **Explicit errors.** `PUT` and `DELETE` validate the `ObjectId`: they return `400` if it is invalid and `404` if the room does not exist. Any unknown route under `/api` returns `404`.
- **Credentials out of the repository.** The MongoDB connection is read from environment variables (`.env` locally, provider variables in production).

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
- Getting an app ready for production: environment variables, a type-checked build and deployment on Vercel.

---

## Run it locally

### Requirements

- Node.js compatible with current versions of Vite and TypeScript.
- npm.
- MongoDB Atlas (only needed to load rooms from the API).

### Installation

```bash
npm install --legacy-peer-deps
```

Copy `.env.example` to `.env` in the project root and fill in your details:

```env
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>/<options>
PORT=3001
```

`MONGODB_URI` is required to start the server. `PORT` is optional (defaults to `3001`). The `.env` file is excluded from Git; never publish credentials.

The API uses the `GHBudapestRoom` database and the `Rooms` collection.

### Development

Open two terminals in the project root:

```bash
npm run dev   # Front end at http://localhost:5173
npm run api   # API at http://localhost:3001
```

The API address is set in [`src/config.ts`](./src/config.ts). If you change the port or host the API elsewhere, update `API_URL`.

### Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Vite development server with HMR. |
| `npm run api` | Express with auto-reload (`tsx watch`). |
| `npm run build` | Type-checks and builds for production into `dist/`. |
| `npm run preview` | Serves the production build locally. |
| `npm run lint` | Runs ESLint. |

## Front-end routes

| Route | Page |
| --- | --- |
| `/` | Home |
| `/suites` | Suites and rooms |
| `/mendls` | Mendl's patisserie |
| `/letter` | Hotel menu |
| `/check-in` | Check-in |
| `/book-now` | Booking |

Any unknown route redirects to the home page.

## API

The API lives in [`api/index.js`](./api/index.js).

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/rooms` | Lists rooms, sorted by price (highest first). |
| `POST` | `/api/rooms` | Creates a room (validated body). |
| `PUT` | `/api/rooms/:id` | Updates a room by its `ObjectId`. |
| `DELETE` | `/api/rooms/:id` | Deletes a room by its `ObjectId`. |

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
│   └── index.js             # Express server and rooms CRUD
├── public/
│   └── Media/               # Images, videos and fonts
├── src/
│   ├── components/          # Components grouped by section
│   ├── context/             # Global language state
│   ├── data/                # Local data and form options
│   ├── hooks/               # UI, form and data hooks
│   ├── languages/           # EN/ES translations
│   ├── pages/               # Pages mapped to routes
│   ├── styles/              # Stylesheets by section
│   ├── App.tsx              # Route configuration
│   └── main.tsx             # React entry point
├── index.html
├── package.json
└── vite.config.ts
```

## Production

```bash
npm run build
npm run preview
```

When deploying, set `MONGODB_URI` as an environment variable on your provider and make sure the front end can reach the public API URL.

## Next steps

- Add automated API tests (Vitest + Supertest).
- Connect the booking form to its own endpoint to store pre-bookings.

## Development notes

- If you change the room model, update both the validation in [`api/index.js`](./api/index.js) and the type and fallback in [`src/data/rooms.ts`](./src/data/rooms.ts).
- If you add a page, register its route in [`src/App.tsx`](./src/App.tsx) and update the navigation.
- Static assets are served from `public`, so their paths resolve from `/Media/...`.

---

Built by **Ana Reyna Pérez Chavarría** · [LinkedIn](https://www.linkedin.com/in/anaperezchavarria/) · [GitHub](https://github.com/arperezch13)
