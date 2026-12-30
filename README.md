# Team S — Official Team Portfolio & Content Management Portal

Official corporate portfolio and database-driven Content Management System (CMS) for **Team S**, **Smart Technologies (BD) Ltd.** — Authorized Distributor of **Corsair** and **BLUETTI** in Bangladesh.

- **Public Website:** Home, Team Structure & Organization Chart, 7 Individual Profiles (`/team/:slug`), Corsair & BLUETTI Brand Portfolios, Verified Achievements, Initiatives & Projects, Future Vision, Contact, and Light/Dark Mode.
- **Admin Dashboard (`/admin`):** Invite-only portal managed by two equal Super Administrators (**Hasin Saleh** and **Shoeb Mahmood**), with internal face-to-face management approval tracking for Team Lead **Sabbir Karim**, member self-service submissions (`My Profile`), and an approval queue.
- **100% Database-Driven:** Updating profiles, photos, products, projects, achievements, vision items, or homepage/contact settings requires **no code changes or redeployment**.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite 8, JavaScript, React Router, Tailwind CSS v4, Lucide React |
| Backend | Supabase (PostgreSQL, Authentication, Storage, Row Level Security) |
| Hosting | Cloudflare Pages |
| Tooling | VS Code, Git, GitHub, ESLint |

There is no separate backend server. All access controls are enforced at the database layer via PostgreSQL Row Level Security (RLS) and `SECURITY DEFINER` RPC functions.

---

## Local Development

### Prerequisites
- Node.js 20.19+ and npm
- Git
- A Supabase project

> **Windows PowerShell note:** If `npm` is blocked by execution policy, use `npm.cmd` (or run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` once).

### Setup & Run
```powershell
git clone https://github.com/Hasinzz/team-s-portfolio.git
cd team-s-portfolio
npm.cmd install
Copy-Item .env.example .env.local
```

Fill in `.env.local` (git-ignored) from **Supabase Dashboard → Project Settings → API**:
```env
VITE_SUPABASE_URL=https://YOUR-PROJECT-REF.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_YOUR_KEY
```

Start the dev server:
```powershell
npm.cmd run dev
```
Open **http://localhost:5173**.

### Scripts
| Command | Purpose |
|---|---|
| `npm.cmd run dev` | Local development server |
| `npm.cmd run build` | Production build into `dist/` |
| `npm.cmd run preview` | Preview the production build locally |
| `npm.cmd run lint` | Run ESLint across the codebase |

---

## Supabase Database Setup (Order of Execution)

Run the SQL files in **Supabase Dashboard → SQL Editor** in this exact order:

1. `supabase/migrations/0001_schema.sql` — 10 enums, 13 tables, constraints, indexes, and audit/history triggers.
2. `supabase/migrations/0002_security.sql` — role grants, RLS on all 13 tables, publish gate trigger, last-admin guard, and admin RPC functions.
3. `supabase/migrations/0003_storage.sql` — `public-media` (public read, admin write) and `submissions` (private per-user folder) buckets.
4. `supabase/seed/seed.sql` — initial verified brands, all 7 team members, Corsair & BLUETTI product lineups, initiatives, and site settings.
5. **Auth Settings:** In **Authentication → Sign In / Providers**, turn **OFF** *"Allow new users to sign up"*.
6. **Super Admin Bootstrap:** Create/invite Hasin Saleh and Shoeb Mahmood in **Authentication → Users**, then run `supabase/admin/bootstrap_super_admins.template.sql` in SQL Editor with their real emails (never commit real emails to Git).
7. **Verification:** Run `supabase/tests/rls_checks.sql` (runs inside a rolled-back transaction).

---

## Administration & Permissions

- **Super Admins (Hasin Saleh & Shoeb Mahmood):** Equal unrestricted access to all CMS sections, image uploads, approvals queue, Sabbir Karim management approval records, and User Management.
- **Business Team Lead (Sabbir Karim):** No dashboard login required. Super Admins record his face-to-face approvals (Required Yes/No, Pending/Confirmed, Date, Confirmed By, Internal Remarks) inside `management_approvals`. Items marked *Approval Required = Yes* and *Pending* cannot be published until confirmed.
- **Other Team Members:** Can receive individual accounts via administrator invitation, view their profile, submit biography/photo/achievement/project updates, and track submission status—never publish directly or edit others.

---

## Deployment (Cloudflare Pages)

1. Connect the GitHub repository (`Hasinzz/team-s-portfolio`) in **Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git**.
2. Build settings:
   - **Framework preset:** Vite (or None)
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
3. Add **Environment Variables** (Production & Preview):
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_PUBLISHABLE_KEY`
4. Deploy. Because `dist/` intentionally omits `404.html`, Cloudflare Pages automatically serves `index.html` for all React Router paths (e.g. `/team/hasin-saleh`, `/brands/corsair`) on refresh.
5. In **Supabase Dashboard → Authentication → URL Configuration**, update:
   - **Site URL:** your live Cloudflare Pages URL (or custom domain)
   - **Redirect URLs:** `https://your-domain.com/set-password`

---

## Security Rules

1. **Never** commit `.env`, `.env.local`, or `supabase/admin/*.local.sql`.
2. **Never** place the Supabase secret key (`sb_secret_...`) or legacy `service_role` key in frontend code or Cloudflare Pages `VITE_` variables.
3. All authorization is enforced by PostgreSQL RLS policies—never rely on frontend visibility alone.
