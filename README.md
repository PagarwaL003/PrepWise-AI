# PrepWise-AI

PrepWise-AI is a modern, AI-powered interview preparation platform designed to help users practice, track, and improve their interview skills. With a sleek interface, smart session management, and AI-generated questions, PrepWise-AI is your all-in-one solution for acing interviews.

---

## ✨ Features

- 🔒 **User Authentication:** Secure sign up and login
- 📝 **Interview Sessions:** Create, manage, and review interview sessions
- 🤖 **AI-Generated Questions:** Get dynamic, role-specific questions and explanations
- 📊 **Dashboard:** Visualize your progress with summary cards
- ⚡ **Fast & Responsive:** Built with Vite and React for a smooth experience

---

## 🛠️ Tech Stack

| Layer      | Technology                           |
|------------|--------------------------------------|
| Frontend   | React, Vite, JavaScript, TailwindCSS |
| Backend    | Node.js, Express.js                  |
| Database   | MongoDB                              |
| AI         | Gemini AI                            |
| Deployment | Vercel (frontend and backend)        |

---

## 📁 Project Structure

```text
PrepWise-AI/
├── backend/
│   └── prep-ai/         # Express API server (all backend code)
│       ├── config/      # DB config
│       ├── controllers/ # Route controllers
│       ├── middlewares/ # Auth & upload middleware
│       ├── models/      # Mongoose models
│       ├── routes/      # API routes
│       └── utils/       # Utility functions
├── frontend/
│   └── prep-ai/         # React/Vite frontend app
│       ├── public/      # Static assets
│       ├── src/         # Source code
│       │   ├── components/ # Reusable UI components
│       │   ├── context/    # React context
│       │   ├── Pages/      # App pages
│       │   └── utils/      # Helpers & API
├── .gitignore
├── README.md
```

---

## ⚙️ Setup Instructions

### Prerequisites
- [Node.js](https://nodejs.org/) & npm
- [MongoDB](https://www.mongodb.com/) (local or Atlas)


### 1. Backend Setup
```sh
cd backend/prep-ai
npm install
npm run dev   # or: npm start
```

Create `backend/prep-ai/.env`:

```env
MONGO_URL=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/
JWT_SECRET=<any long random string>
GEMINI_API_KEY=<your Google Gemini API key>
# Optional
GEMINI_MODEL=gemini-3.5-flash-lite
FRONTEND_URL=http://localhost:5173
PORT=3000
```

The API runs on `http://localhost:3000`. Check it with `http://localhost:3000/api/health`.

### 2. Frontend Setup
```sh
cd frontend/prep-ai
npm install
npm run dev
```

In development the frontend calls `http://localhost:3000`. To point local development at another backend (for example the deployed one), create `frontend/prep-ai/.env.development.local`:

```env
VITE_API_BASE_URL=https://prepwise-backend-one.vercel.app
```

---

## 🚀 Deployment (Vercel)

The app is deployed as **two Vercel projects built from this repository**:

| Part     | Live URL                                   | Vercel Root Directory |
|----------|--------------------------------------------|-----------------------|
| Frontend | https://prepwise-a.vercel.app              | `frontend/prep-ai`    |
| Backend  | https://prepwise-backend-one.vercel.app    | `backend/prep-ai`     |

Both projects are connected to GitHub, so every push to `main` redeploys them.

### Backend project

- **Root Directory:** `backend/prep-ai`. **Framework Preset:** Other.
- [`backend/prep-ai/vercel.json`](backend/prep-ai/vercel.json) builds `server.js` with `@vercel/node` and sends every route to it. `server.js` exports the Express app, and only calls `app.listen()` when it is not running on Vercel.
- **Environment variables** (Project → Settings → Environment Variables):

| Variable         | Required | Description |
|------------------|----------|-------------|
| `MONGO_URL`      | Yes      | MongoDB Atlas connection string |
| `JWT_SECRET`     | Yes      | Secret used to sign login tokens |
| `GEMINI_API_KEY` | Yes      | Google Gemini API key |
| `GEMINI_MODEL`   | No       | Gemini model name. Defaults to `gemini-3.5-flash-lite` |
| `FRONTEND_URL`   | No       | Extra allowed CORS origins, comma-separated. `https://prepwise-a.vercel.app` and the localhost ports are always allowed |

> Changing an environment variable only takes effect after a **redeploy** (Deployments → ⋯ → Redeploy).

### Frontend project

- **Root Directory:** `frontend/prep-ai`. **Framework Preset:** Vite (build command `npm run build`, output directory `dist`).
- [`frontend/prep-ai/vercel.json`](frontend/prep-ai/vercel.json) rewrites every path to `index.html`, so links such as `/dashboard` work when opened directly or refreshed.
- Production builds call `https://prepwise-backend-one.vercel.app` by default. To use a different backend, set `VITE_API_BASE_URL` in the frontend project's environment variables and redeploy.

### MongoDB Atlas

- **Network Access** must allow `0.0.0.0/0`, because Vercel does not use fixed IP addresses.
- Free (M0) clusters are **paused automatically after a period of inactivity**. A paused cluster's hostname stops resolving, and the backend reports `Database connection failed ... querySrv ENOTFOUND`. Fix it in Atlas: open the cluster's **⋯** menu → **Resume Cluster**, wait 3–5 minutes, and nothing in Vercel needs to change.

### Checking a deployment

- `https://prepwise-backend-one.vercel.app/api/health` should return `{"success":true,"db":"connected"}`.
- `https://prepwise-a.vercel.app/dashboard` should load (or redirect to `/login` when signed out) rather than showing a 404.

### Notes

- Vercel functions have a read-only filesystem, so profile photos are not saved to disk. The upload endpoint returns the image as a base64 data URL (PNG/JPEG, max 2 MB), which is stored with the user.
- The backend reuses one MongoDB connection across requests, and returns a JSON error instead of crashing when the database is unreachable.

### Troubleshooting

| Symptom | Likely cause |
|---------|--------------|
| Backend returns `FUNCTION_INVOCATION_FAILED` | `server.js` must export the Express app (`module.exports = app`), not a `serverless-http` handler |
| `/api/health` shows `Database connection failed` | Atlas cluster paused, wrong `MONGO_URL`, or Network Access not allowing `0.0.0.0/0` |
| Browser console shows CORS errors | The frontend's address is not an allowed origin. Add it to `FRONTEND_URL` and redeploy |
| AI question generation fails with a 404 from Gemini | The model was retired. Set `GEMINI_MODEL` to a current model and redeploy |
| `/dashboard` shows Vercel's 404 page | `frontend/prep-ai/vercel.json` is missing |

---

## 🤝 Contributing

Pull requests are welcome! For major changes, please open an issue first to discuss what you would like to change.


