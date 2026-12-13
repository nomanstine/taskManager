# Tasks

Projects, tasks, comments and an append-only activity log for one team. Everyone is equal (no admin), and only invited members can sign in.

Next.js (App Router) · TypeScript · Tailwind CSS v4 · Radix · TanStack Query · Drizzle ORM · PostgreSQL

## Run locally

Needs only Docker or Podman; Node is not required on the machine.

```sh
docker compose up                        # or: podman compose up
docker compose exec web npm run db:seed  # demo data, once, on an empty database
```

Open http://localhost:3000 and sign in as `rafi@example.com` / `demo1234`. PostgreSQL is on port 5433.

On an empty database (no demo data), the app opens a page to create the first account. The setup code there is `setup` (change it with `SETUP_CODE` in `.env`).

## Mail

Invites and "Forgot password?" send mail through any SMTP service. Locally, with no settings, mails are caught and shown at http://localhost:8025 and go nowhere else. To send real mail, put the `SMTP_*` values from `.env.example` in `.env` and run `docker compose up -d`.

With Gmail: turn on 2-Step Verification, create an [app password](https://myaccount.google.com/apppasswords), and use `smtp.gmail.com`, port `465`, your address and that app password. Gmail limits how many mails you can send a day, which is fine for a small team.

## Deploy on Vercel with Neon

Vercel builds this as an ordinary Next.js project. `docker-compose.yml` is only for running it on your own computer.

1. Create a Neon project.
2. Put the code in a Git repository and import it in Vercel.
3. In Vercel, add these environment variables for **Production**:

   | Variable | Value |
   | --- | --- |
   | `DATABASE_URL` | Neon **pooled** connection string |
   | `DATABASE_URL_UNPOOLED` | Neon **direct** connection string (migrations) |
   | `APP_URL` | the app's address, e.g. `https://your-project.vercel.app` |
   | `SETUP_CODE` | a long random secret, for creating the first account |
   | `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD` | your mail service |
   | `MAIL_FROM` | optional sender name, e.g. `Tasks <you@gmail.com>` |

4. Deploy. A production build creates and updates the tables itself (`vercel-build`). Choose a function region close to your Neon region.
5. Open the app. It asks you to create the first account: enter your `SETUP_CODE`, name, email and password. The page closes for good once a member exists. Everyone else is invited from inside the app.

Do not run `db:seed` on the real database: its demo password is public.

## Google profile photos (optional)

Members can show their Google picture instead of initials. Google does not give out a picture for an email address, so each member chooses **Use my Google photo** in the profile menu once. This does not change how anyone signs in. Without these settings the menu item is hidden.

1. In the [Google Cloud console](https://console.cloud.google.com), create a project, then set up the **OAuth consent screen** (external) and publish it.
2. Under **Credentials**, create an **OAuth client ID** of type **Web application**.
3. Add the redirect URI `<APP_URL>/api/auth/google/callback`, for example `https://your-app.vercel.app/api/auth/google/callback` (and `http://localhost:3000/api/auth/google/callback` for local use).
4. Set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` in `.env` or in Vercel. `APP_URL` must be the address people actually open.

## Passwords

Members change their own password from the profile menu; it asks for the current one and signs out their other devices. A forgotten password is reset from "Forgot password?" on the sign-in page: the link goes only to that member's email and works once, for 1 hour.

If mail is not working, whoever runs the server can print a reset link: `npm run member:reset -- you@example.com`.

## Where things live

| Path | What |
| --- | --- |
| `src/locales/en.json` | all text shown to people |
| `src/styles/` | colours (`tokens.css`), text styles (`typography.css`), component classes built with `@apply` |
| `src/features/<name>/` | `api.ts` (requests), `hooks.ts` (data), `components/` (screens) |
| `src/components/ui/` | buttons, fields, dialog, side panel |
| `src/app/api/` | HTTP routes; rules and logging are in `src/server/services/` |
| `src/server/schema.ts` | database tables |

After changing the schema: `npm run db:generate`, then `npm run db:migrate`. Type check with `npm run typecheck`.
