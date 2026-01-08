# Random Demo (React + Node + XAMPP MySQL)

This is a demo project with:
- **Home / Login / Signup / Dashboard** (React)
- **Express API** with cookie-based JWT auth
- **MySQL (XAMPP)** for the users table (your screenshot shows MySQL on **3307**)

## Prereqs
- Node.js + npm
- XAMPP (Apache optional, **MySQL required**)

## 1) Create the database + table
Open phpMyAdmin (XAMPP) and run the SQL in:
- server/sql/hack.sql

This creates a database named `hack`.

### Schema (3NF)
- `users(id, email, password_hash, created_at, updated_at)` — email is unique.
- `user_profiles(user_id, display_name, avatar_url, bio, updated_at)` — 1:1 with users.
- `roles(id, name)` — unique role names.
- `user_roles(user_id, role_id, assigned_at)` — junction table for many-to-many.

All tables use InnoDB with foreign keys; non-key attributes depend only on their keys (3NF/BCNF for these entities). The backend currently uses only `users`, but the extra tables make it easy to add RBAC and profiles without refactoring.

## 2) Configure server env
Copy:
- server/.env.example → server/.env

If your MySQL credentials differ, update `DB_USER` / `DB_PASSWORD` / `DB_PORT`.

## 3) Install deps
From the workspace root:
- `npm --workspace client i`
- `npm --workspace server i`

## 4) Run the app
Use two terminals:
- API: `npm run dev:server`
- Web: `npm run dev:client`

Then open:
- http://localhost:5173

## Notes
- The React dev server proxies `/api/*` to `http://localhost:4000`.
- Auth uses an **httpOnly cookie** (no localStorage token).
