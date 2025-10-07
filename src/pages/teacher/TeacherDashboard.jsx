import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import Navbar from '../../components/Navbar';

const TeacherDashboard = () => {
  const [tests, setTests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTests();
  }, []);

  const fetchTests = async () => {
    try {
      const { data } = await axios.get('/api/teacher/tests');
      setTests(data);
    } catch (error) {
      console.error('Error fetching tests:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex items-center justify-center h-96">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <h1 className="text-3xl font-bold text-gray-900 mb-8">Teacher Dashboard</h1>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <StatCard title="Total Tests" value={tests.length} icon="📝" color="blue" />
            <StatCard
              title="Active Tests"
              value={tests.filter((t) => new Date(t.endDate) > new Date()).length}
              icon="✅"
              color="green"
            />
            <StatCard
              title="Completed Tests"
              value={tests.filter((t) => new Date(t.endDate) < new Date()).length}
              icon="🏁"
              color="purple"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <ActionCard
              title="Create New Test"
              description="Design a new test with MCQ, coding, and essay questions"
              link="/teacher/tests/create"
              icon="➕"
              color="primary"
            />
            <ActionCard
              title="My Tests"
              description="View and manage all your created tests"
              link="/teacher/tests"
              icon="📋"
              color="blue"
            />
            <ActionCard
              title="View Results"
              description="Check student performance and analytics"
              link="/teacher/tests"
              icon="📊"
              color="green"
            />
          </div>

          <div className="bg-white shadow rounded-lg p-6">
            <h2 className="text-xl font-semibold mb-4">Recent Tests</h2>
            {tests.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <p>No tests created yet</p>
                <Link
                  to="/teacher/tests/create"
                  className="text-primary-600 hover:text-primary-700 font-medium mt-2 inline-block"
                >
                  Create your first test →
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {tests.slice(0, 5).map((test) => (
                  <div
                    key={test._id}
                    className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="text-lg font-medium text-gray-900">{test.title}</h3>
                        <p className="text-sm text-gray-500 mt-1">{test.description}</p>
                        <div className="mt-2 flex items-center space-x-4 text-sm text-gray-500">
                          <span>📝 {test.questions.length} questions</span>
                          <span>⏱️ {test.duration} minutes</span>
                          <span>💯 {test.totalPoints} points</span>
                        </div>
                      </div>
                      <Link
                        to={`/teacher/tests/${test._id}/results`}
                        className="bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-md text-sm font-medium transition"
                      >
                        View Results
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ title, value, icon, color }) => {
  const colorClasses = {
    blue: 'bg-blue-500',
    green: 'bg-green-500',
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

const ActionCard = ({ title, description, link, icon, color }) => {
  return (
    <Link to={link} className="block">
      <div className="bg-white overflow-hidden shadow-lg rounded-lg hover:shadow-xl transition-shadow duration-300 h-full">
        <div className="p-6">
          <div className="text-4xl mb-4">{icon}</div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">{title}</h3>
          <p className="text-gray-600">{description}</p>
          <div className="mt-4 text-primary-600 font-medium flex items-center">
            Go →
          </div>
        </div>
      </div>
    </Link>
  );
};

export default TeacherDashboard;
