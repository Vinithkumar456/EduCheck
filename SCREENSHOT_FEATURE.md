# 📸 Screenshot Feature - Complete Guide

## ✅ Yes! Screenshots ARE Captured During Tests

The proctoring system **automatically captures screenshots** of students during the test.

---

## 📸 How Screenshot Capture Works

### **Automatic Capture:**
```
Test Starts → Webcam Activated → Screenshots Every 2 Minutes
```

### **What Gets Captured:**
- ✅ **Student's face** (from webcam)
- ✅ **Timestamp** of capture
- ✅ **Stored** in test attempt data
- ✅ **Viewable** by teacher in proctoring review

---

## ⏱️ Screenshot Frequency

### **Default Settings:**
```javascript
Screenshot Interval: Every 2 minutes (120 seconds)
```

**For a 60-minute test:**
- Total screenshots: ~30 screenshots
- First screenshot: At 2 minutes
- Last screenshot: At 60 minutes

**For a 30-minute test:**
- Total screenshots: ~15 screenshots

**For a 90-minute test:**
- Total screenshots: ~45 screenshots

---

## 🎯 What Screenshots Show

### **Example Screenshot Content:**

```
┌─────────────────────────────────────┐
│                                     │
│   [Student's Face from Webcam]     │
│                                     │
│   Timestamp: 10/28/2025, 10:45 PM  │
└─────────────────────────────────────┘
```

### **Teachers Can See:**
1. ✅ **Student's face** - Verify identity
2. ✅ **Surroundings** - Check for other people
3. ✅ **Body language** - Looking at screen or away
4. ✅ **Timestamp** - When screenshot was taken
5. ✅ **Sequence** - Timeline of student behavior

---

## 🔍 Where Teachers View Screenshots

### **In Proctoring Review Page:**

```
┌─────────────────────────────────────────────┐
│ 📸 Screenshots (30)                         │
│ Captured during the test                    │
│                                              │
│ ┌─────┐  ┌─────┐  ┌─────┐  ┌─────┐        │
│ │ Img │  │ Img │  │ Img │  │ Img │        │
│ │  1  │  │  2  │  │  3  │  │  4  │        │
│ └─────┘  └─────┘  └─────┘  └─────┘        │
│ 10:02PM  10:04PM  10:06PM  10:08PM         │
│                                              │
│ ┌─────┐  ┌─────┐  ┌─────┐  ┌─────┐        │
│ │ Img │  │ Img │  │ Img │  │ Img │        │
│ │  5  │  │  6  │  │  7  │  │  8  │        │
│ └─────┘  └─────┘  └─────┘  └─────┘        │
│ 10:10PM  10:12PM  10:14PM  10:16PM         │
│                                              │
│ [... more screenshots ...]                  │
│                                              │
│ Click any screenshot to zoom and view       │
└─────────────────────────────────────────────┘
```

---

## 🎨 Screenshot Gallery Features

### **1. Grid View**
- All screenshots displayed in a grid
- 4 screenshots per row
- Thumbnail view for quick scanning

### **2. Zoom Feature**
```
Click Screenshot → Opens Full-Size Modal → See Details
```

### **3. Timestamp Display**
- Each screenshot shows exact time
- Easy to correlate with violations

### **4. Sequential Order**
- Screenshots in chronological order
- See student behavior over time

---

## 🚨 What Teachers Look For in Screenshots

### **Red Flags (Suspicious):**

#### **1. Multiple People Visible**
```
Screenshot shows:
❌ Another person in frame
❌ Someone looking over shoulder
❌ Multiple faces visible
```
**Indicates**: Unauthorized help

#### **2. Looking Away**
```
Screenshot shows:
❌ Student looking down (at notes)
❌ Student looking to the side (at phone)
❌ Student not facing camera
```
**Indicates**: Looking at external materials

#### **3. Suspicious Objects**
```
Screenshot shows:
❌ Phone in hand
❌ Notes/books visible
❌ Another screen visible
```
**Indicates**: Using unauthorized resources

#### **4. Empty Frame**
```
Screenshot shows:
❌ No student visible
❌ Empty chair
❌ Camera covered
```
**Indicates**: Student left seat

---

### **Green Flags (Normal):**

#### **1. Student Alone**
```
Screenshot shows:
✅ Only student visible
✅ No other people
✅ Clear view of face
```

#### **2. Focused on Screen**
```
Screenshot shows:
✅ Student looking at camera/screen
✅ Engaged posture
✅ Consistent positioning
```

#### **3. Clean Environment**
```
Screenshot shows:
✅ No suspicious materials
✅ No phones visible
✅ No notes visible
```

#### **4. Consistent Behavior**
```
All screenshots show:
✅ Same student
✅ Same location
✅ Same setup
```

---

## 📊 Screenshot Data Storage

### **Stored in TestAttempt Model:**

```javascript
{
  proctoringData: {
    screenshots: [
      {
        url: "data:image/jpeg;base64,/9j/4AAQSkZJRg...",
        timestamp: "2025-10-28T17:02:00.000Z"
      },
      {
        url: "data:image/jpeg;base64,/9j/4AAQSkZJRg...",
        timestamp: "2025-10-28T17:04:00.000Z"
      },
      // ... more screenshots
    ]
  }
}
```

### **Storage Format:**
- **Format**: JPEG (Base64 encoded)
- **Quality**: Optimized for storage
- **Size**: ~50-100KB per screenshot
- **Total**: ~1.5-3MB for 30 screenshots

---

## 🎯 Screenshot Capture Logic

### **When Screenshots Are Taken:**

```javascript
// Capture every 2 minutes
setInterval(() => {
  captureScreenshot();
}, 120000); // 120,000 ms = 2 minutes
```

### **What Happens:**
1. **Timer triggers** every 2 minutes
2. **Webcam captures** current frame
3. **Screenshot saved** with timestamp
4. **Sent to backend** with test attempt
5. **Stored in database** for review

---

## 🔒 Privacy & Security

### **Student Privacy:**
- ✅ Screenshots only during test
- ✅ Only teacher can view
- ✅ Stored securely in database
- ✅ Not shared publicly

### **Student Notification:**
```
┌─────────────────────────────────────┐
│ ⚠️ Proctoring Active                │
│                                      │
│ • Webcam is recording                │
│ • Screenshots being captured         │
│ • Stay in frame and focused          │
└─────────────────────────────────────┘
```
Students see this warning during test

---

## 🎯 Use Cases

### **Use Case 1: Verify Identity**
```
Teacher: "Is this really John Doe?"
→ Reviews screenshots
→ Sees consistent face throughout test
→ Confirms identity
```

### **Use Case 2: Investigate Cheating**
```
Teacher: "Student scored 100% but usually fails"
→ Reviews screenshots
→ Sees another person in frame at timestamp 10:15 PM
→ Sees phone visible at timestamp 10:30 PM
→ Evidence of cheating
```

### **Use Case 3: Resolve Dispute**
```
Student: "I was wrongly flagged!"
Teacher: "Let me check screenshots"
→ Reviews all screenshots
→ Sees student alone and focused
→ Violation was false positive (camera glitch)
→ Approves attempt
```

### **Use Case 4: Pattern Analysis**
```
Teacher: "Multiple students flagged"
→ Reviews screenshots from all students
→ Notices pattern: all looking down at same time
→ Realizes question was confusing (students checking notes)
→ Adjusts grading accordingly
```

---

## ⚙️ Customization Options

### **Adjust Screenshot Frequency:**

```javascript
// In ProctoringMonitor.jsx

// More frequent (every 1 minute):
const screenshotInterval = setInterval(() => {
  captureScreenshot();
}, 60000); // 1 minute

// Less frequent (every 5 minutes):
const screenshotInterval = setInterval(() => {
  captureScreenshot();
}, 300000); // 5 minutes
```

### **Recommended Settings:**

| Test Duration | Frequency | Total Screenshots |
|---------------|-----------|-------------------|
| 15 minutes | 1 minute | ~15 screenshots |
| 30 minutes | 2 minutes | ~15 screenshots |
| 60 minutes | 2 minutes | ~30 screenshots |
| 90 minutes | 3 minutes | ~30 screenshots |
| 120 minutes | 4 minutes | ~30 screenshots |

**Recommendation**: Keep total screenshots between 15-30 for optimal storage and review time.

---

## 🎨 Screenshot Gallery UI

### **Features:**

1. **Grid Layout**
   - Responsive grid (4 columns on desktop, 2 on mobile)
   - Thumbnail previews
   - Hover effects

2. **Click to Zoom**
   - Full-screen modal
   - High-quality view
   - Easy navigation (next/previous)

3. **Timestamp Labels**
   - Below each screenshot
   - Easy to correlate with violations

4. **Download Option** (Future)
   - Download individual screenshots
   - Download all as ZIP
   - For record-keeping

---

## 📊 Example Timeline

### **60-Minute Test with Screenshots:**

```
10:00 PM - Test starts, webcam activated
10:02 PM - 📸 Screenshot 1 captured
10:04 PM - 📸 Screenshot 2 captured
10:06 PM - 📸 Screenshot 3 captured
...
10:15 PM - ⚠️ Violation: Multiple faces detected
10:16 PM - 📸 Screenshot 8 captured (shows violation)
...
10:30 PM - ⚠️ Violation: Tab switch
10:32 PM - 📸 Screenshot 16 captured
...
11:00 PM - Test ends
11:00 PM - 📸 Screenshot 30 captured (final)
```

**Teacher Review:**
- Sees 30 screenshots total
- Screenshot 8 shows another person (matches violation at 10:15 PM)
- Screenshot 16 shows student alone (after violation resolved)
- Clear evidence for decision-making

---

## 🎉 Summary

### **Screenshot Feature Includes:**

✅ **Automatic capture** every 2 minutes
✅ **Webcam-based** screenshots
✅ **Timestamp** for each capture
✅ **Gallery view** in proctoring review
✅ **Zoom feature** for detailed inspection
✅ **Stored securely** in database
✅ **Privacy-compliant** (teacher-only access)

### **Benefits:**

1. ✅ **Visual evidence** of student behavior
2. ✅ **Verify identity** throughout test
3. ✅ **Detect cheating** (multiple people, materials)
4. ✅ **Resolve disputes** with concrete evidence
5. ✅ **Pattern analysis** across multiple students
6. ✅ **Fair decisions** based on visual proof

---

## 🚀 How It Works End-to-End

### **Student Side:**
1. Test starts → Webcam permission requested
2. Webcam activated → Proctoring monitor visible
3. Every 2 minutes → Screenshot captured automatically
4. Test ends → All screenshots sent with submission

### **Teacher Side:**
1. Student submits test → Attempt stored with screenshots
2. Teacher clicks "Review" → Opens proctoring review page
3. Scrolls to screenshots section → Sees all captures
4. Clicks screenshot → Zooms to see details
5. Reviews evidence → Makes informed decision

---

## ✨ **Yes, Screenshots ARE Captured!**

Teachers get **full visual evidence** of student behavior throughout the test via automatic webcam screenshots every 2 minutes! 📸🎯
