# Proctoring Information for Teachers

## 🔍 What Teachers Can See When Reviewing Attempts

When a teacher clicks the **"Review"** button on any attempt, they get access to comprehensive proctoring data.

---

## 📊 1. Summary Cards (Top of Page)

### **Card 1: Status**
```
┌─────────────────┐
│ Status          │
│ ⚠️ Flagged      │  or  ✓ Clean
└─────────────────┘
```
- Shows if attempt is flagged or clean
- Color-coded (red for flagged, green for clean)

### **Card 2: Violations Count**
```
┌─────────────────┐
│ Violations      │
│ 🚨 5            │
└─────────────────┘
```
- Total number of violations detected
- Examples: face not detected, multiple faces, looking away

### **Card 3: Tab Switches**
```
┌─────────────────┐
│ Tab Switches    │
│ 🔄 3            │
└─────────────────┘
```
- Number of times student switched browser tabs
- Indicates potential cheating (looking at other resources)

### **Card 4: Score**
```
┌─────────────────┐
│ Score           │
│ 📊 85.5/100     │
└─────────────────┘
```
- Student's test score
- Helps correlate high scores with suspicious behavior

---

## 🚨 2. Violations Timeline

**Most Important Section!** Shows every violation with details:

### **Example Violations:**

#### **High Severity (Red):**
```
┌────────────────────────────────────────────┐
│ 🚨 Multiple Faces Detected                 │
│ More than one person detected in frame     │
│ 10/28/2025, 10:45:23 PM                   │
│ [HIGH]                                     │
└────────────────────────────────────────────┘
```
**Indicates**: Someone else is helping the student

#### **High Severity (Red):**
```
┌────────────────────────────────────────────┐
│ 🚨 No Face Detected                        │
│ Student's face not visible in camera      │
│ 10/28/2025, 10:47:15 PM                   │
│ [HIGH]                                     │
└────────────────────────────────────────────┘
```
**Indicates**: Student left their seat or covered camera

#### **Medium Severity (Yellow):**
```
┌────────────────────────────────────────────┐
│ ⚠️ Looking Away from Screen                │
│ Student's attention diverted               │
│ 10/28/2025, 10:50:30 PM                   │
│ [MEDIUM]                                   │
└────────────────────────────────────────────┘
```
**Indicates**: Looking at notes, phone, or another screen

#### **Medium Severity (Yellow):**
```
┌────────────────────────────────────────────┐
│ ⚠️ Tab Switch Detected                     │
│ Student switched to another browser tab    │
│ 10/28/2025, 10:52:45 PM                   │
│ [MEDIUM]                                   │
└────────────────────────────────────────────┘
```
**Indicates**: Accessing external resources (Google, notes, etc.)

#### **Low Severity (Blue):**
```
┌────────────────────────────────────────────┐
│ ℹ️ Unusual Activity                        │
│ Suspicious mouse/keyboard patterns         │
│ 10/28/2025, 10:55:10 PM                   │
│ [LOW]                                      │
└────────────────────────────────────────────┘
```
**Indicates**: Possible copy-paste or unusual behavior

---

## 📸 3. Screenshots Gallery

**Visual Evidence!** Periodic screenshots captured during the test:

```
┌─────────────────────────────────────────────────┐
│ 📸 Screenshots (12)                             │
│ Captured during the test                        │
│                                                  │
│ [Screenshot 1]  [Screenshot 2]  [Screenshot 3]  │
│ 10:45:23 PM     10:47:15 PM     10:50:30 PM    │
│                                                  │
│ [Screenshot 4]  [Screenshot 5]  [Screenshot 6]  │
│ 10:52:45 PM     10:55:10 PM     10:58:20 PM    │
└─────────────────────────────────────────────────┘
```

**What Teachers Can See:**
- Student's face and surroundings
- What's on their screen
- Whether someone else is present
- If they're looking at notes/phone
- Timestamp for each screenshot

**Click any screenshot to zoom in and see details!**

---

## 👤 4. Face Detection Logs

**Continuous monitoring** of face presence:

```
┌─────────────────────────────────────────────┐
│ 👤 Face Detection Logs                      │
│                                              │
│ ✅ Face detected         10:45:00 PM        │
│ ✅ Face detected         10:45:30 PM        │
│ ❌ No face detected      10:46:00 PM  ⚠️    │
│ ❌ No face detected      10:46:30 PM  ⚠️    │
│ ✅ Face detected         10:47:00 PM        │
│ ⚠️ Multiple faces        10:47:30 PM  🚨    │
│ ✅ Face detected         10:48:00 PM        │
└─────────────────────────────────────────────┘
```

**Insights:**
- **Continuous ✅**: Student stayed in frame (good)
- **Multiple ❌ in a row**: Student left seat (suspicious)
- **⚠️ Multiple faces**: Someone helping (very suspicious)

---

## 👁️ 5. Attention Monitoring Logs

**Eye tracking** - where student is looking:

```
┌─────────────────────────────────────────────┐
│ 👁️ Attention Monitoring                     │
│                                              │
│ 👀 Looking at screen     10:45:00 PM        │
│ 👀 Looking at screen     10:45:30 PM        │
│ 👁️ Looking away          10:46:00 PM  ⚠️    │
│ 👁️ Looking away          10:46:30 PM  ⚠️    │
│ 👀 Looking at screen     10:47:00 PM        │
│ 👁️ Looking away          10:47:30 PM  ⚠️    │
└─────────────────────────────────────────────┘
```

**Insights:**
- **Mostly 👀**: Student focused on test (good)
- **Frequent 👁️**: Looking at notes, phone, or another screen (suspicious)
- **Pattern analysis**: Brief glances OK, prolonged looking away suspicious

---

## 🎯 How Teachers Use This Information

### **Scenario 1: Clear Cheating**
```
Violations: 8
Tab Switches: 5
Face Detection: Multiple "No face" and "Multiple faces"
Screenshots: Show another person in frame
Attention: Frequently looking away

Teacher Decision: ✗ REJECT
Reason: "Multiple people detected, frequent tab switches"
```

### **Scenario 2: False Positive**
```
Violations: 2
Tab Switches: 0
Face Detection: Brief "No face" (student adjusted camera)
Screenshots: Show student alone, focused
Attention: Mostly looking at screen

Teacher Decision: ✓ APPROVE
Reason: "Minor technical issue, no evidence of cheating"
```

### **Scenario 3: Borderline Case**
```
Violations: 4
Tab Switches: 2
Face Detection: Occasional "Looking away"
Screenshots: Show student alone but looking down
Attention: Some looking away

Teacher Decision: Contact student for explanation
- Could be looking at scratch paper (allowed)
- Could be looking at notes (not allowed)
```

---

## 📊 Complete Information Available

| Category | Information | Purpose |
|----------|-------------|---------|
| **Summary** | Status, violations count, tab switches, score | Quick overview |
| **Violations** | Type, severity, timestamp, description | Detailed incidents |
| **Screenshots** | Visual evidence with timestamps | See what happened |
| **Face Detection** | Presence/absence of face, multiple faces | Monitor physical presence |
| **Attention** | Eye gaze direction | Monitor focus |
| **Tab Switches** | Count and timestamps | Detect external resource access |

---

## 🚨 Red Flags (High Suspicion)

Teachers should be concerned if they see:

1. **Multiple Faces Detected**
   - Someone else is helping
   - Very strong evidence of cheating

2. **Frequent Tab Switches (>3)**
   - Accessing Google, notes, or other resources
   - Strong evidence of cheating

3. **No Face Detected for Extended Period**
   - Student left their seat
   - Could be getting help or looking at materials

4. **High Score + Many Violations**
   - 90%+ score with 5+ violations
   - Suspicious correlation

5. **Screenshots Show:**
   - Multiple people
   - Notes/books visible
   - Phone in hand
   - Another screen visible

---

## ✅ Green Flags (Likely Innocent)

Teachers can be confident if they see:

1. **Continuous Face Detection**
   - Student stayed in frame entire time
   - Good sign

2. **Zero Tab Switches**
   - Didn't leave the test page
   - Good sign

3. **Looking at Screen Most of Time**
   - Focused on test
   - Good sign

4. **Screenshots Show:**
   - Student alone
   - Focused on screen
   - No suspicious materials

5. **Low Violations (<2)**
   - Minor technical issues only
   - Likely innocent

---

## 🎯 Decision Making Guide

### **APPROVE if:**
- ✅ Violations are minor (1-2)
- ✅ Screenshots show student alone and focused
- ✅ No tab switches or very few
- ✅ Face detected continuously
- ✅ Mostly looking at screen

### **REJECT if:**
- ❌ Multiple faces detected
- ❌ Many tab switches (3+)
- ❌ Extended periods with no face
- ❌ Screenshots show cheating materials
- ❌ High score with many violations

### **INVESTIGATE if:**
- ⚠️ Borderline violations (2-4)
- ⚠️ Unclear screenshots
- ⚠️ Mixed signals
- ⚠️ Student has explanation

---

## 📝 Example Review Process

### **Step 1: Check Summary Cards**
```
Status: Flagged
Violations: 6
Tab Switches: 4
Score: 95/100
```
**Initial Impression**: Suspicious (high score + many violations)

### **Step 2: Review Violations Timeline**
```
- Multiple faces detected (HIGH)
- Tab switch detected (MEDIUM)
- No face detected (HIGH)
- Looking away (MEDIUM)
- Tab switch detected (MEDIUM)
- No face detected (HIGH)
```
**Analysis**: Multiple serious violations

### **Step 3: Check Screenshots**
```
Screenshot 1: Student alone ✓
Screenshot 2: Another person visible ✗
Screenshot 3: Student looking down ⚠️
Screenshot 4: Phone visible ✗
```
**Evidence**: Clear cheating visible

### **Step 4: Review Face Detection**
```
10:45 - Face detected
10:46 - Multiple faces ✗
10:47 - No face ✗
10:48 - Face detected
```
**Pattern**: Suspicious gaps

### **Step 5: Check Attention Logs**
```
Mostly looking away during difficult questions
```
**Insight**: Looking at external help

### **Decision: REJECT**
**Reason**: "Multiple people detected in screenshots, frequent tab switches, looking away during difficult questions. Clear evidence of unauthorized assistance."

---

## 🎉 Summary

Teachers get **comprehensive proctoring data**:

1. ✅ **Summary metrics** - Quick overview
2. ✅ **Violation timeline** - Every incident with severity
3. ✅ **Screenshots** - Visual evidence
4. ✅ **Face detection logs** - Physical presence monitoring
5. ✅ **Attention logs** - Eye gaze tracking
6. ✅ **Tab switch count** - External resource access

**Result**: Teachers have all the information needed to make fair, evidence-based decisions about flagged attempts! 🎯
