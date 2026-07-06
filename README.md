# HelpDesk — Frontend

React + TypeScript SPA for the HelpDesk ticket system. Talks to the ASP.NET backend
(`../HelpDesk-back`) over its REST API and SignalR hub.

## Tech stack

| Concern            | Technology |
|--------------------|------------|
| Build / dev server | Vite |
| UI                 | React 19 + TypeScript |
| Styling            | Tailwind CSS v4 + shadcn/ui-style components (`src/components/ui`) |
| Server state       | TanStack Query (React Query) — no Redux |
| Routing            | React Router |
| Forms              | React Hook Form + Zod |
| Real-time          | `@microsoft/signalr` client |
| Icons              | lucide-react |

## Getting started

Prerequisites: Node 20+ and the backend running on `http://localhost:5169`.

```bash
npm install
npm run dev      # http://localhost:5173
```

The Vite dev server **proxies** `/api` and `/hubs` to the backend (`vite.config.ts`), so the app
uses same-origin relative URLs and needs no CORS configuration in development.

```bash
npm run build    # type-check (tsc -b) + production build to dist/
npm run preview  # serve the production build
```

### Sign in

Use a seeded backend account, e.g. `admin@helpdesk.local` / `Admin123!` (admin) or
`alice@helpdesk.local` / `Password123!` (regular user).

## Pages

`Login`, `Register`, `Dashboard`, `My Tickets`, `Create Ticket`, `Ticket Details`,
`Admin Dashboard`, `404`. Admin-only routes are guarded client-side (and enforced server-side).

## Architecture notes

- **Auth**: JWT stored in `localStorage`; `AuthContext` exposes `login/register/logout` and
  `isAdmin`. The API client attaches `Authorization: Bearer …` and logs the user out on a 401.
- **Server state via React Query**: queries for tickets/users, mutations that invalidate the
  affected query keys. No global client-state library — server data lives in the query cache.
- **Real-time**: on the ticket details page a SignalR connection joins the ticket's group and
  invalidates the query on `TicketStatusChanged` / `TicketAssigned` / `CommentAdded`.
- **API client**: a small typed `fetch` wrapper (`src/lib/api`). Types mirror the backend DTOs.
  A NSwag-generated client can be produced instead from the backend's `nswag.json`
  (`clients/helpdesk-client.ts`) if a fully generated contract is preferred.
