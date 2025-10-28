# 📸 Screenshot on Every Violation

## ✅ Updated: Screenshots Now Captured on Every Violation!

Instead of just every 2 minutes, screenshots are now captured **immediately when any violation occurs**.

---

## 🎯 How It Works Now

### **Before:**
```javascript
// ❌ Only periodic screenshots
setInterval(() => {
  captureScreenshot();
}, 120000); // Every 2 minutes only
```

**Problem:** Might miss the exact moment of violation

---

### **After:**
```javascript
// ✅ Screenshot on every violation + periodic
const logViolation = (eventType, severity, details) => {
  const violation = { ... };
  
  // 📸 Capture screenshot immediately!
  captureScreenshot();
  
  onViolation(violation);
};

// PLUS periodic screenshots every 2 minutes
setInterval(() => {
  captureScreenshot();
}, 120000);
```

**Benefit:** Captures exact moment of violation + regular intervals

---

## 📸 When Screenshots Are Captured

### **1. On Every Violation (NEW!):**
```
🚨 Multiple faces detected → 📸 Screenshot captured!
🚨 No face detected → 📸 Screenshot captured!
⚠️ Looking away → 📸 Screenshot captured!
⚠️ Tab switched → 📸 Screenshot captured!
⚠️ Copy detected → 📸 Screenshot captured!
⚠️ Alt+Tab pressed → 📸 Screenshot captured!
```

### **2. Periodic (Every 2 minutes):**
```
10:00 PM → 📸 Screenshot (periodic)
10:02 PM → 📸 Screenshot (periodic)
10:04 PM → 📸 Screenshot (periodic)
...
```

---

## 🎯 Example Timeline

### **60-Minute Test:**

```
10:00 PM - Test starts
10:02 PM - 📸 Screenshot (periodic)
10:04 PM - 📸 Screenshot (periodic)
10:06 PM - 📸 Screenshot (periodic)
10:08 PM - 📸 Screenshot (periodic)
10:10 PM - 📸 Screenshot (periodic)
10:12 PM - 📸 Screenshot (periodic)
10:14 PM - 📸 Screenshot (periodic)
10:15 PM - 🚨 Multiple faces detected
10:15 PM - 📸 Screenshot (violation!) ← IMMEDIATE
10:16 PM - 📸 Screenshot (periodic)
10:18 PM - 📸 Screenshot (periodic)
10:20 PM - 🚨 Tab switched
10:20 PM - 📸 Screenshot (violation!) ← IMMEDIATE
10:22 PM - 📸 Screenshot (periodic)
10:24 PM - 📸 Screenshot (periodic)
10:25 PM - ⚠️ Looking away
10:25 PM - 📸 Screenshot (violation!) ← IMMEDIATE
...
11:00 PM - Test ends
```

**Total Screenshots:**
- Periodic: ~30 screenshots (every 2 minutes)
- Violations: ~5-10 screenshots (depends on violations)
- **Total: ~35-40 screenshots** (more evidence!)

---

## 📊 Data Stored

### **Screenshot Object:**
```javascript
{
  url: "data:image/jpeg;base64,/9j/4AAQSkZJRg...",
  timestamp: "2025-10-28T17:15:30.000Z"
}
```

### **Violation Object:**
```javascript
{
  eventType: "multiple-faces",
  severity: "high",
  details: "2 faces detected",
  timestamp: "2025-10-28T17:15:30.000Z",  // ← Same timestamp
  faceCount: 2,
  lookingAway: false
}
```

**Perfect Match:** Screenshot timestamp matches violation timestamp!

---

## 🎯 Teacher View

### **Violations with Matching Screenshots:**

```
┌────────────────────────────────────────┐
│ 🚨 Multiple Faces Detected [HIGH]      │
│    2 faces detected                     │
│    10:15:30 PM                          │
│                                         │
│    📸 Screenshot captured at 10:15:30  │
│    [Shows 2 people in frame]           │
└────────────────────────────────────────┘

┌────────────────────────────────────────┐
│ ⚠️ Tab Switched [MEDIUM]               │
│    Tab switched or window minimized     │
│    10:20:45 PM                          │
│                                         │
│    📸 Screenshot captured at 10:20:45  │
│    [Shows student's screen]            │
└────────────────────────────────────────┘
```

---

## 🎨 Screenshot Gallery

### **Enhanced Gallery:**

```
┌─────────────────────────────────────────┐
│ 📸 Screenshots (40)                     │
│ Captured during test + violations       │
│                                          │
│ [Img1]  [Img2]  [Img3]  [Img4]         │
│ 10:02   10:04   10:06   10:08          │
│ Normal  Normal  Normal  Normal          │
│                                          │
│ [Img5]  [Img6]  [Img7]  [Img8]         │
│ 10:10   10:12   10:14   10:15          │
│ Normal  Normal  Normal  🚨VIOLATION     │
│                          ↑               │
│                    Multiple faces!       │
│                                          │
│ [Img9]  [Img10] [Img11] [Img12]        │
│ 10:16   10:18   10:20   10:20          │
│ Normal  Normal  Normal  🚨VIOLATION     │
│                          ↑               │
│                     Tab switch!          │
└─────────────────────────────────────────┘
```

---

## 💡 Benefits

### **1. Better Evidence:**
```
✅ Exact moment of violation captured
✅ Visual proof of what happened
✅ No guessing or speculation
```

### **2. Easier Review:**
```
✅ Teacher sees violation + screenshot together
✅ Timestamp matches perfectly
✅ Clear cause and effect
```

### **3. More Accurate:**
```
✅ Captures multiple faces in action
✅ Captures tab switch moment
✅ Captures looking away moment
```

### **4. Fair Judgment:**
```
✅ Student can't dispute with visual evidence
✅ Teacher has proof for decisions
✅ Clear documentation
```

---

## 📊 Storage Impact

### **Before (2-minute intervals only):**
- 60-minute test: ~30 screenshots
- Total size: ~1.5-3 MB

### **After (violations + intervals):**
- 60-minute test: ~35-40 screenshots
- Total size: ~1.75-4 MB

**Impact:** Minimal increase (~0.5-1 MB more)

---

## 🎯 Example Scenarios

### **Scenario 1: Multiple Faces**

**Timeline:**
```
10:15:30 PM - MediaPipe detects 2 faces
10:15:30 PM - 🚨 Violation logged: "Multiple faces"
10:15:30 PM - 📸 Screenshot captured immediately
```

**Teacher sees:**
- Violation: "2 faces detected"
- Screenshot: Shows 2 people in frame
- Timestamp: Exact match
- **Evidence:** Clear proof of cheating

---

### **Scenario 2: Tab Switch**

**Timeline:**
```
10:20:45 PM - Student switches tab
10:20:45 PM - ⚠️ Violation logged: "Tab switched"
10:20:45 PM - 📸 Screenshot captured immediately
```

**Teacher sees:**
- Violation: "Tab switched"
- Screenshot: Shows student's screen at that moment
- Timestamp: Exact match
- **Evidence:** Proof of accessing external resources

---

### **Scenario 3: Looking Away**

**Timeline:**
```
10:25:10 PM - MediaPipe detects head turned away
10:25:10 PM - ⚠️ Violation logged: "Looking away"
10:25:10 PM - 📸 Screenshot captured immediately
```

**Teacher sees:**
- Violation: "Looking away from screen"
- Screenshot: Shows student looking to the side
- Timestamp: Exact match
- **Evidence:** Proof of distraction or looking at notes

---

## 🔧 Technical Details

### **Screenshot Capture Function:**
```javascript
const captureScreenshot = () => {
  if (webcamRef.current) {
    const imageSrc = webcamRef.current.getScreenshot();
    if (imageSrc) {
      const screenshot = {
        url: imageSrc,
        timestamp: new Date(),
      };
      
      if (onScreenshot) {
        onScreenshot(screenshot);
      }
      
      console.log('📸 Screenshot captured:', new Date().toLocaleTimeString());
    }
  }
};
```

### **Called From:**
1. **Violation logging** (immediate)
2. **Periodic interval** (every 2 minutes)

---

## 🎉 Summary

### **What Changed:**

**Before:**
- ❌ Screenshots only every 2 minutes
- ❌ Might miss violation moments
- ❌ ~30 screenshots per test

**After:**
- ✅ Screenshots on every violation
- ✅ Screenshots every 2 minutes (still)
- ✅ Captures exact moment of violation
- ✅ ~35-40 screenshots per test
- ✅ Better evidence for teachers

### **Result:**

✅ **Immediate screenshot** when violation occurs
✅ **Periodic screenshots** for continuous monitoring
✅ **Perfect timestamp matching** between violations and screenshots
✅ **Better evidence** for fair decisions
✅ **Minimal storage impact** (~0.5-1 MB more)

**Now you get visual proof of every violation!** 📸✅🎯
