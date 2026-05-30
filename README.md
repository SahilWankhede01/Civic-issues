# CivicTrack

CivicTrack is a MERN civic complaint platform for reporting potholes, garbage issues, hygiene problems, and broken streetlights. The frontend is built with Vite, React, React Router, Axios, Tailwind CSS, and Leaflet, and it integrates with the existing Express and MongoDB backend in this repo.

## Structure

```text
backend/
  config/
  controllers/
  middleware/
  models/
  routes/
  .env.example
  package.json
  server.js
frontend/
  public/
  src/
    components/
    context/
    pages/
    services/
    App.jsx
    index.css
    main.jsx
  .env.example
  index.html
  package.json
  postcss.config.js
  tailwind.config.js
  vite.config.js
README.md
```

## Install

### Backend

```powershell
cd backend
npm install
Copy-Item .env.example .env
npm run dev
```

### Frontend

```powershell
cd frontend
npm install
Copy-Item .env.example .env
npm run dev
```

## Environment Variables

### Backend `.env`

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/civictrack
JWT_SECRET=supersecretjwt
CLOUDINARY_CLOUD_NAME=demo_cloud
CLOUDINARY_API_KEY=123456789
CLOUDINARY_API_SECRET=dummysecret
CLIENT_URL=http://localhost:5173
```

### Frontend `.env`

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

## Frontend Features

- Home page with hero section and recent complaints
- Register and login with JWT persistence in localStorage
- Complaint feed with cards and upvote integration
- Complaint detail page with comments and status display
- Complaint creation form with image upload and Leaflet map picker
- Admin dashboard for status updates and complaint deletion
- Tailwind-based responsive layout integrated with the backend CORS default at `http://localhost:5173`

## API Integration Notes

- Auth routes use `/api/auth/register` and `/api/auth/login`
- Complaint creation sends `multipart/form-data` with `title`, `description`, `category`, `lat`, `lng`, and optional `image`
- Comments use `/api/comments`
- Admin actions use `/api/admin/complaint/:id/status` and `/api/admin/complaint/:id`
- The frontend automatically attaches the stored JWT token in the `Authorization` header

## What You Still Need To Fill In

- `backend/.env`
  Add your real MongoDB URI, JWT secret, Cloudinary credentials, and confirm `CLIENT_URL=http://localhost:5173`
- `frontend/.env`
  Set `VITE_API_BASE_URL` if your backend is not running on `http://localhost:5000/api`
- Your MongoDB user document
  Change a registered user's `role` from `user` to `admin` if you want admin access

## Deployment

### Backend on Render
- Root directory: `backend`
- Build command: `npm install`
- Start command: `npm start`
- Set `CLIENT_URL` to your deployed frontend URL

### Frontend on Vercel
- Root directory: `frontend`
- Framework preset: `Vite`
- Add `VITE_API_BASE_URL=https://your-backend.onrender.com/api`

### MongoDB Atlas
- Create a cluster and database user
- Add network access rules
- Put the Atlas connection string in `backend/.env`
