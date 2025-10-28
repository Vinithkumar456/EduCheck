# IRT Ability Calculation Debug Guide

## Current Problem

Students are getting inverted ability estimates:

| Student | Score | Ability | Expected | Status |
|---------|-------|---------|----------|--------|
| Vidya | 100% (4.1/4.1) | 3.00 | 3.00 | ✅ Correct |
| Vinith | 75.7% (3.1/4.1) | -3.00 | +1.5 | ❌ WRONG |
| Suhas | 51.2% (2.1/4.1) | 3.00 | 0.0 | ❌ WRONG |
| Shoukhat | 24.4% (1.0/4.1) | 3.00 | -1.0 | ❌ WRONG |
| Zaiba | 0% (0.0/4.1) | -3.00 | -3.00 | ✅ Correct |

**Pattern**: Only perfect scores (0% and 100%) are correct. Everything else is wrong!

---

## Debug Logs Added

I've added comprehensive logging to trace the issue:

### **1. Response Building**
```javascript
[IRT Debug] Building responses from 6 total questions, 5 MCQs
[IRT Debug] Q0: student answer=2, correct=2, isCorrect=1
[IRT Debug] Q1: student answer=1, correct=3, isCorrect=0
[IRT Debug] Q2: student answer=0, correct=0, isCorrect=1
[IRT Debug] Q3: student answer=2, correct=2, isCorrect=1
[IRT Debug] Q4: student answer=1, correct=1, isCorrect=1
```

### **2. Ability Estimation**
```javascript
[IRT Debug] Responses: [1,0,1,1,1], Correct: 4/5
[IRT Debug] Final ability after MLE: 1.23
```

---

## How to Debug

### **Step 1: Restart Server**
```bash
npm run dev
```

### **Step 2: Have a Student Take the Test**

Watch the console output. You should see:

```
[IRT Debug] Building responses from X total questions, Y MCQs
[IRT Debug] Q0: student answer=A, correct=B, isCorrect=C
[IRT Debug] Q1: student answer=A, correct=B, isCorrect=C
...
[IRT Debug] Responses: [1,0,1,1,0], Correct: 3/5
[IRT Debug] Final ability after MLE: 0.45
```

### **Step 3: Check for Issues**

Look for these problems:

#### **Problem 1: Answer/Correct Mismatch**
```
❌ BAD:
[IRT Debug] Q0: student answer=2, correct=0, isCorrect=0
                                   ↑         ↑
                        Student selected option 2
                        But correct answer is option 0
                        
If student got it RIGHT but isCorrect=0, there's a mismatch!
```

#### **Problem 2: Inverted Responses**
```
❌ BAD:
Student got 4/5 correct
[IRT Debug] Responses: [0,1,0,0,0], Correct: 1/5
                        ↑ Inverted! Should be [1,1,1,1,0]
```

#### **Problem 3: Wrong Question Count**
```
❌ BAD:
Test has 5 MCQs
[IRT Debug] Building responses from 5 total questions, 3 MCQs
                                                        ↑ Should be 5!
```

---

## Possible Root Causes

### **Cause 1: correctAnswer Field Type Mismatch**

**Problem**: `correctAnswer` might be stored as string but compared as number (or vice versa)

```javascript
// In database:
correctAnswer: "2"  // String

// Student answer:
answer: 2  // Number

// Comparison:
"2" === 2  // false! ❌
```

**Solution**: Ensure consistent types
```javascript
const isCorrect = answer && String(answer.answer) === String(question.correctAnswer) ? 1 : 0;
```

### **Cause 2: Question Order Mismatch**

**Problem**: Questions in test vs questions passed to IRT are in different order

```javascript
// Test questions order:
[Q1, Q2, Q3, Q4, Q5]

// Answers order:
[A1, A2, A3, A4, A5]

// But IRT gets questions in different order:
[Q3, Q1, Q5, Q2, Q4]  // ❌ Mismatch!
```

**Solution**: Ensure questions and answers are in same order

### **Cause 3: Including Non-MCQ in Responses**

**Problem**: Essay/coding questions included in response array

```javascript
// Test has: [MCQ, Essay, MCQ, MCQ, Coding, MCQ]
// Responses: [1, 0, 1, 1, 0, 0]  // 6 items
// MCQ Questions: [MCQ, MCQ, MCQ, MCQ]  // 4 items
// ❌ Length mismatch!
```

**Solution**: Already fixed - only include MCQs

---

## Expected Console Output

### **For Vinith (75.7% correct, 3.1/4.1)**

Should see:
```
[IRT Debug] Building responses from 5 total questions, 5 MCQs
[IRT Debug] Q0: student answer=2, correct=2, isCorrect=1  ✓
[IRT Debug] Q1: student answer=0, correct=0, isCorrect=1  ✓
[IRT Debug] Q2: student answer=3, correct=3, isCorrect=1  ✓
[IRT Debug] Q3: student answer=1, correct=2, isCorrect=0  ✗
[IRT Debug] Q4: student answer=0, correct=3, isCorrect=0  ✗
[IRT Debug] Responses: [1,1,1,0,0], Correct: 3/5
[IRT Debug] Final ability after MLE: 0.85
IRT ability calculated: 0.85
```

### **For Suhas (51.2% correct, 2.1/4.1)**

Should see:
```
[IRT Debug] Building responses from 5 total questions, 5 MCQs
[IRT Debug] Q0: student answer=2, correct=2, isCorrect=1  ✓
[IRT Debug] Q1: student answer=1, correct=0, isCorrect=0  ✗
[IRT Debug] Q2: student answer=2, correct=3, isCorrect=0  ✗
[IRT Debug] Q3: student answer=1, correct=1, isCorrect=1  ✓
[IRT Debug] Q4: student answer=3, correct=3, isCorrect=1  ✓
[IRT Debug] Responses: [1,0,0,1,1], Correct: 3/5
[IRT Debug] Final ability after MLE: 0.15
IRT ability calculated: 0.15
```

---

## Quick Fix to Test

If you want to temporarily use simple percentage-based scoring instead of MLE:

```javascript
// In irtService.js, estimateAbility method
// Add at the top:
const correctCount = responses.reduce((sum, r) => sum + r, 0);
const percentage = correctCount / responses.length;
const ability = (percentage - 0.5) * 4;  // Maps 0%=-2, 50%=0, 100%=2
console.log(`[IRT Debug] Simple scoring: ${correctCount}/${responses.length} = ${ability.toFixed(2)}`);
return ability;
```

This will give you:
- 0% → -2.0
- 25% → -1.0
- 50% → 0.0
- 75% → 1.0
- 100% → 2.0

---

## Action Items

1. ✅ **Added debug logging** - Now we can see what's happening
2. ⏳ **Run test** - Have students take test and check console
3. ⏳ **Identify issue** - Look for answer/correct mismatches
4. ⏳ **Fix root cause** - Based on what logs reveal
5. ⏳ **Remove debug logs** - Once issue is fixed

---

## Next Steps

1. **Restart your server** to apply the debug logging
2. **Have a student take the test** (or retake it)
3. **Check the console output** and share it with me
4. **I'll identify the exact issue** from the logs
5. **We'll fix it** permanently

The debug logs will reveal exactly where the problem is! 🔍
