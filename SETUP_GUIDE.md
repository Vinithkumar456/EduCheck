# ExamPro - Advanced Exam Platform Setup Guide

## 🚀 Quick Start

### Prerequisites
- Node.js (v16 or higher)
- MongoDB Atlas account
- Google Gemini API key (optional, for AI features)

### Installation Steps

1. **Install Dependencies**
```bash
npm install
```

2. **Configure Environment Variables**

Edit the `.env` file in the root directory:

```env
# MongoDB Atlas Connection String
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/examdb?retryWrites=true&w=majority

# JWT Secret (use a strong random string)
JWT_SECRET=your_super_secret_jwt_key_here_change_this

# Google Gemini API Key (optional)
GEMINI_API_KEY=your_gemini_api_key_here

# Server Configuration
PORT=5000
NODE_ENV=development
```

3. **Start the Application**
```bash
npm run dev
```

This will start:
- Backend server on `http://localhost:5000`
- Frontend development server on `http://localhost:3000`

## 📋 Default Admin Account

On first run, a default admin account is automatically created:

- **Email:** admin@exam.com
- **Password:** admin123

⚠️ **IMPORTANT:** Change these credentials immediately after first login!

## 🎯 User Roles & Features

### Admin
- **Student Management:** Approve/reject student registrations
- **Teacher Management:** Add/remove teachers
- **System Oversight:** View platform statistics

### Teacher
- **Test Creation:** Create tests with MCQ, Coding, and Essay questions
- **Configure Proctoring:** Enable face detection, attention monitoring
- **View Results:** Analyze student performance with detailed analytics
- **IRT Updates:** Batch update Item Response Theory parameters

### Student
- **Take Tests:** Complete proctored or non-proctored exams
- **View Results:** See detailed feedback and scores
- **AI Feedback:** Get personalized improvement suggestions

## 🔧 Advanced Configuration

### MongoDB Atlas Setup

1. Create a free cluster at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a database user with read/write permissions
3. Whitelist your IP address (or use 0.0.0.0/0 for development)
4. Get your connection string and add it to `.env`

### Gemini API Setup

1. Visit [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Create an API key
3. Add it to your `.env` file as `GEMINI_API_KEY`

**Note:** The application works without Gemini API, but AI-powered features will be limited:
- Coding evaluation will use AST/Regex instead of AI
- Essay evaluation will use keyword matching
- AI feedback generation will be unavailable

## 📁 Project Structure

```
exam-platform/
├── server/                 # Backend (Node.js + Express)
│   ├── config/            # Database configuration
│   ├── models/            # MongoDB models
│   ├── routes/            # API routes
│   ├── services/          # Evaluation services (IRT, AI)
│   ├── middleware/        # Authentication middleware
│   └── index.js           # Server entry point
├── src/                   # Frontend (React + Vite)
│   ├── components/        # Reusable components
│   ├── context/           # React context (Auth)
│   ├── pages/             # Page components
│   │   ├── admin/        # Admin pages
│   │   ├── teacher/      # Teacher pages
│   │   └── student/      # Student pages
│   ├── App.jsx           # Main app component
│   └── main.jsx          # React entry point
├── package.json          # Dependencies
├── vite.config.js        # Vite configuration
└── tailwind.config.js    # Tailwind CSS config
```

## 🧪 Testing the Application

### 1. Create Test Accounts

**Register as Teacher:**
1. Go to Register page
2. Select "Teacher" role
3. Fill in details and register
4. Login immediately (teachers are auto-approved)

**Register as Student:**
1. Go to Register page
2. Select "Student" role
3. Fill in details and register
4. Wait for admin approval or login as admin to approve

### 2. Create a Test (Teacher)

1. Login as teacher
2. Go to "Create Test"
3. Add test details (title, duration, dates)
4. Configure proctoring settings
5. Add questions:
   - **MCQ:** Add options and select correct answer
   - **Coding:** Add test cases and starter code
   - **Essay:** Set word limit and rubric
6. Click "Create Test"

### 3. Take a Test (Student)

1. Login as approved student
2. Go to "Available Tests"
3. Click "Start Test"
4. If proctored, allow webcam access
5. Answer questions
6. Submit test

### 4. View Results

**Student:**
- Go to "My Results"
- Click on any test to see detailed results
- Generate AI feedback

**Teacher:**
- Go to "My Tests"
- Click "View Results" on any test
- See student-wise and question-wise analytics

## 🔍 Features Explained

### Item Response Theory (IRT)

IRT is used for MCQ evaluation to provide more accurate ability estimates:

- **Difficulty Parameter (b):** How hard the question is
- **Discrimination Parameter (a):** How well the question differentiates between high/low ability students
- **Ability Estimate (θ):** Student's estimated ability level

Teachers can update IRT parameters after multiple students take a test using the "Update IRT" button.

### Evaluation Methods

**MCQ Questions:**
- Rule-based: Simple correct/incorrect
- IRT: Weighted scoring based on question difficulty

**Coding Questions:**
- AST Analysis: Checks code structure
- Regex Matching: Pattern-based evaluation
- Gemini AI: Comprehensive code review
- Python Interpreter: Test case execution (simulated)

**Essay Questions:**
- T5/Gemini: AI-powered content evaluation
- SBERT: Semantic similarity analysis
- Keyword Matching: Coverage of important terms

### Proctoring Features

**Face Detection:**
- Monitors if student's face is visible
- Alerts on multiple faces or no face detected

**Attention Monitoring:**
- Tracks if student is looking at screen
- Scores attention level (0-100)

**Tab Switch Detection:**
- Logs when student switches tabs
- Configurable limit before flagging

**Violations:**
- Low severity: -2 points
- Medium severity: -5 points
- High severity: -10 points

## 🐛 Troubleshooting

### MongoDB Connection Issues
```
Error: connect ECONNREFUSED
```
**Solution:** Check your MongoDB URI in `.env` and ensure your IP is whitelisted

### Port Already in Use
```
Error: listen EADDRINUSE: address already in use :::5000
```
**Solution:** Change PORT in `.env` or kill the process using that port

### Webcam Not Working
**Solution:** 
- Ensure browser has camera permissions
- Use HTTPS in production (required for webcam access)
- Check if another application is using the camera

### Gemini API Errors
```
Error: API key not configured
```
**Solution:** Add your Gemini API key to `.env` or the app will use fallback methods

## 🚀 Production Deployment

### Environment Variables
Set these in your production environment:
- `NODE_ENV=production`
- `MONGODB_URI` (production database)
- `JWT_SECRET` (strong random string)
- `GEMINI_API_KEY` (optional)

### Build Frontend
```bash
npm run build
```

### Serve Static Files
Update `server/index.js` to serve the built frontend:
```javascript
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Serve static files
app.use(express.static(path.join(__dirname, '../dist')));

// Handle React routing
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../dist/index.html'));
});
```

### Recommended Hosting
- **Backend:** Heroku, Railway, Render, DigitalOcean
- **Frontend:** Vercel, Netlify, Cloudflare Pages
- **Database:** MongoDB Atlas (free tier available)

## 📚 API Documentation

### Authentication Endpoints

**POST /api/auth/register**
- Register new user
- Body: `{ name, email, password, role, studentId?, teacherId?, department? }`

**POST /api/auth/login**
- Login user
- Body: `{ email, password }`
- Returns: `{ token, user }`

### Admin Endpoints

**GET /api/admin/students/pending**
- Get pending student approvals

**PUT /api/admin/students/:id/approve**
- Approve student

**POST /api/admin/teachers**
- Create teacher account

### Teacher Endpoints

**POST /api/teacher/tests**
- Create new test

**GET /api/teacher/tests/:id/attempts**
- Get all attempts for a test

**POST /api/teacher/tests/:id/update-irt**
- Batch update IRT parameters

### Student Endpoints

**GET /api/student/tests**
- Get available tests

**POST /api/student/tests/:id/start**
- Start test attempt

**POST /api/student/attempts/:id/submit**
- Submit completed test

**GET /api/student/attempts/:id/feedback**
- Generate AI feedback

## 🤝 Support

For issues or questions:
1. Check this guide first
2. Review error messages in browser console
3. Check server logs in terminal
4. Verify environment variables are set correctly

## 📝 License

This project is for educational purposes.
