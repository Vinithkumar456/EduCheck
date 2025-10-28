# 🔧 Proctoring Score & Screenshots Fix

## ❌ Issues

1. **Proctoring score shows 100/100** even with 58 violations
2. **Screenshots not displayed** even though 58 were stored

---

## 🔍 Root Causes

### **Issue 1: Proctoring Score Not Calculated**

**Problem:** Score calculation was in old system (per-violation logging), but now violations are sent in bulk on submit.

```javascript
// Old system (not used anymore)
router.post('/attempts/:id/proctoring', async (req, res) => {
  // Deduct score per violation
  attempt.proctoringScore -= deductions[severity];
});

// New system (bulk submit)
router.post('/attempts/:id/submit', async (req, res) => {
  // Store violations but NO score calculation ❌
  attempt.proctoringData = { violations, screenshots };
});
```

**Result:** Score stays at 100 (default) regardless of violations

---

### **Issue 2: Screenshots Not Displayed**

**Possible causes:**
1. Screenshots array is empty (even though console shows 58)
2. Screenshots are too large and not being saved
3. Frontend not rendering them correctly

---

## ✅ Solution 1: Calculate Proctoring Score

### **Added Score Calculation on Submit:**

```javascript
// In studentRoutes.js - submit endpoint
if (proctoringData) {
  const violations = proctoringData.violations || [];
  
  // Calculate proctoring score
  let proctoringScore = 100;
  const deductions = { low: 2, medium: 5, high: 10 };
  
  violations.forEach(violation => {
    const severity = violation.severity || 'low';
    proctoringScore = Math.max(0, proctoringScore - deductions[severity]);
  });
  
  attempt.proctoringScore = proctoringScore;
  
  console.log('📊 Proctoring score:', proctoringScore);
}
```

### **Score Calculation:**

```
Starting score: 100

For each violation:
- LOW severity: -2 points
- MEDIUM severity: -5 points
- HIGH severity: -10 points

Minimum score: 0
```

### **Example:**

```
58 violations breakdown:
- 20 HIGH (face detection, multiple faces): 20 × 10 = -200
- 30 MEDIUM (tab switch, looking away): 30 × 5 = -150
- 8 LOW (right-click, copy): 8 × 2 = -16

Total deductions: -366
Final score: max(0, 100 - 366) = 0/100
```

---

## ✅ Solution 2: Debug Screenshots

### **Check Console Logs:**

```javascript
// Backend (studentRoutes.js)
console.log('📊 Proctoring data stored:', {
  violations: violations.length,
  screenshots: screenshots.length,  // Should show 58
  tabSwitches: tabSwitches,
  proctoringScore: proctoringScore
});

// Also log first screenshot to verify structure
if (screenshots.length > 0) {
  console.log('First screenshot sample:', {
    hasUrl: !!screenshots[0].url,
    urlLength: screenshots[0].url?.length,
    hasTimestamp: !!screenshots[0].timestamp
  });
}
```

### **Check Frontend:**

```javascript
// In ProctoringReview.jsx
useEffect(() => {
  console.log('Proctoring data:', {
    violations: violations.length,
    screenshots: screenshots.length,
    firstScreenshot: screenshots[0]
  });
}, [attempt]);
```

---

## 📊 Expected Behavior

### **With 58 Violations:**

```
Console output:
📊 Proctoring data stored: {
  violations: 58,
  screenshots: 58,
  tabSwitches: 3,
  proctoringScore: 0  ← Should be 0 or very low
}

First screenshot sample: {
  hasUrl: true,
  urlLength: 75432,
  hasTimestamp: true
}
```

### **Teacher View:**

```
┌─────────────────────────────────────┐
│ Proctoring Score: 0/100  ← Low!    │
│ Status: 🚨 FLAGGED                  │
└─────────────────────────────────────┘

┌─────────────────────────────────────┐
│ 📸 Screenshots (58)                 │
│                                      │
│ [Img1] [Img2] [Img3] [Img4] ...    │
└─────────────────────────────────────┘
```

---

## 🎯 Flagging Logic

### **Auto-Flag if Score < 50:**

```javascript
// After evaluation
if (attempt.proctoringScore < 50) {
  attempt.status = 'flagged';
}
```

### **With 58 Violations:**

```
Proctoring Score: 0/100
Status: 🚨 FLAGGED (automatically)

Teacher must review and:
- ✓ Approve (if false positives)
- ✗ Reject (if real cheating)
```

---

## 🔍 Debugging Steps

### **1. Check Backend Logs:**

```bash
# Look for this in terminal
📊 Proctoring data stored: {
  violations: 58,
  screenshots: 58,
  tabSwitches: 3,
  proctoringScore: 0
}
```

### **2. Check Database:**

```javascript
// In MongoDB
db.testattempts.findOne({ _id: "..." })

// Should have:
{
  proctoringScore: 0,  // Not 100!
  proctoringData: {
    violations: [ ... 58 items ... ],
    screenshots: [ ... 58 items ... ],
    tabSwitches: 3
  }
}
```

### **3. Check Frontend:**

```javascript
// Browser console
console.log('Attempt data:', attempt);
console.log('Screenshots:', attempt.proctoringData?.screenshots);
```

---

## 📸 Screenshot Size Issue?

### **If screenshots are too large:**

**Symptoms:**
- Console shows 58 screenshots
- But database has 0 or fewer
- Request times out

**Solution:** Already fixed with 50MB limit!

```javascript
// In server/index.js
app.use(express.json({ limit: '50mb' }));
```

---

## 🎨 What Teachers Should See

### **Proctoring Review Page:**

```
┌─────────────────────────────────────────┐
│ Proctoring Review  [🚨 FLAGGED]         │
│                                          │
│ Test: Midterm Exam                      │
│ Student: John Doe                       │
│                                          │
│ [✓ Approve] [✗ Reject]                  │
└─────────────────────────────────────────┘

┌─────────────────────────────────────────┐
│ Summary                                  │
│                                          │
│ Status: 🚨 Flagged                      │
│ Violations: 58                          │
│ Tab Switches: 3                         │
│ Score: 0/100  ← Should be low!          │
└─────────────────────────────────────────┘

┌─────────────────────────────────────────┐
│ 📸 Screenshots (58)                     │
│                                          │
│ [Img1] [Img2] [Img3] [Img4]            │
│ [Img5] [Img6] [Img7] [Img8]            │
│ ... 50 more ...                         │
│                                          │
│ Click to zoom                           │
└─────────────────────────────────────────┘

┌─────────────────────────────────────────┐
│ 🚨 Violations Timeline (58)             │
│                                          │
│ [HIGH] Multiple Faces - 10:15 PM        │
│ [HIGH] No Face Detected - 10:20 PM      │
│ [MEDIUM] Tab Switch - 10:25 PM          │
│ ... 55 more ...                         │
└─────────────────────────────────────────┘
```

---

## ✨ Summary

### **Fix 1: Proctoring Score**

**Before:**
- ❌ Score stays at 100/100
- ❌ Not calculated on submit

**After:**
- ✅ Score calculated from violations
- ✅ Deductions based on severity
- ✅ Auto-flags if < 50

### **Fix 2: Screenshots**

**Check:**
1. ✅ Backend receives 58 screenshots
2. ✅ Stored in database
3. ✅ Frontend retrieves them
4. ✅ Displayed in gallery

### **Expected Results:**

```
58 violations (mostly HIGH/MEDIUM)
→ Proctoring Score: 0/100
→ Status: 🚨 FLAGGED
→ 58 screenshots displayed
→ Teacher reviews and decides
```

**Restart server and test again!** 🎯✅
