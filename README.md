# 🛡️ SafeGuard — Women's Safety App

A full-stack PostgreSQL · Express · React · Node safety app with:
- 🚨 **SOS Button** — hold 3 sec to alert all emergency contacts with live GPS link
- 📡 **Live Location Tracking** — secure location updates, with a live map for emergency contacts
- 👥 **Emergency Contacts** — add up to 5 people to be SMS-alerted on SOS
- 🗺️ **Safe Places Map** — nearby police stations, hospitals using OpenStreetMap
- ⏰ **Safety Check-in Timer** — set countdown; beeps if you don't check in
- 📞 **Fake Call** — simulate incoming call to exit unsafe situations
- 🎤 **Voice Recorder** — record audio evidence discreetly
- 📱 **SMS Alerts** — via Twilio (demo mode works without Twilio credentials)

---

## 📁 Project Structure

```
women-safety-app/
├── client/          ← React frontend (CRA + Tailwind)
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx        ← Main tabbed dashboard ✅ (added)
│   │   │   ├── TrackingReceiver.jsx ← Live tracking for contacts ✅ (added)
│   │   │   ├── Login.jsx
│   │   │   └── Register.jsx
│   │   ├── components/    ← All feature components
│   │   ├── context/       ← AuthContext (JWT state)
│   │   ├── hooks/         ← useGeolocation, useLiveTracking
│   │   └── utils/api.js   ← Axios with JWT interceptors
│   └── .env           ← Optional local client configuration
│
└── server/          ← Node/Express backend
    ├── server.js    ← Local/Render entry point
    ├── app.js       ← Shared Express routes for Vercel Functions
    ├── config/db.js ← PostgreSQL connection and schema setup
    ├── models/      ← Parameterized PostgreSQL queries
    ├── controllers/ ← auth, sos, contacts
    ├── routes/      ← /api/auth, /api/sos, /api/contacts
    ├── middleware/  ← JWT protect middleware
    ├── socket.js    ← Socket.io for standalone server deployments
    └── .env         ← All secrets
```

`api/[...path].js` is the Vercel serverless API handler. `vercel.json` configures
the frontend build and SPA routing.

---

## 🚀 Setup & Run in VS Code

### Prerequisites
- **Node.js** v18+ — https://nodejs.org
- **VS Code** — https://code.visualstudio.com
- **PostgreSQL** database (local or hosted)

---

### Step 1 — Open in VS Code

```bash
# Open the project folder
code women-safety-app
```

---

### Step 2 — Set Up PostgreSQL

Create a local database named `safeguard`, or provision a hosted PostgreSQL
database with SSL enabled. Copy its connection string:

```text
postgresql://<username>:<password>@<host>:5432/<database>
```

For local development with PostgreSQL installed, create the database with:

```bash
createdb safeguard
```

### Step 3 — Configure `server/.env`

```env
PORT=5000
DATABASE_URL=postgresql://<username>:<password>@<host>:5432/<database>
JWT_SECRET=<a long, randomly generated secret>
CLIENT_URL=http://localhost:3000

# Optional — leave unset for demo mode (no real SMS)
TWILIO_ACCOUNT_SID=
TWILIO_AUTH_TOKEN=
TWILIO_PHONE_NUMBER=
```

The server creates the required PostgreSQL tables and indexes on startup.
For local PostgreSQL without SSL, use a connection URL without `sslmode=require`.
Hosted production connections use SSL.

---

### Step 4 — Install Dependencies & Run

Open **two terminals** in VS Code (`Ctrl+`` ` `` → split terminal):

**Terminal 1 — Backend:**
```bash
cd server
npm install
npm run dev
```
You should see:
```
🛡️  SafeGuard Safety Server running on port 5000
✅ PostgreSQL connected: safeguard
📡 API ready at http://localhost:5000/api
🔌 WebSocket ready for live tracking
```

**Terminal 2 — Frontend:**
```bash
cd client
npm install
npm start
```
Browser opens at **http://localhost:3000** 🎉

---

## ☁️ Deployment Configuration

Vercel serves the React build and runs the Express API as serverless functions
from the same project and domain. Set the Vercel project's root directory to
the repository root (not `client/`), then configure these Production
environment variables:

- `DATABASE_URL` or `POSTGRES_URL` — a hosted PostgreSQL connection string
- `JWT_SECRET` — a long, random secret
- `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, and `TWILIO_PHONE_NUMBER` — optional;
  without these, alerts run in demo mode

Redeploy after adding environment variables. API requests use the same domain
as the frontend, so `REACT_APP_API_URL` is not needed. Emergency contacts'
tracking pages poll the API for locations; this works with Vercel serverless
functions, which do not keep a Socket.IO connection alive.

The local/Render `server/server.js` entry point remains available for running
the backend as a long-lived Express and Socket.IO server. Do not configure
both `DATABASE_URL` and `POSTGRES_URL` with different databases.

The PostgreSQL schema is created automatically at backend startup. Existing
MongoDB records are not copied automatically; export and migrate them before
switching if you need to preserve existing accounts, contacts, or SOS history.

---

## 🗄️ Database Schema

PostgreSQL database `safeguard` uses three tables:

- `users` — account details, password hashes, and active tracking token
- `emergency_contacts` — up to five contacts per user; deleted with the user
- `alert_history` — SOS coordinates and notification counts; deleted with the user
  and includes the tracking token and latest live coordinates for active alerts

Passwords are stored as bcrypt hashes. API responses never include password
hashes.

---

## 🔌 API Reference

| Method | Endpoint               | Auth | Description                          |
|--------|------------------------|------|--------------------------------------|
| POST   | /api/auth/register     | ❌   | Create account                       |
| POST   | /api/auth/login        | ❌   | Login → returns JWT                  |
| GET    | /api/auth/me           | ✅   | Get current user profile             |
| GET    | /api/contacts          | ✅   | List emergency contacts              |
| POST   | /api/contacts          | ✅   | Add emergency contact                |
| DELETE | /api/contacts/:id      | ✅   | Remove contact                       |
| PUT    | /api/contacts          | ✅   | Bulk-replace all contacts            |
| POST   | /api/sos/trigger       | ✅   | Send SOS (SMS + tracking token)      |
| DELETE | /api/sos/cancel        | ✅   | Cancel SOS / mark safe               |
| GET    | /api/sos/history       | ✅   | Last 10 SOS alerts                   |
| GET    | /api/sos/track/:token  | ❌   | Public — get tracking session info   |
| PUT    | /api/sos/track/:token/location | ✅ | Update live location for an SOS     |
| GET    | /api/health            | ❌   | Health check                         |

**Auth**: Send `Authorization: Bearer <token>` header.

---

## 📱 Twilio SMS Setup (Optional)

Without Twilio, the app runs in **Demo Mode** — SOS is logged to console instead of sending real SMS.

To enable real SMS:
1. Sign up at https://twilio.com
2. Get your Account SID, Auth Token, and a Twilio phone number
3. Add them to `server/.env`
4. Emergency contacts' phones must be in E.164 format: `+919876543210`

---

## 🧪 Test the App

1. Register with your name, email, and phone (use `+91XXXXXXXXXX` format)
2. Add an emergency contact in the **Contacts** tab
3. On the dashboard, **hold the SOS button for 3 seconds**
4. In demo mode — check server terminal for the SMS that would be sent
5. The tracking link (`/track/<token>`) can be opened in another browser tab

---

## 🐛 Common Issues

| Problem | Fix |
|---------|-----|
| `DATABASE_URL must be configured` | Set `DATABASE_URL` in `server/.env` or the hosting provider |
| `PostgreSQL startup error` | Verify the database is running and the connection string/SSL settings are correct |
| `Module not found: leaflet` | Run `npm install` in the client folder |
| `Port 3000 already in use` | Kill the process: `npx kill-port 3000` |
| `Location permission denied` | Allow location in browser settings |
| CORS error in browser | Set backend `CLIENT_URL` to the frontend's exact public origin |

---

## 🗺️ Roadmap / What's Next

- [ ] Push notifications (PWA)
- [ ] WhatsApp alerts via Twilio WhatsApp API
- [ ] Shake-to-SOS (device motion API)
- [ ] Panic mode via power button (mobile PWA)
- [ ] Alert history page with map replay
- [ ] Admin dashboard for NGOs

---

*Built with ❤️ to keep people safer.*
