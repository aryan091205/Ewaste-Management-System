# E-Waste-X — Pickup Request Portal (Adapted)

This is the original `Ewaste-X` MERN project, adapted into a simple e-waste
**pickup request portal**: users submit a request with item details and a
pickup address, and requests move through `pending → scheduled → collected`
(or `rejected`).

## What changed from the original repo
- **Auth:** replaced Privy/wallet-based login with plain email + password
  (bcrypt-hashed, JWT-based sessions).
- **Removed:** the bidding/marketplace system (`Bid` model, place/accept bid,
  buy-now flow) and the peer-to-peer donation-request flow — not needed for
  a pickup-request portal.
- **Kept:** the `EWaste` model (repurposed as a pickup request), image
  upload via Cloudinary, the impact-stats calculation (CO₂ saved), and the
  leaderboard.
- **Security fix:** the original repo's `.env` had real, live MongoDB and
  Cloudinary credentials committed to a public GitHub repo. That file has
  been deleted and replaced with `.env.example` — you must create your own
  `.env` files with your own credentials (instructions below). `.gitignore`
  now correctly excludes `.env`.
- **Bug fixes:** two pre-existing import-casing bugs (`Footer`/`footer`,
  `Hero`/`hero`) that would break the build on case-sensitive filesystems
  (Linux/most deployment platforms) have been fixed.

## Project structure
```
backend/     Express + MongoDB API
frontend/    React (Vite) app
```

## Setup

### 1. Backend
```bash
cd backend
npm install
cp .env.example .env
```
Edit `.env` and fill in:
- `MONGO_URI` — create a free cluster at https://mongodb.com/cloud/atlas,
  and copy its connection string.
- `JWT_SECRET` — any long random string, e.g. run `openssl rand -hex 32`.
- `CLOUDINARY_CLOUD_NAME` / `CLOUDINARY_API_KEY` / `CLOUDINARY_API_SECRET` —
  create a free account at https://cloudinary.com and copy these from your
  dashboard.

Then run:
```bash
npm run dev
```
The API runs on `http://localhost:3000`.

### 2. Frontend
```bash
cd frontend
npm install
cp .env.example .env
```
`VITE_API_BASE_URL` should already point at `http://localhost:3000` for
local development — change it if you deploy the backend elsewhere.

Then run:
```bash
npm run dev
```
The app runs on `http://localhost:5173`.

## Core flow to demo
1. Register an account (`/login` page → "Sign up").
2. Go to the "Scan" tab in the main app and submit a pickup request
   (item details + optional photo).
3. View it in "Products" / your profile — it starts as **pending**.
4. Open the request's detail page and use the status buttons to move it
   through **scheduled → collected** (this simulates a collector/admin
   updating the request — in a real deployment this action would be
   restricted to an admin role, which is a good "future work" point for
   your report).
5. Check the Impact Dashboard for aggregate stats (total e-waste reported,
   CO₂ saved from collected items) and the Leaderboard for per-user totals.

## Known simplifications (good "future scope" points for your report)
- Status updates are open to any logged-in user rather than restricted to
  an admin/collector role (the `User` model already has a `role` field
  you could use to add that restriction).
- No dedicated "nearby collection centers" directory yet — could be added
  as a simple static list or a new model.
- No email notifications when status changes.
