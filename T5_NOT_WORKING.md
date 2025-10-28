# 🔧 T5 Not Working - Debug Guide

## ❌ Issue

T5 is not showing in essay evaluation feedback. Only seeing SBERT + Gemini.

```
Expected:
=== Combined Evaluation (SBERT + T5 + Gemini) ===
📊 SBERT Analysis (30%)
🤖 T5 Analysis (20%)  ← MISSING!
🌟 Gemini AI Analysis (30%)

Actual:
=== Combined Evaluation (SBERT + Gemini) ===
📊 SBERT Analysis (40%)
🤖 Gemini AI Analysis (40%)
```

---

## 🔍 Possible Causes

### **1. Python T5 Timeout (Most Likely)**

```
T5 model loading: 30-60 seconds (first time)
Timeout: 60 seconds
Result: Timeout → T5 skipped
```

### **2. T5 Not Installed**

```bash
# Check if installed:
pip list | grep transformers
pip list | grep sentencepiece

# If not found:
pip install transformers sentencepiece
```

### **3. Python Script Error**

```
Python script crashes
Error caught silently
Falls back to SBERT + Gemini
```

---

## 🔍 Check Server Console

### **Look for these logs:**

```bash
# Should see:
🔄 Attempting Python T5 evaluation...

# Then either:
✅ Python T5 evaluation successful: { hasResult: true, hasError: false, score: 8.5 }

# Or:
❌ Python T5 evaluation failed: Python script timeout after 60s
⚠️ Falling back to SBERT + Gemini only
```

---

## 🎯 Solutions

### **Solution 1: Increase Timeout (Already Done)**

```javascript
// In pythonEvaluators.js
this.defaultTimeout = 60000; // 60 seconds
```

**If still timing out:**
```javascript
this.defaultTimeout = 90000; // 90 seconds
```

---

### **Solution 2: Pre-load T5 Model**

Run this ONCE to download/cache the model:

```bash
cd server/python
python -c "from transformers import T5Tokenizer, T5ForConditionalGeneration; T5Tokenizer.from_pretrained('t5-small'); T5ForConditionalGeneration.from_pretrained('t5-small'); print('T5 model cached!')"
```

**This will:**
- Download T5 model (~240 MB)
- Cache it locally
- Future runs will be fast (3-5 seconds)

---

### **Solution 3: Test T5 Directly**

```bash
cd server/python

# Create test file:
echo '{"essay": "Test essay", "question": {"question": "Test", "points": 10}}' | python essay_evaluator.py
```

**Should output:**
```json
{
  "score": 5.5,
  "maxScore": 10,
  "feedback": "...",
  "evaluationMethod": "sbert+t5",
  "metrics": {...}
}
```

**If error:**
- Check Python version (need 3.8+)
- Check dependencies installed
- Check for error messages

---

### **Solution 4: Disable T5 Temporarily**

If T5 is too slow, disable it:

```javascript
// In essayEvaluator.js
let t5Result = null; // Skip T5 evaluation
// Comment out the try block
```

**Result:** Fast evaluation with SBERT + Gemini only

---

## 📊 Expected Console Output

### **With T5 Working:**

```bash
# Essay evaluation starts
🔄 Attempting Python T5 evaluation...

# T5 model loads (30-60s first time)
[Python] Loading T5 model...
[Python] Model loaded successfully

# T5 evaluates essay
[Python] Generating summary...
[Python] Calculating coherence...

# Success!
✅ Python T5 evaluation successful: {
  hasResult: true,
  hasError: false,
  score: 8.5
}

# Final feedback includes T5
=== Combined Evaluation (SBERT + T5 + Gemini) ===
📊 SBERT Analysis (30%)
🤖 T5 Analysis (20%)  ← PRESENT!
🌟 Gemini AI Analysis (30%)
```

---

### **With T5 Failing:**

```bash
# Essay evaluation starts
🔄 Attempting Python T5 evaluation...

# Timeout or error
❌ Python T5 evaluation failed: Python script timeout after 60s
⚠️ Falling back to SBERT + Gemini only

# Final feedback without T5
=== Combined Evaluation (SBERT + Gemini) ===
📊 SBERT Analysis (40%)
🤖 Gemini AI Analysis (40%)
```

---

## 🚀 Quick Fix Steps

### **Step 1: Check Dependencies**

```bash
cd server/python
pip install -r requirements.txt
```

### **Step 2: Pre-cache T5 Model**

```bash
python -c "from transformers import T5Tokenizer, T5ForConditionalGeneration; T5Tokenizer.from_pretrained('t5-small'); T5ForConditionalGeneration.from_pretrained('t5-small'); print('Done!')"
```

**Wait for download (~240 MB, may take 5-10 minutes)**

### **Step 3: Restart Server**

```bash
npm run dev
```

### **Step 4: Test Essay Evaluation**

Submit an essay and check server console for:
```
🔄 Attempting Python T5 evaluation...
✅ Python T5 evaluation successful
```

---

## 🎯 Verification

### **Check 1: Server Console**

```bash
# Should see:
🔄 Attempting Python T5 evaluation...
✅ Python T5 evaluation successful: { hasResult: true, score: 8.5 }
```

### **Check 2: Feedback**

```
=== Combined Evaluation (SBERT + T5 + Gemini) ===

📊 SBERT Analysis (30%):
...

🤖 T5 Analysis (20%):  ← Should be present!
✓ Essay coherence: 90.0% (T5)
AI Summary: ...

🌟 Gemini AI Analysis (30%):
...
```

### **Check 3: Evaluation Method**

```json
{
  "evaluationMethod": "sbert+t5+gemini"  // ← Should include t5
}
```

---

## ✨ Summary

### **Why T5 Not Showing:**

1. ❌ **Timeout** - T5 loading takes too long (60s+)
2. ❌ **Not installed** - transformers/sentencepiece missing
3. ❌ **Error** - Python script crashes

### **Solutions:**

1. ✅ **Pre-cache model** - Download T5 once
2. ✅ **Increase timeout** - Already set to 60s
3. ✅ **Better logging** - Now shows errors
4. ✅ **Test directly** - Verify T5 works

### **Next Steps:**

1. **Check server console** for T5 logs
2. **Pre-cache T5 model** if first run
3. **Restart server** and test again
4. **Report console output** if still not working

**Debug and we'll get T5 working!** 🎯✅
