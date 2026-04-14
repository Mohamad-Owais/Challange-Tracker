# Challenge Tracker Deployment Guide

This guide deploys your app with:
- Frontend on Vercel
- Backend on Render
- Database on MongoDB Atlas
- Images on Cloudinary

## 1) Prerequisites

- GitHub repo with this project pushed
- MongoDB Atlas cluster + connection string
- Cloudinary account credentials
- Vercel and Render accounts

## 2) Backend deploy (Render)

Render is already configured by `render.yaml` at project root.

### Create service
1. Open Render Dashboard.
2. Click **New +** -> **Blueprint**.
3. Connect your repo and deploy.
4. Render will create a web service using:
   - `rootDir: backend`
   - `buildCommand: npm install`
   - `startCommand: npm start`

### Set required environment variables in Render service
- `MONGODB_URI` = your Atlas URI
- `CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`
- `CORS_ORIGIN` = your Vercel URL (for example: `https://your-app.vercel.app`)

Optional:
- `CORS_ORIGIN` can support multiple origins, comma-separated:
  - `https://your-app.vercel.app,https://your-app-git-dev.vercel.app`

### Verify backend
Open:
- `https://your-render-domain.onrender.com/api/health`

You should get a JSON success response.

## 3) Frontend deploy (Vercel)

`frontend/vercel.json` is already added.

### Create project
1. Open Vercel.
2. Click **Add New...** -> **Project**.
3. Import this repo.
4. Set **Root Directory** to `frontend`.

### Add environment variable in Vercel
- `VITE_API_URL` = `https://your-render-domain.onrender.com/api`

### Deploy
Click deploy and wait for build to finish.

## 4) Connect frontend + backend

After Vercel deploys:
1. Copy your Vercel production domain.
2. Update Render `CORS_ORIGIN` with that domain.
3. Redeploy Render service (or save env to trigger deploy).

## 5) Share with friends

Share the Vercel URL.

## 6) Workflow for future features (recommended)

- Keep `main` branch for production.
- Build features in feature branches.
- Open PRs to test via Vercel Preview URLs.
- Merge to `main` when stable.

This gives you a safe flow to keep adding features without breaking live users.

## 7) Quick troubleshooting

### "Failed to fetch" / network error
- Confirm backend health URL works.
- Confirm `VITE_API_URL` points to the correct Render URL.
- Confirm `CORS_ORIGIN` includes your Vercel domain.

### Image upload fails on check-in
- Verify Cloudinary env vars on Render.
- Check backend logs for Cloudinary auth errors.

### Backend on different port locally
- Your backend can auto-shift ports if busy.
- For local dev, match frontend `.env` `VITE_API_URL` to actual backend port.
