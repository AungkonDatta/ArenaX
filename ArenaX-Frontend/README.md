# ArenaX Frontend

Next.js frontend for ArenaX, the university e-sports tournament management system (AIUB CSC4161, Section D, Team 6). It talks to the NestJS API in `../ArenaX-Backend`.

## Stack

- Next.js 15 (App Router) with TypeScript
- Tailwind CSS 3, Inter font, lucide-react icons
- Zod for form validation in the browser
- Server Components for data fetching and Server Actions for every form and button
- JWT kept in an httpOnly cookie. The browser never reads the token.

## Run locally

1. Start the backend first (`ArenaX-Backend`, port 3000).
2. In this folder:

```bash
cp .env.example .env.local
npm install
npm run dev
```

3. Open http://localhost:3001

Seed accounts (from the backend seed script):

| Role | Email | Password |
|---|---|---|
| Admin | admin@arenax.local | Admin@123 |
| Organizer | organizer@arenax.local | Organizer@123 |
| Player | player1@arenax.local … player8@arenax.local | Player@123 |

## Environment variables

| Name | Example | Use |
|---|---|---|
| `BACKEND_URL` | `http://localhost:3000` | Base URL of the NestJS API, used on the server only |
| `NEXT_PUBLIC_TIMEZONE` | `Asia/Dhaka` | Time zone for all dates on the site |
| `COOKIE_SECURE` | `false` | Set to `true` when the site runs on HTTPS |

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Development server on port 3001 |
| `npm run build` | Production build |
| `npm start` | Runs the production build on port 3001 |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript check |

## Pages

| Route | Role | Rendering |
|---|---|---|
| `/` | Public | Server |
| `/tournaments` | Public | Server, search and filter in the URL |
| `/tournaments/[id]` | Public | Server, Overview, Bracket and Standings tabs |
| `/matches` | Public | Server |
| `/login`, `/register` | Public | Client forms |
| `/player/dashboard` | Player | Server |
| `/player/teams/[id]` | Player | Server with client forms |
| `/profile` | All roles | Server with a client form |
| `/organizer/dashboard` | Organizer | Server |
| `/organizer/tournaments/new` | Organizer | Client form |
| `/organizer/registrations`, `/organizer/tournaments/[id]/registrations` | Organizer | Server |
| `/organizer/matches`, `/organizer/tournaments/[id]/matches` | Organizer | Server |
| `/admin/users` | Admin | Server |
| `/admin/games` | Admin | Server |
| `/admin/audit-logs` | Admin | Server |

`src/middleware.ts` protects routes. A logged-out user goes to `/login`. A user who opens another role's area goes back to their own dashboard.

## Deploy

### Vercel (frontend)

1. Import the GitHub repo in Vercel and set **Root Directory** to `ArenaX-Frontend`.
2. Add the environment variables:
   - `BACKEND_URL`: the public URL of the API
   - `NEXT_PUBLIC_TIMEZONE`: `Asia/Dhaka`
   - `COOKIE_SECURE`: `true`
3. Deploy. The build command is `npm run build`.

### Backend and database

You can host the API on any Node host (Render, Railway, a VPS) with a PostgreSQL database (Neon, Supabase or Render PostgreSQL):

1. Set the same variables as the backend `.env`.
2. Use build command `npm install && npm run build` and start command `npm run start:prod`.
3. Migrations run automatically when the API starts.
4. Run `npm run seed` once to create the admin account.

The frontend calls the API from the server, so the API does not need any CORS change.
