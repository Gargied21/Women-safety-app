# 🛡️ SafeGuard — Women's Safety App

A full-stack MERN (MongoDB · Express · React · Node) safety app with:
- 🚨 **SOS Button** — hold 3 sec to alert all emergency contacts with live GPS link
- 📡 **Live Location Tracking** — real-time via Socket.io (emergency contacts watch on map)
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
│   │   ├── hooks/         ← useGeolocation, useSocket
│   │   └── utils/api.js   ← Axios with JWT interceptors
│   └── .env               ← REACT_APP_API_URL ✅ (added)
│
└── server/          ← Node/Express backend
    ├── server.js    ← Entry point
    ├── config/db.js ← MongoDB Atlas connection
    ├── models/      ← User (with embedded contacts + alert history)
    ├── controllers/ ← auth, sos, contacts
    ├── routes/      ← /api/auth, /api/sos, /api/contacts
    ├── middleware/  ← JWT protect middleware
    ├── socket.js    ← Socket.io live location rooms
    └── .env         ← All secrets
```

---

## 🚀 Setup & Run in VS Code

### Prerequisites
- **Node.js** v18+ — https://nodejs.org
- **VS Code** — https://code.visualstudio.com
- **MongoDB Atlas** account (free) — https://cloud.mongodb.com

---

### Step 1 — Open in VS Code

```bash
# Open the project folder
code women-safety-app
```

---

### Step 2 — Set Up MongoDB Atlas (Database)

1. Go to https://cloud.mongodb.com → sign up free
2. Create a **free M0 cluster** (any region)
3. Under **Database Access** → Add a database user (username + password)
4. Under **Network Access** → Add IP `0.0.0.0/0` (allow all, for dev)
5. Under **Database** → Connect → **Compass** or **Drivers** → copy the URI:
   ```
   mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/safety-app?retryWrites=true&w=majority
   ```
6. Open `server/.env` and replace `MONGO_URI` with your URI

---

### Step 3 — Configure `server/.env`

```env
PORT=5000
MONGO_URI=<your MongoDB Atlas connection URI>
JWT_SECRET=<a long, randomly generated secret>
CLIENT_URL=http://localhost:3000

# Optional — leave as-is for demo mode (no real SMS)
TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN=your_twilio_auth_token
TWILIO_PHONE_NUMBER=+1xxxxxxxxxx
```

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
✅ MongoDB Connected: cluster0.xxxxx.mongodb.net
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

Build and deploy the React app from the `client` directory (`npm run build`).
In production, the frontend uses its own origin for API requests unless
`REACT_APP_API_URL` is set. This works when the backend is served on the same
domain. If the backend is deployed separately, set `REACT_APP_API_URL` in the
frontend host's build environment to the backend's public origin (for example,
`https://api.example.com`), then redeploy the frontend.

On the backend host, set `CLIENT_URL` to the frontend's public origin and
configure the production `MONGO_URI` and `JWT_SECRET`. Do not use
`http://localhost:5000` as the frontend API URL in a production build:
visitors' browsers would send API requests to their own computers.

---

## 🗄️ Database Schema

MongoDB Atlas — database: `safety-app`, collection: `users`

```js
User {
  name: String,
  email: String (unique),
  phone: String (E.164 format, e.g. +919876543210),
  password: String (bcrypt hashed, never returned),
  emergencyContacts: [
    { name, phone, relationship: "family"|"friend"|"colleague"|"other" }
  ],  // max 5
  alertHistory: [
    { triggeredAt, latitude, longitude, contactsNotified, cancelledAt }
  ],
  trackingToken: String | null,       // live tracking session
  trackingTokenExpiry: Date | null,   // 2-hour expiry
  createdAt, updatedAt
}
```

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
| GET    | /api/health            | ❌   | Health check                         |

**Auth**: Send `Authorization: Bearer <token>` header.

---

## 📱 Twilio SMS Setup (Optional)

Without Twilio, the app runs in **Demo Mode** — SOS is logged to console instead of sending real SMS.

To enable real SMS:
1. Sign up at https://twilio.com (free trial gives ~$15 credits)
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
| `MongoDB connection error` | Check MONGO_URI in server/.env, ensure IP is whitelisted in Atlas |
| `Module not found: leaflet` | Run `npm install` in the client folder |
| `Port 3000 already in use` | Kill the process: `npx kill-port 3000` |
| `Location permission denied` | Allow location in browser settings |
| CORS error in browser | Ensure `CLIENT_URL=http://localhost:3000` in server/.env |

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
