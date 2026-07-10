# Shop Ledger

A simple income/expense ledger for a shop, in INR, with sign up / sign in and MongoDB Atlas storage.

## Stack
- Backend: Express.js
- Database: MongoDB Atlas (via Mongoose)
- Auth: username + password (bcrypt-hashed), server-side session stored in Mongo (`connect-mongo`)
- Frontend: plain HTML/CSS/JS (no framework)

Collections created in your database (as requested, prefixed with `ACC`):
- `ACC_users` — accounts (username, hashed password, opening balance)
- `ACC_transactions` — income/expense entries
- `ACC_sessions` — login sessions

## 1. Install dependencies

```
npm install
```

## 2. Configure environment

Copy `.env.example` to `.env`:

```
cp .env.example .env
```

Then edit `.env`:
- `MONGODB_URI` — paste your MongoDB Atlas connection string (Atlas dashboard → Connect → Drivers). Make sure your current IP is allow-listed in Atlas → Network Access.
- `SESSION_SECRET` — any long random string.
- `PORT` — defaults to 3000.

## 3. Run it

```
npm start
```

Then open **http://localhost:3000** — it redirects to the sign-in page. Create an account, then you'll land on the ledger dashboard.

For development with auto-restart on file changes:

```
npm run dev
```

## How it works

- **Sign up / sign in**: passwords are hashed with bcrypt before being stored. A session cookie keeps you signed in.
- **Opening balance**: set this once (e.g. your shop's cash-in-hand today) from the balance card on the dashboard.
- **Entries**: add income or expense rows with a date, amount, and note. The ledger table shows a running balance, most recent entry first.
- **Balance stamp**: shows your current total balance (opening balance + all income − all expenses).

## Installable app (PWA)

The app ships with a `manifest.json` and a service worker (`public/sw.js`), so once it's running over `http://localhost:3000` (or deployed over HTTPS), most browsers will offer an **Install** option (address bar icon on desktop Chrome/Edge, "Add to Home Screen" on mobile). The app icon comes from `public/images/` (generated as `logo-64.png`, `logo-192.png`, `logo-512.png`, and a maskable `logo-maskable-512.png` for Android adaptive icons).

Note: installability requires HTTPS in production — `localhost` is an exception browsers allow for testing.

## UI restrictions

Across all pages: text selection is disabled (except inside input fields, so typing still works), images and links can't be dragged, and the right-click / long-press context menu is disabled. This is handled by `public/css/style.css` and `public/js/common.js`.

## Notes
- Each user only ever sees their own transactions (enforced server-side via the session).
- Deleting an entry recalculates the running balance automatically.
- The opening balance is set once at sign-up and can't be edited afterward.
