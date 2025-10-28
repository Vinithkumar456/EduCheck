# 🚀 Cache AI Models for Faster Evaluation

## Why Cache Models?

### **First Run (Without Cache):**
```
SBERT loading: ~10-15 seconds
T5 loading: ~30-50 seconds
Total: ~40-65 seconds per evaluation ❌
```

### **After Caching:**
```
SBERT loading: ~1-2 seconds
T5 loading: ~2-3 seconds
Total: ~3-5 seconds per evaluation ✅
```

**10x faster!** 🚀

---

## 📦 Models to Cache

### **1. SBERT (Sentence-BERT)**
- **Model:** `all-MiniLM-L6-v2`
- **Size:** ~90 MB
- **Purpose:** Semantic similarity for essays
- **Speed:** 10-15s first run → 1-2s cached

### **2. T5 (Text-to-Text Transfer Transformer)**
- **Model:** `t5-small`
- **Size:** ~240 MB
- **Purpose:** Essay coherence and summarization
- **Speed:** 30-50s first run → 2-3s cached

**Total Download:** ~330 MB

---

## 🎯 Method 1: Run Cache Script (Easiest)

### **Step 1: Run the script**
```bash
cd server/python
python cache_models.py
```

### **Expected Output:**
```
🔄 Caching AI models...
This will download ~300 MB of data. Please wait...

1️⃣ Caching SBERT (Sentence-BERT)...
Downloading: 100%|████████████| 90.9M/90.9M [00:08<00:00, 11.2MB/s]
✅ SBERT cached successfully!

2️⃣ Caching T5 (Text-to-Text Transfer Transformer)...
Downloading: 100%|████████████| 242M/242M [00:19<00:00, 12.7MB/s]
✅ T5 cached successfully!

==================================================
✨ All models cached!
==================================================

Models cached:
  • SBERT (all-MiniLM-L6-v2) - ~90 MB
  • T5 (t5-small) - ~240 MB

Next evaluations will be fast (3-5 seconds)!

🚀 You can now restart your server: npm run dev
```

---

## 🎯 Method 2: Cache Individually

### **Cache SBERT:**
```bash
cd server/python
python -c "from sentence_transformers import SentenceTransformer; SentenceTransformer('all-MiniLM-L6-v2'); print('SBERT cached!')"
```

### **Cache T5:**
```bash
python -c "from transformers import T5Tokenizer, T5ForConditionalGeneration; T5Tokenizer.from_pretrained('t5-small'); T5ForConditionalGeneration.from_pretrained('t5-small'); print('T5 cached!')"
```

---

## 📊 Performance Comparison

### **Essay Evaluation Timeline:**

#### **Without Cache (First Run):**
```
0s  - Evaluation starts
0s  - Loading SBERT model...
15s - SBERT loaded
15s - Calculating semantic similarity
17s - SBERT done
17s - Loading T5 model...
65s - T5 loaded
65s - Generating summary
68s - T5 done
68s - Gemini AI evaluation
70s - Complete
───────────────────────────
Total: 70 seconds ❌
```

#### **With Cache (Subsequent Runs):**
```
0s  - Evaluation starts
0s  - Loading SBERT model (cached)
2s  - SBERT loaded
2s  - Calculating semantic similarity
3s  - SBERT done
3s  - Loading T5 model (cached)
5s  - T5 loaded
5s  - Generating summary
7s  - T5 done
7s  - Gemini AI evaluation
9s  - Complete
───────────────────────────
Total: 9 seconds ✅
```

**7x faster!**

---

## 🗂️ Where Models Are Cached

### **Default Cache Location:**

**Windows:**
```
C:\Users\<username>\.cache\huggingface\
├── hub\
│   ├── models--sentence-transformers--all-MiniLM-L6-v2\
│   └── models--t5-small\
```

**Linux/Mac:**
```
~/.cache/huggingface/
├── hub/
│   ├── models--sentence-transformers--all-MiniLM-L6-v2/
│   └── models--t5-small/
```

---

## 🔍 Verify Cache

### **Check if Models are Cached:**

```bash
cd server/python
python -c "import os; print('Cache location:', os.path.expanduser('~/.cache/huggingface')); import os.path; print('SBERT cached:', os.path.exists(os.path.expanduser('~/.cache/huggingface/hub/models--sentence-transformers--all-MiniLM-L6-v2'))); print('T5 cached:', os.path.exists(os.path.expanduser('~/.cache/huggingface/hub/models--t5-small')))"
```

**Expected Output:**
```
Cache location: C:\Users\<username>\.cache\huggingface
SBERT cached: True
T5 cached: True
```

---

## 🧪 Test Cached Models

### **Test SBERT:**
```bash
cd server/python
python -c "from sentence_transformers import SentenceTransformer; import time; start = time.time(); model = SentenceTransformer('all-MiniLM-L6-v2'); print(f'SBERT loaded in {time.time()-start:.2f}s')"
```

**Expected:** `SBERT loaded in 1.23s` ✅

---

### **Test T5:**
```bash
python -c "from transformers import T5Tokenizer, T5ForConditionalGeneration; import time; start = time.time(); T5Tokenizer.from_pretrained('t5-small'); T5ForConditionalGeneration.from_pretrained('t5-small'); print(f'T5 loaded in {time.time()-start:.2f}s')"
```

**Expected:** `T5 loaded in 2.45s` ✅

---

## 🚀 After Caching

### **Restart Server:**
```bash
npm run dev
```

### **Test Essay Evaluation:**

1. Submit an essay
2. Check server console:
   ```
   🔄 Attempting Python T5 evaluation...
   ✅ Python T5 evaluation successful (3.2 seconds)
   ```

3. Check feedback:
   ```
   === Combined Evaluation (SBERT + T5 + Gemini) ===
   
   📊 SBERT Analysis (30%)
   🤖 T5 Analysis (20%)  ← Should appear!
   🌟 Gemini AI Analysis (30%)
   ```

---

## 🎯 Troubleshooting

### **Issue 1: Download Fails**

**Error:** `Connection timeout`

**Solution:**
```bash
# Use mirror (if in China/restricted region)
export HF_ENDPOINT=https://hf-mirror.com
python cache_models.py
```

---

### **Issue 2: Disk Space**

**Error:** `No space left on device`

**Check space:**
```bash
# Windows
dir "C:\Users\<username>\.cache\huggingface"

# Linux/Mac
du -sh ~/.cache/huggingface
```

**Need:** ~500 MB free space

---

### **Issue 3: Permission Denied**

**Error:** `Permission denied`

**Solution:**
```bash
# Run as administrator (Windows)
# Or use sudo (Linux/Mac)
sudo python cache_models.py
```

---

## 📊 Cache Size

### **Breakdown:**

| Model | Size | Purpose |
|-------|------|---------|
| **SBERT** | 90 MB | Semantic similarity |
| **T5 Tokenizer** | 2 MB | Text tokenization |
| **T5 Model** | 240 MB | Text generation |
| **Total** | ~332 MB | All models |

---

## 🔄 Re-cache Models

### **If models get corrupted:**

```bash
# Delete cache
rm -rf ~/.cache/huggingface  # Linux/Mac
# Or manually delete on Windows

# Re-cache
cd server/python
python cache_models.py
```

---

## ✨ Summary

### **Before Caching:**
- ❌ First evaluation: 60-70 seconds
- ❌ Downloads on every server restart
- ❌ Slow user experience

### **After Caching:**
- ✅ All evaluations: 3-5 seconds
- ✅ Models loaded from disk
- ✅ Fast user experience

### **How to Cache:**

```bash
cd server/python
python cache_models.py
```

**That's it!** 🎯✅

---

## 🚀 Quick Start

```bash
# 1. Cache models (one-time, ~5 minutes)
cd server/python
python cache_models.py

# 2. Restart server
cd ../..
npm run dev

# 3. Test essay evaluation
# Submit an essay and check it's fast!
```

**Your evaluation system is now optimized!** 🚀✅
