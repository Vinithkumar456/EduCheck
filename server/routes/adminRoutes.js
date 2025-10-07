import express from 'express';
import User from '../models/User.js';
import { protect, admin } from '../middleware/auth.js';

const router = express.Router();

// Get all pending student approvals
router.get('/students/pending', protect, admin, async (req, res) => {
  try {
    const students = await User.find({ 
      role: 'student', 
      isApproved: false 
    }).select('-password');
    
    res.json(students);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Approve student
router.put('/students/:id/approve', protect, admin, async (req, res) => {
  try {
    const student = await User.findById(req.params.id);
    
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    if (student.role !== 'student') {
      return res.status(400).json({ message: 'User is not a student' });
    }

    student.isApproved = true;
    await student.save();

    res.json({ message: 'Student approved successfully', student });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Reject/Delete student
router.delete('/students/:id', protect, admin, async (req, res) => {
  try {
    const student = await User.findById(req.params.id);
    
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    await student.deleteOne();
    res.json({ message: 'Student removed successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get all teachers
router.get('/teachers', protect, admin, async (req, res) => {
  try {
    const teachers = await User.find({ role: 'teacher' }).select('-password');
    res.json(teachers);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Register teacher (admin only)
router.post('/teachers', protect, admin, async (req, res) => {
  try {
    const { name, email, password, teacherId, department } = req.body;

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const teacher = await User.create({
      name,
      email,
      password,
      role: 'teacher',
      teacherId,
      department,
      isApproved: true,
    });

    res.status(201).json({
      _id: teacher._id,
      name: teacher.name,
      email: teacher.email,
      role: teacher.role,
      teacherId: teacher.teacherId,
      department: teacher.department,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete teacher
router.delete('/teachers/:id', protect, admin, async (req, res) => {
  try {
    const teacher = await User.findById(req.params.id);
    
    if (!teacher) {
      return res.status(404).json({ message: 'Teacher not found' });
    }

    await teacher.deleteOne();
    res.json({ message: 'Teacher removed successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get all students
router.get('/students', protect, admin, async (req, res) => {
  try {
    const students = await User.find({ role: 'student' }).select('-password');
    res.json(students);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get dashboard stats
router.get('/stats', protect, admin, async (req, res) => {
  try {
    const totalStudents = await User.countDocuments({ role: 'student' });
    const approvedStudents = await User.countDocuments({ role: 'student', isApproved: true });
    const pendingStudents = await User.countDocuments({ role: 'student', isApproved: false });
    const totalTeachers = await User.countDocuments({ role: 'teacher' });

    res.json({
      totalStudents,
      approvedStudents,
      pendingStudents,
      totalTeachers,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
