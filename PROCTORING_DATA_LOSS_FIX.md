# 🔧 Proctoring Data Loss - Critical Fix

## ❌ Critical Issue

**Symptoms:**
- Proctoring data shows during test (violations, screenshots)
- Backend logs show data received: `📊 Proctoring data stored: { violations: 30, screenshots: 30 }`
- But in review page: 0 violations, 0 screenshots
- Data is LOST during save!

---

## 🔍 Root Cause

### **The Problem:**

When Mongoose encounters a version conflict, it refetches the document and retries the save. However, the proctoring data was NOT being reapplied after refetch, causing data loss!

```javascript
// What was happening:
1. Proctoring data set: attempt.proctoringData = { violations: [...], screenshots: [...] }
2. Try to save: attempt.save()
3. Version conflict occurs!
4. Refetch document: attempt = await TestAttempt.findById(...)
5. Reapply answers: ✅
6. Reapply proctoring data: ❌ MISSING!
7. Save again: ✅ But without proctoring data!
```

**Result:** Proctoring data lost!

---

## ✅ Solution

### **Fix 1: Mark proctoringData as Modified**

```javascript
// BEFORE (Missing):
attempt.markModified('answers');

// AFTER (Fixed):
attempt.markModified('answers');
attempt.markModified('proctoringData');  // ← CRITICAL!
```

**Why:** Mongoose doesn't automatically detect changes to nested objects. Must explicitly mark as modified.

---

### **Fix 2: Save Proctoring Data Before Retry**

```javascript
// Save proctoring data for retry logic
const savedProctoringData = attempt.proctoringData;
const savedProctoringScore = attempt.proctoringScore;
```

**Why:** When document is refetched, we need to restore this data.

---

### **Fix 3: Restore Proctoring Data After Refetch**

```javascript
// After refetch:
attempt = await TestAttempt.findById(req.params.attemptId).populate('test');

// Reapply proctoring data (CRITICAL!)
attempt.proctoringData = savedProctoringData;
attempt.proctoringScore = savedProctoringScore;
attempt.markModified('proctoringData');
```

**Why:** Ensures proctoring data is not lost during retry.

---

## 📊 Complete Flow

### **Before Fix (Data Lost):**

```
1. Student submits test with proctoring data
   └─ violations: 30, screenshots: 30

2. Backend receives data
   └─ 📊 Proctoring data stored: { violations: 30, screenshots: 30 }

3. Set proctoring data
   └─ attempt.proctoringData = { violations: [...], screenshots: [...] }

4. Try to save
   └─ attempt.save()

5. Version conflict!
   └─ VersionError thrown

6. Refetch document
   └─ attempt = await TestAttempt.findById(...)
   └─ ❌ Proctoring data LOST (not in refetched document)

7. Reapply answers
   └─ ✅ Answers restored

8. Save again
   └─ ✅ Saved successfully
   └─ ❌ But without proctoring data!

9. Teacher views review
   └─ violations: 0, screenshots: 0  ← DATA LOST!
```

---

### **After Fix (Data Preserved):**

```
1. Student submits test with proctoring data
   └─ violations: 30, screenshots: 30

2. Backend receives data
   └─ 📊 Proctoring data stored: { violations: 30, screenshots: 30 }

3. Set proctoring data
   └─ attempt.proctoringData = { violations: [...], screenshots: [...] }

4. Mark as modified
   └─ attempt.markModified('proctoringData')  ← NEW!

5. Save proctoring data
   └─ savedProctoringData = attempt.proctoringData  ← NEW!

6. Try to save
   └─ attempt.save()

7. Version conflict!
   └─ VersionError thrown

8. Refetch document
   └─ attempt = await TestAttempt.findById(...)

9. Restore proctoring data  ← NEW!
   └─ attempt.proctoringData = savedProctoringData
   └─ attempt.markModified('proctoringData')

10. Reapply answers
    └─ ✅ Answers restored

11. Save again
    └─ ✅ Saved successfully
    └─ ✅ WITH proctoring data!

12. Teacher views review
    └─ violations: 30, screenshots: 30  ← DATA PRESERVED!
```

---

## 🎯 Why This Happened

### **Mongoose Behavior:**

1. **Nested objects not tracked automatically**
   ```javascript
   attempt.proctoringData = { ... };  // Mongoose doesn't detect this change
   attempt.markModified('proctoringData');  // Must explicitly mark
   ```

2. **Refetch loses in-memory changes**
   ```javascript
   attempt.proctoringData = { ... };  // Set in memory
   attempt = await TestAttempt.findById(...);  // Refetch from DB
   // proctoringData is now lost!
   ```

3. **Retry logic didn't restore data**
   ```javascript
   // Old code only restored answers, not proctoring data
   evaluatedAnswers.forEach(evalAnswer => { ... });  // ✅ Restored
   // proctoringData not restored  // ❌ Lost
   ```

---

## 🔍 How to Verify Fix

### **Test Steps:**

1. **Take a test** (trigger some violations)
2. **Check server console** during submission:
   ```
   📊 Proctoring data stored: { 
     violations: 30, 
     screenshots: 30, 
     tabSwitches: 5,
     proctoringScore: 0
   }
   ✅ Test attempt saved successfully with proctoring data
   ```

3. **Go to proctoring review page**
4. **Check browser console**:
   ```javascript
   Proctoring Review Data: {
     hasData: true,
     violations: 30,  // ← Should match!
     screenshots: 30, // ← Should match!
     tabSwitches: 5,
     proctoringScore: 0
   }
   ```

5. **Verify UI shows data**:
   - Violations: 30
   - Screenshots: 30 (with images)
   - Tab Switches: 5
   - Score: 0/100

---

## 📊 Console Logs to Check

### **Backend (Server Console):**

```bash
# During submission:
📊 Proctoring data stored: { 
  violations: 30, 
  screenshots: 30, 
  tabSwitches: 5,
  proctoringScore: 0
}

# If version conflict:
Version conflict detected, retrying... (2 attempts left)

# After save:
✅ Test attempt saved successfully with proctoring data
```

### **Frontend (Browser Console):**

```javascript
// On proctoring review page:
Proctoring Review Data: {
  hasData: true,
  violations: 30,
  screenshots: 30,
  tabSwitches: 5,
  proctoringScore: 0,
  status: "flagged"
}

// Screenshot debug:
First screenshot: {
  hasUrl: true,
  urlLength: 75432,
  urlPrefix: "data:image/jpeg;base64,/9j/...",
  hasTimestamp: true
}
```

---

## 🚨 If Still Not Working

### **Check 1: Is data being sent?**

```javascript
// In TakeTest.jsx handleSubmit
console.log('Submitting proctoring data:', {
  violations: proctoringData.violations.length,
  screenshots: proctoringData.screenshots.length
});
```

### **Check 2: Is data being received?**

```bash
# Server console should show:
📊 Proctoring data stored: { violations: X, screenshots: Y }
```

### **Check 3: Is data being saved?**

```javascript
// Check MongoDB
db.testattempts.findOne({ _id: "..." })

// Should have:
{
  proctoringData: {
    violations: [...],  // Should have items
    screenshots: [...], // Should have items
    tabSwitches: 5
  },
  proctoringScore: 0
}
```

### **Check 4: Is data being retrieved?**

```javascript
// In ProctoringReview.jsx
console.log('Attempt data:', attempt);
console.log('Proctoring data:', attempt.proctoringData);
```

---

## ✨ Summary

### **The Bug:**

❌ Proctoring data lost during version conflict retry
❌ `markModified('proctoringData')` was missing
❌ Data not restored after refetch

### **The Fix:**

✅ Added `markModified('proctoringData')`
✅ Save proctoring data before retry
✅ Restore proctoring data after refetch
✅ Data now preserved through retries

### **Result:**

```
Before: violations: 0, screenshots: 0  ❌
After:  violations: 30, screenshots: 30 ✅
```

**Restart server and test again!** 🎯✅
