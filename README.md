# EduCheck - AI-Powered Exam Platform

A comprehensive AI-powered exam management system with advanced IRT scoring, intelligent evaluation, and real-time proctoring features.

## Features

### Admin
- Approve student registrations
- Manage teacher registrations
- System oversight

### Teacher
- Create tests (MCQ, Coding, Essay questions)
- View student results for each test
- Analytics and insights

### Student
- Take tests
- View results and feedback
- Proctored exam environment

## Evaluation Methods

### MCQ Questions
- **Item Response Theory (IRT)**: Batch-based evaluation invoked after each student completes test
- **Rule-based scoring**: Traditional scoring methods

### Coding Questions
- **AST Analysis**: Abstract Syntax Tree parsing
- **Regex Matching**: Pattern-based evaluation
- **Gemini AI**: AI-powered code evaluation
- **Python Interpreter**: Execute and test code

### Essay Questions
- **T5 Model**: Text generation and evaluation
- **SBERT**: Semantic similarity analysis

## Proctoring Features
- **MediaPipe**: Face detection and tracking
- **Attention Monitoring**: Track student focus during exam
- **Feedback System**: AI-powered feedback using Gemini

## Tech Stack

- **Frontend**: React + Vite, TailwindCSS
- **Backend**: Node.js + Express
- **Database**: MongoDB Atlas
- **Authentication**: JWT
- **AI/ML**: Gemini API, TensorFlow.js, MediaPipe

## Local Development Setup

1. **Clone the repository**:
```bash
git clone <your-repo-url>
cd educheck
```

2. **Install dependencies**:
```bash
npm install
```

3. **Configure environment variables**:
   - Copy `.env.example` to `.env`
   - Add your MongoDB Atlas connection string
   - Add your Gemini API key (get from https://aistudio.google.com/app/apikey)
   - Set a secure JWT secret (any random string)

4. **Run the application**:
```bash
npm run dev
```

The server will run on `http://localhost:5000` and the client on `http://localhost:3000`.

## Environment Variables

- `MONGODB_URI`: MongoDB Atlas connection string
- `JWT_SECRET`: Secret key for JWT token generation
- `GEMINI_API_KEY`: Google Gemini API key
- `PORT`: Server port (default: 5000)
- `NODE_ENV`: Environment (development/production)

## Default Admin Credentials

On first run, a default admin account will be created:
- Email: admin@educheck.com
- Password: admin123

**Please change these credentials after first login!**

## Deployment Guide

### Option 1: Deploy on Render (Recommended - Free Tier Available)

#### Backend Deployment:
1. **Create a Render account** at https://render.com
2. **Create a new Web Service**:
   - Connect your GitHub repository
   - **Build Command**: `npm install`
   - **Start Command**: `node server/index.js`
   - **Environment**: Node
3. **Add Environment Variables**:
   - `MONGODB_URI`: Your MongoDB Atlas connection string
   - `JWT_SECRET`: A secure random string
   - `GEMINI_API_KEY`: Your Gemini API key
   - `NODE_ENV`: `production`
4. Click **Deploy**

#### Frontend Deployment:
1. **Create another Web Service** for frontend:
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `npm run preview`
   - Or use **Static Site** option:
     - **Build Command**: `npm install && npm run build`
     - **Publish Directory**: `dist`
2. **Update API URL**: In `src` files, update API calls to use your backend URL

### Option 2: Deploy on Railway (Free Tier Available)

1. **Create Railway account** at https://railway.app
2. **New Project** → **Deploy from GitHub**
3. **Add Environment Variables** (same as above)
4. Railway will auto-detect and deploy both frontend and backend

### Option 3: Deploy on Vercel (Frontend) + Render (Backend)

#### Backend on Render:
- Follow Render backend steps above

#### Frontend on Vercel:
1. **Create Vercel account** at https://vercel.com
2. **Import Git Repository**
3. **Configure**:
   - **Framework Preset**: Vite
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. **Add Environment Variable**:
   - `VITE_API_URL`: Your Render backend URL
5. **Deploy**

### Important Notes for Production:

1. **MongoDB Atlas Setup**:
   - Create a free cluster at https://www.mongodb.com/cloud/atlas
   - Whitelist your deployment IP (or use 0.0.0.0/0 for all IPs)
   - Create a database user with read/write permissions

2. **Gemini API Key**:
   - Get free API key from https://aistudio.google.com/app/apikey
   - Add to environment variables

3. **CORS Configuration**:
   - Update `server/index.js` CORS settings to allow your frontend domain

4. **Python Requirement** (for code execution):
   - Ensure Python is installed on deployment server
   - For Render: Add `python` to system dependencies

### Quick Deploy Checklist:
- [ ] MongoDB Atlas cluster created and connection string ready
- [ ] Gemini API key obtained
- [ ] `.env` file configured locally (don't commit!)
- [ ] `.gitignore` includes `.env` and `node_modules`
- [ ] Code pushed to GitHub
- [ ] Environment variables added to deployment platform
- [ ] CORS configured for production domain
- [ ] Test deployment with demo credentials
