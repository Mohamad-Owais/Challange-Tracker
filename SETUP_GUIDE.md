# Challenge Tracker - Complete Setup Guide

## 🚀 Quick Start (Local Development)

### Step 1: Install Dependencies

**Backend:**
```bash
cd backend
npm install
```

**Frontend:**
```bash
cd frontend
npm install
```

### Step 2: Set Up MongoDB

**Option A: Local MongoDB**
1. Install MongoDB on your system
2. Start MongoDB: `mongod`
3. Database will be created automatically

**Option B: MongoDB Atlas (Recommended)**
1. Go to https://www.mongodb.com/cloud/atlas
2. Create a free account
3. Create a new cluster (free tier)
4. Click "Connect" → "Connect your application"
5. Copy the connection string

### Step 3: Set Up Cloudinary

1. Go to https://cloudinary.com
2. Sign up for free account
3. Go to Dashboard
4. Copy: Cloud Name, API Key, API Secret

### Step 4: Configure Environment Variables

**Backend** - Create `backend/.env`:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/challenge-tracker
# OR for MongoDB Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/challenge-tracker

NODE_ENV=development

CLOUDINARY_CLOUD_NAME=your_cloud_name_here
CLOUDINARY_API_KEY=your_api_key_here
CLOUDINARY_API_SECRET=your_api_secret_here
```

**Frontend** - Create `frontend/.env`:
```env
VITE_API_URL=http://localhost:5000/api
```

### Step 5: Run the Application

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```
Backend will run on http://localhost:5000

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```
Frontend will run on http://localhost:5173

### Step 6: Test the Application

1. Open http://localhost:5173 in your browser
2. Create your first challenge
3. Start tracking!

---

## 🌐 Deployment Guide

### Deploy Backend to Render

1. **Create Render Account**
   - Go to https://render.com
   - Sign up with GitHub

2. **Create New Web Service**
   - Click "New +" → "Web Service"
   - Connect your GitHub repo
   - Configure:
     - Name: `challenge-tracker-api`
     - Environment: `Node`
     - Build Command: `cd backend && npm install`
     - Start Command: `cd backend && npm start`
     - Instance Type: Free

3. **Add Environment Variables**
   In Render dashboard, add:
   ```
   PORT=5000
   MONGODB_URI=your_mongodb_atlas_uri
   NODE_ENV=production
   CLOUDINARY_CLOUD_NAME=your_cloud_name
   CLOUDINARY_API_KEY=your_api_key
   CLOUDINARY_API_SECRET=your_api_secret
   ```

4. **Deploy**
   - Click "Create Web Service"
   - Wait for deployment to complete
   - Copy the deployment URL (e.g., https://challenge-tracker-api.onrender.com)

### Deploy Frontend to Vercel

1. **Create Vercel Account**
   - Go to https://vercel.com
   - Sign up with GitHub

2. **Import Project**
   - Click "Add New" → "Project"
   - Import your GitHub repo
   - Configure:
     - Framework Preset: Vite
     - Root Directory: `frontend`
     - Build Command: `npm run build`
     - Output Directory: `dist`

3. **Add Environment Variable**
   ```
   VITE_API_URL=https://your-render-backend-url.onrender.com/api
   ```

4. **Deploy**
   - Click "Deploy"
   - Wait for deployment
   - Your app will be live at https://your-app.vercel.app

---

## 📋 Feature Checklist

### ✅ Completed Features (V1.0)

**Backend:**
- [x] Challenge CRUD operations
- [x] Daily check-in with image upload
- [x] Cloudinary integration
- [x] Automatic redistribution logic (round to 0.5)
- [x] Streak tracking
- [x] Missed days detection
- [x] Completion rate calculation
- [x] Challenge completion with motivational messages
- [x] Dashboard statistics

**Frontend:**
- [x] Dashboard with active/completed challenges
- [x] Create challenge form
- [x] Challenge detail page
- [x] Daily check-in form with image upload
- [x] Progress calendar visualization
- [x] Real-time stats display
- [x] Completion modal
- [x] Responsive design (mobile-friendly)
- [x] Loading states and error handling

**Business Logic:**
- [x] Redistribution rounds to 0.5 (1, 1.5, 2, 2.5, etc.)
- [x] Streak tracking (current + longest)
- [x] Motivational messages based on performance
- [x] Category system (Personal/Skills/College/Spiritual)
- [x] Duration limits (7-90 days)
- [x] Optional YouTube playlist links

### 🔮 Future Features (V2.0 - Not Built Yet)

- [ ] Badge design and image generation
- [ ] Share to LinkedIn/X functionality
- [ ] AI proof validation
- [ ] Push notifications
- [ ] Multiple users / authentication
- [ ] Public profiles
- [ ] Points system
- [ ] Leaderboards
- [ ] Weekly/monthly reports
- [ ] Export data as PDF

---

## 🛠️ Tech Stack Details

**Backend:**
- Node.js 18+
- Express.js - Web framework
- MongoDB - Database
- Mongoose - ODM
- Cloudinary - Image hosting
- Multer - File upload handling
- CORS - Cross-origin requests
- dotenv - Environment variables

**Frontend:**
- React 18 - UI library
- Vite - Build tool
- React Router v6 - Routing
- Tailwind CSS - Styling
- Axios - HTTP client
- date-fns - Date utilities

---

## 🐛 Troubleshooting

### Backend won't start
```
Error: Cannot find module 'xyz'
```
**Solution:** Run `npm install` in backend directory

### MongoDB connection failed
```
MongooseServerSelectionError
```
**Solution:** Check MONGODB_URI in `.env` file

### Images not uploading
```
Cloudinary upload failed
```
**Solution:** Verify Cloudinary credentials in `.env`

### Frontend can't connect to backend
```
Network Error
```
**Solution:** 
1. Check backend is running on port 5000
2. Verify VITE_API_URL in frontend `.env`
3. Check CORS is enabled in backend

### Build fails on Vercel
```
Command failed
```
**Solution:** Make sure Root Directory is set to `frontend`

---

## 📱 Usage Guide

### Creating a Challenge

1. Click "+ New Challenge"
2. Enter details:
   - Title: "Learn React in 20 Days"
   - Category: Skills
   - Daily Target: 1 (lecture)
   - Duration: 20 days
   - Start Date: Today or future date
3. Click "Create Challenge"

### Daily Check-In

1. Go to challenge detail page
2. Upload proof screenshot
3. Add optional note
4. Click "Submit Check-In"
5. See your streak update!

### Understanding Redistribution

If you miss a day, the system automatically recalculates:
- Original: 1 lecture/day for 20 days
- Miss Day 5 → 16 lectures in 15 days = 1.07/day
- Rounds to: **1 lecture/day** (nearest 0.5)

If behind significantly:
- Original: 2 lectures/day for 10 days
- Miss Days 2, 4 → 16 lectures in 6 days = 2.67/day
- Rounds to: **2.5 lectures/day**

---

## 🤝 Contributing

This is a personal project. Feel free to fork and customize for your own use!

---

## 📞 Support

If you encounter issues:
1. Check this guide
2. Review error messages carefully
3. Verify all environment variables
4. Check MongoDB and Cloudinary are accessible

---

## 📝 License

Personal use - Free to use and modify

---

**Built with focus on accountability, consistency, and real learning.**
