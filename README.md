# Challenge Tracker V1.0

A personal accountability tool to track daily challenges, maintain streaks, and earn badges.

## Features

- Create custom challenges with daily targets
- Upload proof images for daily check-ins
- Automatic redistribution when you miss days
- Completion tracking with motivational feedback
- Badge system for completed challenges
- Progress calendar and stats dashboard

## Tech Stack

**Frontend:**
- React 18 + Vite
- React Router v6
- Tailwind CSS
- Axios
- date-fns

**Backend:**
- Node.js + Express
- MongoDB + Mongoose
- Cloudinary (image uploads)
- CORS enabled

## Setup Instructions

### Prerequisites
- Node.js 18+ installed
- MongoDB installed locally OR MongoDB Atlas account
- Cloudinary account (free tier)

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
npm install
```

2. Create `.env` file in `backend/` directory:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/challenge-tracker
# OR for MongoDB Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/challenge-tracker

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

3. Start backend:
```bash
npm run dev
```

Backend runs on `http://localhost:5000`

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
npm install
```

2. Create `.env` file in `frontend/` directory:
```env
VITE_API_URL=http://localhost:5000/api
```

3. Start frontend:
```bash
npm run dev
```

Frontend runs on `http://localhost:5173`

## Project Structure

```
challenge-tracker/
├── backend/
│   ├── models/
│   ├── routes/
│   ├── controllers/
│   ├── middleware/
│   ├── utils/
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── utils/
│   │   ├── api/
│   │   └── App.jsx
│   └── public/
└── README.md
```

## Deployment

**Frontend (Vercel):**
```bash
cd frontend
npm run build
# Deploy dist/ folder to Vercel
```

**Backend (Render):**
- Connect GitHub repo
- Set environment variables
- Deploy from `backend/` directory

## License

Personal project - Use freely
