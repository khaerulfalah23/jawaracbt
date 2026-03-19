## JawaraCBT (cbt-nextjs)

Platform CBT (Computer Based Test) berbasis Next.js App Router + Supabase (Auth, Database, Storage) dengan role `manager`, `teacher`, dan `student`.

Tech stack:

- Next.js 16 (App Router, Server Components, Server Actions)
- Supabase (Auth, Postgres + RLS, Storage)
- TanStack Query
- Zod
- Tailwind CSS

Dokumen terkait:

- ERD: `erd.dbml`
- Catatan DB: `documentation_database.md`

## Requirements

- Node.js >= 20
- Supabase CLI (dipakai via `npx supabase ...`)

## Setup (Local Dev - Supabase Cloud)

1. Install dependencies

```bash
npm ci
```

2. Buat env file

```bash
cp .env.sample .env.production
```

3. Isi `.env.production` minimal

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` (server-only)

4. Jalankan dev server

```bash
npm run dev
```

Buka: http://localhost:3000

## Database & Migrations (Supabase Cloud)

Migrations ada di `supabase/migrations/`.

Perintah umum:

```bash
# Link ke project Supabase Cloud
npx supabase link --project-ref <PROJECT_REF>

# Push migrations ke Supabase Cloud
npx supabase db push
```

Env yang dibutuhkan Supabase CLI untuk cloud:

- `SUPABASE_ACCESS_TOKEN`
- `SUPABASE_DB_PASSWORD`
- `SUPABASE_PROJECT_REF`

## Seed Data

Scripts:

```bash
npm run seed:manager # Buat user manager
npm run seed:data   # Seed data contoh (subjects, topics, dll)
```

## Auth, Roles, Permissions, dan RLS

Konsep:

- Auth user: Supabase Auth, profile tersimpan di `public.profiles`.
- Role/permission:
  - `roles`, `permissions`, `user_roles`, `role_permissions`, `user_permissions`
- RLS & helper permission: `supabase/migrations/20250308000700_permissions_rls.sql`

Aplikasi cek permission:

- Server Components membaca `x-user-permissions` dari headers (diset oleh `proxy.ts`).
  - `lib/auth/permissions/getPermissionsFromHeaders.ts`
  - `lib/auth/permissions/requirePermission.ts`

## Storage Buckets

Bucket yang dipakai:

- `profile-images`
- `topic-images`
- `subject-images`
- `subject-files` (PDF course content)
- `classroom-images`
- `report-files` (PDF reports)

## Project Structure

```text
app/                        # Next.js routes (role-based route groups)
  (auth)/                   # login, reset-password, dll
  (manager)/                # manager dashboard routes
  (teacher)/                # teacher dashboard routes
  (dashboard)/              # shared dashboard routes (termasuk student)
  api/                      # route handlers (server-only fetch/proxy)
actions/                    # Server Actions (use server), per domain
components/                 # UI components (digroup per domain)
  auth/
  classrooms/               # list, detail, form, assignments
  dashboard/                # layout, navigation, shared UI
  modals/
  students/                 # list, detail, form
  subject-exams/            # list, detail, form, take, guideline, results, finish
  subjects/                 # list, detail, form
  teachers/                 # list, detail, form
  topics/                   # list, detail, form
  ui/                       # shared
hooks/                      # TanStack Query hooks & UI hooks (per domain)
lib/                        # server-only dan shared utilities (per domain)
providers/                  # app/providers (query client, theme, dll)
schemas/                    # Zod schemas
types/                      # TypeScript types per domain
supabase/                   # config, migrations, seeds, templates (local template only)
```

Konvensi data fetching (di project ini):

- `lib/**` = query/mutation ke Supabase (server-only).
- `actions/**` = permission check + call `lib/**` + return `{ success, data?, message? }`.
- `hooks/**` = TanStack Query wrappers (queryKey stabil, invalidate saat mutation sukses).
- `schemas/**` & `types/**` = kontrak/validasi.

## Scripts

```bash
npm run dev        # Next dev server
npm run lint       # ESLint
npm run build      # Next build
npm run start      # Next start
```

## Deployment

Jalankan (contoh Node server):

```bash
npm ci
npm run build
npm run start
```

Pastikan environment production sudah di-set di platform hosting (Vercel/VM/Node hosting):

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` (server-only)

## Troubleshooting

### Error: Both middleware file and proxy file detected

Project ini memakai `proxy.ts` (bukan `middleware.ts`). Pastikan tidak ada `middleware.ts` di root.
