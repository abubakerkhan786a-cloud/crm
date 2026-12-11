# Trellis CRM — Northwind Studio

Full-stack CRM built from the provided PDF dashboard designs. React + Vite frontend, Express + SQLite backend, JWT auth.

## Screens

Dashboard, Contacts (+detail), Companies (+detail), Deals (+detail), Sales pipeline (kanban with drag & drop), Leads (+detail with AI scoring), Tasks, Calendar, Documents, Databases (renewals views), Reports, Automations (+detail), Team members, Settings, Inbox, Projects (+detail board), plus command palette (⌘K), shortcuts (?), and all modals/menus/popovers.

## Preview in your browser (no install)

1. Open the repo and click **Code → Codespaces → Create codespace**, or go directly to <https://codespaces.new/abubakerkhan786a-cloud/crm>
2. Wait ~1 minute — dependencies install, the database seeds, and both servers start automatically
3. A browser tab opens with the app (port 5173)

**Login:** `ada@northwind.studio` / `northwind`

## Run it

**1. Start the API server** (port 4321):

```bash
cd server
npm install
npm run seed        # creates crm.db with demo data
PORT=4321 node src/index.js
```

**2. Start the frontend** (in a second terminal):

```bash
cd client
npm install
npm run dev
```

Open **http://localhost:5173**.

**Login:** `ada@northwind.studio` / `northwind` (all demo users share this password).

## Production build (optional)

```bash
cd client && npm run build
```

The Express server automatically serves `client/dist` when it exists, so after building you only need the server running on port 4321 — open http://localhost:4321.

## Structure

```
server/          Express REST API
  src/db.js      SQLite schema (22 tables)
  src/seed.js    Demo data from the design PDF
  src/auth.js    JWT auth
  src/index.js   All API routes
client/          React + Vite app
  src/pages/     One component per screen
  src/components/  Layout, dialogs, command palette, UI kit
```
