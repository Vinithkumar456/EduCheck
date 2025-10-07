import React, { useState, useEffect } from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import axios from 'axios';
import Navbar from '../../components/Navbar';
import StudentApprovals from './StudentApprovals';
import TeacherManagement from './TeacherManagement';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalStudents: 0,
    approvedStudents: 0,
    pendingStudents: 0,
    totalTeachers: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const { data } = await axios.get('/api/admin/stats');
      setStats(data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <Routes>
        <Route path="/" element={<DashboardHome stats={stats} loading={loading} />} />
        <Route path="/dashboard" element={<DashboardHome stats={stats} loading={loading} />} />
        <Route path="/students" element={<StudentApprovals onUpdate={fetchStats} />} />
        <Route path="/teachers" element={<TeacherManagement onUpdate={fetchStats} />} />
      </Routes>
    </div>
  );
};

const DashboardHome = ({ stats, loading }) => {
  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
      <div className="px-4 py-6 sm:px-0">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Admin Dashboard</h1>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            title="Total Students"
            value={stats.totalStudents}
            icon="👥"
            color="blue"
          />
          <StatCard
            title="Approved Students"
            value={stats.approvedStudents}
            icon="✅"
            color="green"
          />
          <StatCard
            title="Pending Approvals"
            value={stats.pendingStudents}
            icon="⏳"
            color="yellow"
          />
          <StatCard
            title="Total Teachers"
            value={stats.totalTeachers}
            icon="👨‍🏫"
            color="purple"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <ActionCard
            title="Student Approvals"
            description="Review and approve pending student registrations"
            link="/admin/students"
            icon="📋"
            badge={stats.pendingStudents > 0 ? stats.pendingStudents : null}
          />
          <ActionCard
            title="Teacher Management"
            description="Manage teacher accounts and registrations"
            link="/admin/teachers"
            icon="👨‍🏫"
          />
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ title, value, icon, color }) => {
  const colorClasses = {
    blue: 'bg-blue-500',
    green: 'bg-green-500',
    yellow: 'bg-yellow-500',
    purple: 'bg-purple-500',
  };

  return (
    <div className="bg-white overflow-hidden shadow-lg rounded-lg">
      <div className="p-5">
        <div className="flex items-center">
          <div className={`flex-shrink-0 ${colorClasses[color]} rounded-md p-3 text-2xl`}>
            {icon}
          </div>
          <div className="ml-5 w-0 flex-1">
            <dl>
              <dt className="text-sm font-medium text-gray-500 truncate">{title}</dt>
              <dd className="text-3xl font-semibold text-gray-900">{value}</dd>
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
};

const ActionCard = ({ title, description, link, icon, badge }) => {
  return (
    <Link to={link} className="block">
      <div className="bg-white overflow-hidden shadow-lg rounded-lg hover:shadow-xl transition-shadow duration-300">
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="text-4xl">{icon}</div>
            {badge && (
              <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-red-100 text-red-800">
                {badge} pending
              </span>
            )}
          </div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">{title}</h3>
          <p className="text-gray-600">{description}</p>
          <div className="mt-4 text-primary-600 font-medium flex items-center">
            Manage →
          </div>
        </div>
      </div>
    </Link>
  );
};

export default AdminDashboard;
