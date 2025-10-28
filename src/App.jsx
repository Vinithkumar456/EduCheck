import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import PrivateRoute from './components/PrivateRoute';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import AdminDashboard from './pages/admin/AdminDashboard';
import TeacherDashboard from './pages/teacher/TeacherDashboard';
import StudentDashboard from './pages/student/StudentDashboard';
import CreateTest from './pages/teacher/CreateTest';
import TestList from './pages/teacher/TestList';
import TestResults from './pages/teacher/TestResults';
import TestAnalytics from './pages/teacher/TestAnalytics';
import ProctoringReview from './pages/teacher/ProctoringReview';
import AvailableTests from './pages/student/AvailableTests';
import TakeTest from './pages/student/TakeTest';
import MyResults from './pages/student/MyResults';
import ResultDetail from './pages/student/ResultDetail';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          
          {/* Admin Routes */}
          <Route
            path="/admin/*"
            element={
              <PrivateRoute role="admin">
                <AdminDashboard />
              </PrivateRoute>
            }
          />
          
          {/* Teacher Routes */}
          <Route
            path="/teacher/dashboard"
            element={
              <PrivateRoute role="teacher">
                <TeacherDashboard />
              </PrivateRoute>
            }
          />
          <Route
            path="/teacher/tests"
            element={
              <PrivateRoute role="teacher">
                <TestList />
              </PrivateRoute>
            }
          />
          <Route
            path="/teacher/tests/create"
            element={
              <PrivateRoute role="teacher">
                <CreateTest />
              </PrivateRoute>
            }
          />
          <Route
            path="/teacher/tests/:id/results"
            element={
              <PrivateRoute role="teacher">
                <TestResults />
              </PrivateRoute>
            }
          />
          <Route
            path="/teacher/tests/:testId/analytics"
            element={
              <PrivateRoute role="teacher">
                <TestAnalytics />
              </PrivateRoute>
            }
          />
          <Route
            path="/teacher/tests/:testId/attempts/:attemptId/review"
            element={
              <PrivateRoute role="teacher">
                <ProctoringReview />
              </PrivateRoute>
            }
          />
          
          {/* Student Routes */}
          <Route
            path="/student/dashboard"
            element={
              <PrivateRoute role="student">
                <StudentDashboard />
              </PrivateRoute>
            }
          />
          <Route
            path="/student/tests"
            element={
              <PrivateRoute role="student">
                <AvailableTests />
              </PrivateRoute>
            }
          />
          <Route
            path="/student/tests/:id/take"
            element={
              <PrivateRoute role="student">
                <TakeTest />
              </PrivateRoute>
            }
          />
          <Route
            path="/student/results"
            element={
              <PrivateRoute role="student">
                <MyResults />
              </PrivateRoute>
            }
          />
          <Route
            path="/student/results/:id"
            element={
              <PrivateRoute role="student">
                <ResultDetail />
              </PrivateRoute>
            }
          />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
