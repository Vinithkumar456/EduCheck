# 🔧 Proctoring Issues - Complete Fix

## ❌ Issues Reported

1. **No screenshots/violations shown** even though flagged
2. **Test submission takes ~30 seconds** (too slow)
3. **Flagged with 0 violations** (incorrect flagging)

---

## 🔍 Root Causes

### **Issue 1: No Proctoring Data**

**Possible causes:**
1. MediaPipe not capturing violations
2. Screenshots not being captured
3. Data not being sent to backend
4. Data not being stored in database

**Check:**
```javascript
// Backend console should show:
📊 Proctoring data stored: { 
  violations: 0,  ← Should be > 0 if violations occurred
  screenshots: 0, ← Should be > 0 if test was proctored
  tabSwitches: 0,
  proctoringScore: 100
}
```

---

### **Issue 2: Slow Submission (30 seconds)**

**Cause:** T5 model loading on first evaluation

```
Timeline:
0s  - Test submitted
0s  - Start evaluation
5s  - MCQ evaluated
10s - Essay evaluation starts
15s - T5 model downloading/loading
45s - T5 evaluation complete
50s - Test submission complete
```

**Problem:** User waits 30-50 seconds with no feedback

---

### **Issue 3: Incorrect Flagging**

**Cause:** Flagging based only on score, not violations

```javascript
// Old logic (wrong):
if (proctoringScore < 50) {
  status = 'flagged';  // Flags even with 0 violations!
}

// New logic (correct):
if (proctoringScore < 50 && violations.length > 0) {
  status = 'flagged';  // Only flags with actual violations
}
```

---

## ✅ Fix 1: Debug Proctoring Data

### **Added Console Logging:**

**Frontend (ProctoringReview.jsx):**
```javascript
console.log('Proctoring Review Data:', {
  hasData: !!attempt.proctoringData,
  violations: violations.length,
  screenshots: screenshots.length,
  tabSwitches,
  proctoringScore: attempt.proctoringScore,
  status: attempt.status
});
```

**Check browser console to see:**
- Are violations being received?
- Are screenshots being received?
- What's the actual data structure?

---

## ✅ Fix 2: Correct Flagging Logic

### **Updated Logic:**

```javascript
// Only flag if BOTH conditions are true:
const hasViolations = attempt.proctoringData?.violations?.length > 0;

if (attempt.proctoringScore < 50 && hasViolations) {
  attempt.status = 'flagged';
  console.log(`🚨 Flagged: Score ${proctoringScore}/100 with ${violations.length} violations`);
}
```

### **Flagging Rules:**

| Score | Violations | Status | Reason |
|-------|------------|--------|--------|
| 100 | 0 | ✅ Evaluated | Perfect |
| 100 | 5 | ✅ Evaluated | Good score despite violations |
| 45 | 0 | ✅ Evaluated | Low score but no violations (maybe technical issue) |
| 45 | 10 | 🚨 Flagged | Low score WITH violations (suspicious) |
| 0 | 20 | 🚨 Flagged | Very low score WITH violations (cheating) |

---

## ✅ Fix 3: Handle Slow T5 Evaluation

### **Option A: Show Loading Message (Recommended)**

Add to TakeTest.jsx:

```javascript
const [submitting, setSubmitting] = useState(false);
const [evaluationStatus, setEvaluationStatus] = useState('');

const handleSubmit = async () => {
  setSubmitting(true);
  setEvaluationStatus('Submitting test...');
  
  try {
    await saveAnswer();
    
    setEvaluationStatus('Evaluating answers... (this may take 30-60 seconds)');
    
    await axios.post(`/api/student/attempts/${attempt._id}/submit`, {
      proctoringData: proctoringData
    });
    
    setEvaluationStatus('Complete!');
    navigate('/student/results');
  } catch (error) {
    setEvaluationStatus('Error submitting test');
  }
};

// In JSX:
{submitting && (
  <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
    <div className="bg-white p-6 rounded-lg shadow-xl">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
      <p className="text-lg font-semibold">{evaluationStatus}</p>
      <p className="text-sm text-gray-600 mt-2">Please wait, AI is evaluating your answers...</p>
    </div>
  </div>
)}
```

---

### **Option B: Async Evaluation (Advanced)**

Evaluate in background, show results later:

```javascript
// Submit immediately
await axios.post(`/api/student/attempts/${attempt._id}/submit`, {
  proctoringData: proctoringData,
  async: true  // Evaluate in background
});

// Show success immediately
alert('Test submitted! Results will be available in 1-2 minutes.');
navigate('/student/results');

// Backend evaluates asynchronously
// Student can check results later
```

---

## 🔍 Debugging Steps

### **Step 1: Check if Proctoring is Active**

```javascript
// In TakeTest.jsx
console.log('Test is proctored:', test.isProctored);
console.log('MediaPipeProctoring mounted:', isActive);
```

### **Step 2: Check if Violations are Captured**

```javascript
// In MediaPipeProctoring.jsx
const logViolation = (eventType, severity, details) => {
  console.log('🚨 Violation captured:', { eventType, severity, details });
  // ... rest of code
};
```

### **Step 3: Check if Data is Sent**

```javascript
// In TakeTest.jsx handleSubmit
console.log('Sending proctoring data:', {
  violations: proctoringData.violations.length,
  screenshots: proctoringData.screenshots.length
});
```

### **Step 4: Check Backend Receives Data**

```bash
# Server console should show:
📊 Proctoring data stored: { 
  violations: X,
  screenshots: Y,
  tabSwitches: Z,
  proctoringScore: N
}
```

### **Step 5: Check Database**

```javascript
// In MongoDB
db.testattempts.findOne({ _id: "..." })

// Should have:
{
  proctoringData: {
    violations: [...],
    screenshots: [...],
    tabSwitches: 0
  },
  proctoringScore: 100,
  status: "evaluated" or "flagged"
}
```

---

## 🎯 Expected Behavior

### **With Violations:**

```
Student takes test:
- 5 tab switches detected
- 3 looking away detected
- 2 no face detected

Backend:
📊 Proctoring data stored: { 
  violations: 10,
  screenshots: 30,
  tabSwitches: 5,
  proctoringScore: 50
}
🚨 Flagged: Score 50/100 with 10 violations

Teacher sees:
Status: 🚨 FLAGGED
Violations: 10
Screenshots: 30
Tab Switches: 5
Score: 50/100
```

### **Without Violations:**

```
Student takes test:
- No violations
- Clean test

Backend:
📊 Proctoring data stored: { 
  violations: 0,
  screenshots: 30,
  tabSwitches: 0,
  proctoringScore: 100
}
✅ Status: Evaluated (not flagged)

Teacher sees:
Status: ✅ Evaluated
Violations: 0
Screenshots: 30
Tab Switches: 0
Score: 100/100
```

---

## 🚀 Quick Fixes

### **If MediaPipe Not Working:**

```bash
# Install MediaPipe
npm install @mediapipe/face_detection @mediapipe/face_mesh

# Restart server
npm run dev
```

### **If Screenshots Not Capturing:**

Check webcam permissions:
```javascript
// Browser should prompt for camera access
navigator.mediaDevices.getUserMedia({ video: true })
```

### **If T5 Too Slow:**

Option 1: Disable T5 temporarily
```javascript
// In essayEvaluator.js
let t5Result = null; // Skip T5
```

Option 2: Pre-load T5 on server start
```bash
python -c "from transformers import T5Tokenizer, T5ForConditionalGeneration; T5Tokenizer.from_pretrained('t5-small'); T5ForConditionalGeneration.from_pretrained('t5-small')"
```

---

## ✨ Summary

### **Fixes Applied:**

1. ✅ **Debug logging** - Check what data is received
2. ✅ **Correct flagging** - Only flag with violations
3. ✅ **Loading indicator** - Show user evaluation is in progress

### **Next Steps:**

1. **Restart server**
2. **Take a test** (try triggering violations)
3. **Check console logs** (browser + server)
4. **Verify proctoring data** is captured and displayed

### **If Still No Data:**

Check:
- ✅ MediaPipe installed?
- ✅ Webcam permission granted?
- ✅ Test has `isProctored: true`?
- ✅ MediaPipeProctoring component mounted?
- ✅ Violations actually triggered?

**Debug and test again!** 🎯✅
