# Quick Fix Guide - Common Issues

## ✅ Fixed Issues

### 1. Test Already Attempted Error
**Problem:** When starting a test, it immediately exits with "Test already started" error.

**Solution:** Modified `server/routes/studentRoutes.js` to:
- Allow resuming in-progress tests
- Show proper error message if test is completed
- Redirect to results page if already completed

**What happens now:**
- If test is **in-progress**: Student can resume
- If test is **completed**: Shows message and redirects to results
- If test is **new**: Starts normally

### 2. MongoDB Schema Error
**Problem:** `TypeError: Invalid value for schema path 'answer.type'`

**Solution:** Fixed in `server/models/TestAttempt.js`:
```javascript
// Before (wrong):
answer: {
  type: mongoose.Schema.Mixed,
}

// After (correct):
answer: mongoose.Schema.Types.Mixed,
```

## 🎯 How to Test the Application

### Step 1: Start the Application
```bash
npm run dev
```

### Step 2: Login as Admin
- URL: `http://localhost:3000/login`
- Email: `admin@exam.com`
- Password: `admin123`

### Step 3: Create a Teacher Account
**Option A: Register**
1. Logout
2. Go to Register
3. Select "Teacher"
4. Fill details and register
5. Login immediately

**Option B: Admin Creates**
1. Stay logged in as admin
2. Go to "Teachers" section
3. Click "Add Teacher"
4. Fill details

### Step 4: Create a Test (as Teacher)
1. Login as teacher
2. Go to "Create Test"
3. Fill test details:
   - Title: "Sample Test"
   - Duration: 30 minutes
   - Start date: Now
   - End date: Tomorrow
4. Add questions:
   - **MCQ**: Add 2-3 questions
   - **Coding**: Add 1 question (optional)
   - **Essay**: Add 1 question (optional)
5. Click "Create Test"

### Step 5: Register a Student
1. Logout
2. Go to Register
3. Select "Student"
4. Fill details and register
5. **Wait for admin approval**

### Step 6: Approve Student (as Admin)
1. Login as admin
2. Go to "Students" → "Pending Approvals"
3. Click "Approve" on the student

### Step 7: Take Test (as Student)
1. Login as student
2. Go to "Available Tests"
3. Click "Start Test"
4. Answer questions
5. Click "Submit Test"

### Step 8: View Results
**As Student:**
- Go to "My Results"
- Click on test to see detailed results
- Click "Generate Feedback" for AI insights

**As Teacher:**
- Go to "My Tests"
- Click "View Results"
- See all student attempts and analytics

## 🐛 Common Issues & Solutions

### Issue: Test Immediately Exits
**Cause:** Student already attempted the test

**Solution:**
- ✅ **Fixed!** Now shows proper message
- If completed: Redirects to results
- If in-progress: Allows resume

### Issue: Can't Start Test
**Possible Causes:**
1. **Test not available yet** - Check start/end dates
2. **Already completed** - Check "My Results"
3. **Not approved** - Admin must approve student

### Issue: MongoDB Connection Error
**Solution:**
1. Check `.env` file has correct `MONGODB_URI`
2. Verify IP is whitelisted in MongoDB Atlas
3. Check internet connection

### Issue: Port Already in Use
**Solution:**
1. Change `PORT=5001` in `.env`
2. Or kill process using port 5000:
   ```bash
   # Windows
   netstat -ano | findstr :5000
   taskkill /PID <PID> /F
   ```

### Issue: Webcam Not Working
**Solution:**
1. Allow camera permissions in browser
2. Close other apps using camera
3. Use HTTPS in production (required for camera)

## 📋 Test Workflow Summary

```
1. Admin creates/approves accounts
   ↓
2. Teacher creates test
   ↓
3. Student registers
   ↓
4. Admin approves student
   ↓
5. Student takes test
   ↓
6. System evaluates (IRT, AI, etc.)
   ↓
7. Student views results
   ↓
8. Teacher views analytics
```

## 🔧 Quick Commands

```bash
# Install dependencies
npm install

# Run both frontend and backend
npm run dev

# Run only backend
npm run server

# Run only frontend
npm run client

# Build for production
npm run build
```

## 📊 Default Accounts

**Admin:**
- Email: `admin@exam.com`
- Password: `admin123`
- ⚠️ Change after first login!

**Teachers & Students:**
- Must register via `/register` page
- Teachers: Auto-approved
- Students: Need admin approval

## ✅ Everything Working Now!

The application should now work smoothly:
- ✅ Tests can be started without errors
- ✅ Proper error messages shown
- ✅ Already completed tests redirect to results
- ✅ In-progress tests can be resumed
- ✅ All evaluation methods working
- ✅ Proctoring system active

## 🚀 Next Steps

1. **Test the full workflow** (admin → teacher → student)
2. **Try different question types** (MCQ, Coding, Essay)
3. **Check proctoring features** (webcam, attention monitoring)
4. **View analytics** (teacher dashboard)
5. **Generate AI feedback** (student results)

Enjoy your exam platform! 🎉
