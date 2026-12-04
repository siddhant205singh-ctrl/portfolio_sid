# Siddhant Singh — Full-Stack Developer & AI/ML Portfolio

A production-quality, animated full-stack personal portfolio built with **React + Vite + Tailwind CSS + Three.js (R3F) + Framer Motion + GSAP + Lenis** on the frontend, and **Node.js + Express + MongoDB + JWT + Nodemailer** on the backend.

---

## Project Structure

```text
portfolio/
├── frontend/   # React + Vite client application
├── backend/    # Node.js + Express + MongoDB REST API
└── README.md
```

---

## Prerequisites

- **Node.js** v18+ and **npm** v9+
- **MongoDB** (Local Community Server on `mongodb://127.0.0.1:27017` or MongoDB Atlas URI)

---

## 1. Backend Setup (`/backend`)

```bash
cd backend
npm install
cp .env.example .env
```

Update `backend/.env` with your MongoDB URI, JWT secret, admin credentials, and optional Gmail SMTP credentials (`EMAIL_USER` / `EMAIL_PASS`):

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/siddhant_portfolio
JWT_SECRET=your_strong_jwt_secret
ADMIN_EMAIL=siddhant.25005194@kiet.edu
ADMIN_PASSWORD=your_admin_password
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_gmail_app_password
CLIENT_URL=http://localhost:5173
```

Seed the database with projects, skills, and education/experience data:

```bash
npm run seed
```

Start the backend API in development mode:

```bash
npm run dev
```

### Key Backend Endpoints
- `GET /api/health` — API & MongoDB health check
- `GET /api/projects?category=AI%20%2F%20ML` — List/filter projects
- `POST /api/auth/login` — Admin login returning a Bearer JWT
- `POST|PUT|DELETE /api/projects` — Admin-protected project mutations
- `GET /api/skills` — Categorized skill groups
- `GET /api/experience` — Timeline entries
- `POST /api/contact` — Rate-limited, validated contact form submission (persists to MongoDB + emails via Nodemailer)

---

## 2. Frontend Setup (`/frontend`)

```bash
cd frontend
npm install
cp .env.example .env
```

Verify `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the Vite development server:

```bash
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## 3. Production Build & Deployment Notes

### MongoDB Atlas
1. Create a free M0 cluster in MongoDB Atlas and whitelist your backend host (or `0.0.0.0/0` for Render).
2. Copy the connection string into `MONGO_URI` and run `npm run seed` once against the Atlas URI.

### Backend on Render
1. Create a new **Web Service** pointing to the `backend/` root directory.
2. Build command: `npm install`
3. Start command: `npm start`
4. Add all environment variables from `backend/.env.example`, setting `CLIENT_URL` to your deployed Vercel URL (e.g. `https://your-portfolio.vercel.app`).

### Frontend on Vercel
1. Import the repository into Vercel and set the **Root Directory** to `frontend`.
2. Framework preset: **Vite** (`npm run build`, output directory `dist`).
3. Set environment variable `VITE_API_URL` to your Render backend URL + `/api` (e.g. `https://your-api.onrender.com/api`).
4. Add a `vercel.json` rewrite if needed for client-side routing (`/* -> /index.html`).
