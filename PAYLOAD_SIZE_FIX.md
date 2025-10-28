# 🔧 Payload Size Limit Fix

## ❌ Error

```
PayloadTooLargeError: request entity too large
```

---

## 🔍 Root Cause

**Problem:** Screenshots are stored as base64 strings, which are large!

### **Size Breakdown:**

```
Single Screenshot (640x480):
- Raw JPEG: ~50 KB
- Base64 encoded: ~70 KB (33% larger)

30 Screenshots:
- Total: ~2.1 MB

Default Express limit: 100 KB ❌
```

**Result:** Request rejected because payload > 100 KB

---

## ✅ Solution

Increased Express body parser limit to **50 MB**:

```javascript
// Before (Default: 100kb)
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// After (50MB limit)
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));
```

---

## 📊 Why 50 MB?

### **Calculation:**

```
Worst case scenario:
- 40 screenshots (violations + periodic)
- Each ~70 KB (base64)
- Total: 40 × 70 KB = 2.8 MB

Plus other data:
- Violations: ~10 KB
- Answers: ~500 KB
- Metadata: ~50 KB

Total: ~3.5 MB

Safety margin: 50 MB (14x buffer)
```

---

## 🎯 What This Fixes

### **Now Works:**

✅ **Screenshot submission** - All 30-40 screenshots
✅ **Proctoring data** - Violations + screenshots
✅ **Test submission** - Complete attempt data
✅ **Large essays** - Long text submissions
✅ **Code submissions** - Large code files

---

## 📊 Size Comparison

| Data Type | Size | Status |
|-----------|------|--------|
| **Single screenshot** | ~70 KB | ✅ OK |
| **30 screenshots** | ~2.1 MB | ✅ OK |
| **40 screenshots** | ~2.8 MB | ✅ OK |
| **Complete submission** | ~3.5 MB | ✅ OK |
| **50 MB limit** | 50 MB | ✅ Safe |

---

## 🚀 Performance Impact

### **Memory Usage:**

```
Before: 100 KB buffer per request
After: 50 MB buffer per request

Impact: Minimal (only allocated when needed)
```

### **Speed:**

```
No performance impact
Limit is just a safety check
Doesn't affect processing speed
```

---

## 🔒 Security Considerations

### **Is 50 MB Safe?**

✅ **Yes, because:**

1. **Authentication required** - Only logged-in students
2. **Rate limiting** - One submission per test
3. **Validation** - Data structure checked
4. **Reasonable limit** - Not excessive (some use 100 MB+)

### **Alternative Limits:**

```javascript
// Conservative (10 MB)
app.use(express.json({ limit: '10mb' }));

// Moderate (50 MB) ← Current
app.use(express.json({ limit: '50mb' }));

// Liberal (100 MB)
app.use(express.json({ limit: '100mb' }));
```

**50 MB is a good balance!**

---

## 📸 Screenshot Optimization (Optional)

### **If you want to reduce size further:**

```javascript
// In ProctoringMonitor.jsx
const captureScreenshot = () => {
  const imageSrc = webcamRef.current.getScreenshot({
    width: 640,
    height: 480,
    quality: 0.7  // ← Reduce quality (0.7 = 70%)
  });
};
```

**Trade-off:**
- Lower quality = Smaller size
- But still readable for proctoring

---

## 🧪 Testing

### **Test with curl:**

```bash
# Create a large payload
curl -X POST http://localhost:5000/api/test \
  -H "Content-Type: application/json" \
  -d '{"data": "'$(head -c 3000000 /dev/urandom | base64)'"}'
```

**Before fix:** `PayloadTooLargeError`
**After fix:** ✅ Request accepted

---

## ✨ Summary

### **What Changed:**

**Before:**
- ❌ 100 KB limit (default)
- ❌ Screenshots rejected
- ❌ Test submission failed

**After:**
- ✅ 50 MB limit
- ✅ Screenshots accepted
- ✅ Test submission works

### **Impact:**

✅ **Screenshots** - All 30-40 captured
✅ **Proctoring data** - Complete violations log
✅ **Test submissions** - No errors
✅ **Large content** - Essays, code, etc.

**Problem solved!** 🎯✅
