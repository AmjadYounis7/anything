# CodeCollab

Real-time collaborative code editor and code review platform. Users create or join coding rooms, edit code together, chat, and leave review comments.

**Stack:** PostgreSQL, Express, React, Node.js, TypeScript, Socket.IO, Tailwind CSS.
**Package manager:** pnpm (do not use npm or yarn).

## Team

| Name | Role                        |
| ---- | --------------------------- |
| TBD  | Team lead                   |
| TBD  | Frontend (React)            |
| TBD  | Backend (Express, Postgres) |

## Prerequisites

- [Node.js](https://nodejs.org) 22 or newer (`node -v`)
- [Git](https://git-scm.com)
- [PostgreSQL](https://www.postgresql.org/download/) running locally
- pnpm (next section)

## Install pnpm

```bash
npm install -g pnpm@12
pnpm -v
```

Rules for everyone:

- Always use `pnpm`. Never run `npm install` or `yarn`, because they create a second lockfile and different `node_modules`.
- Commit `pnpm-lock.yaml`. Never edit it by hand.
- Add a package to one app: `pnpm add <pkg> --filter client` or `pnpm add <pkg> --filter server` (add `-D` for dev dependencies).
- Add a tool for the whole repo (like Prettier): `pnpm add -D -w <pkg>`.

## Setup

```bash
git clone https://github.com/<org>/codecollab.git
cd codecollab
pnpm install
```

Copy the environment files (never commit the real `.env`):

```bash
# macOS / Linux / Git Bash
cp server/.env.example server/.env
cp client/.env.example client/.env

# Windows PowerShell
Copy-Item server/.env.example server/.env
Copy-Item client/.env.example client/.env
```

Create the database, then put your credentials in `DATABASE_URL` inside `server/.env`:

```bash
createdb codecollab
```

## Run

```bash
pnpm dev          # client and server together
pnpm dev:client   # http://localhost:5173
pnpm dev:server   # http://localhost:4000/api/health
```

Create the tables once (and again after pulling a new migration):

```bash
pnpm --filter server migrate:up
```

New migration files need a number at the start of the name (`0003_...`), which `pnpm --filter server migrate:create <name>` adds for you.

### Forgot password

"Forgot your password?" on the login page emails a link that works once and expires after 1 hour. It uses the same `SMTP_*` values as invitations, and the link points to the first address in `CLIENT_URL`.

### Email invitations

Owners invite people by email. Fill the `SMTP_*` values in `server/.env` (see `server/.env.example`). With Gmail, turn on 2-step verification and create an [app password](https://myaccount.google.com/apppasswords). Without these values the app still runs, and sending an invite shows "Email is not set up".

## Features

| Area      | What it does                                                                       |
| --------- | ---------------------------------------------------------------------------------- |
| Auth      | Register, log in, log out, refresh token in an httpOnly cookie, edit profile       |
| Rooms     | Create, edit and delete (owner), list on the dashboard with filters and stats      |
| Public    | Browse public rooms with search, language filter and pages, join as Guest          |
| Members   | Invite by email as Editor or Guest, accept or decline, change roles, remove people |
| Live room | Socket.IO: shared code, autosave, who is online, live cursors, chat                |
| Review    | Comments on a line (Owner and Editor), Guests read only                            |

## Socket events

| Client sends  | Server sends                                                                          |
| ------------- | ------------------------------------------------------------------------------------- |
| `room:join`   | `presence` (people online)                                                            |
| `code:change` | `code:update` to the others (saved to the database 1.5 s after typing stops)          |
| `cursor:move` | `cursor:update`, `cursor:remove`                                                      |
| `chat:send`   | `chat:message`                                                                        |
|               | `room:updated`, `members:changed`, `comments:changed`, `room:removed`, `room:deleted` |

## Scripts

| Command             | What it does                        |
| ------------------- | ----------------------------------- |
| `pnpm dev`          | Run client and server in watch mode |
| `pnpm build`        | Typecheck and build both apps       |
| `pnpm typecheck`    | TypeScript check for both apps      |
| `pnpm format`       | Format every file with Prettier     |
| `pnpm format:check` | Fail if any file is not formatted   |

## Import with `@`

Use the `@` alias instead of long relative paths. In both apps `@` points to that app's `src` folder.

```ts
// Good
import { APP_NAME } from "@/lib/constants";

// Avoid
import { APP_NAME } from "../../../lib/constants";
```

| App      | `@/` points to |
| -------- | -------------- |
| `client` | `client/src/`  |
| `server` | `server/src/`  |

Same-folder imports (`./Button`) are fine. The alias is defined once in each app's `tsconfig.json` (`paths`). Vite, `tsx` and `esbuild` read it from there. If VS Code shows a false error after a change, run **TypeScript: Restart TS Server** from the command palette (`Ctrl+Shift+P`).

## Code style: Prettier

The rules live in `.prettierrc` (semicolons, double quotes, Tailwind class sorting). Line endings are LF, enforced by `.gitattributes`.

### Format on save in VS Code (Ctrl+S)

1. Run `pnpm install` once, so the project's Prettier and Tailwind plugin exist.
2. Install the **Prettier - Code formatter** extension (`Ctrl+Shift+X`, search "Prettier", publisher: Prettier). Also install **Tailwind CSS IntelliSense**.
3. Open Settings (`Ctrl+,`):
   - Search **Format On Save** and tick **Editor: Format On Save**.
   - Search **Default Formatter** and choose **Prettier - Code formatter**.

Or edit the JSON directly: `Ctrl+Shift+P`, run **Preferences: Open User Settings (JSON)**, and add:

```json
{
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "files.eol": "\n",
  "typescript.preferences.importModuleSpecifier": "non-relative"
}
```

The last line makes VS Code auto-import with `@/...` instead of `../../`.

Check it works: change a string to single quotes, press `Ctrl+S`, and it should turn into double quotes. If nothing happens, open **View > Output**, pick **Prettier** in the dropdown, and read the error. The most common cause is skipping `pnpm install`.

Before opening a pull request, run `pnpm format:check`. If it fails, run `pnpm format`.

## Project structure

```
codecollab/
├── client/   React + TypeScript (Vite, Tailwind)
├── server/   Express + TypeScript (Socket.IO to be added)
├── docs/     BRD, ERD, wireframes, API and event contracts, decision log
├── .prettierrc
├── .gitattributes
├── pnpm-workspace.yaml
└── tsconfig.base.json
```

## Git workflow

- `main` is protected: no direct pushes, every change goes through a pull request.
- `develop` is the working branch. Branch from it and open pull requests into it.
- Branch names: `feature/CC-123-short-description`, `fix/CC-123-...`, `docs/CC-123-...`.
- Put the Jira key in commit messages and pull request titles, for example `CC-123: add join room endpoint`.
- At least one teammate reviews every pull request. Nobody approves their own.

## Documentation

Everything the team agrees on goes in `docs/`, including `decision-log.md`.

## Known limitations

- Running code inside rooms is an optional stretch feature and is not included.
- Conflict handling for simultaneous edits is basic.
