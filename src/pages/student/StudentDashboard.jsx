import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import Navbar from '../../components/Navbar';

const StudentDashboard = () => {
  const [tests, setTests] = useState([]);
  const [attempts, setAttempts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [testsRes, attemptsRes] = await Promise.all([
        axios.get('/api/student/tests'),
        axios.get('/api/student/attempts'),
      ]);
      setTests(testsRes.data);
      setAttempts(attemptsRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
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

  const completedAttempts = attempts.filter(
    (a) => a.status === 'evaluated' || a.status === 'completed'
  );
  const avgScore =
    completedAttempts.length > 0
      ? completedAttempts.reduce((sum, a) => sum + a.percentage, 0) / completedAttempts.length
      : 0;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <h1 className="text-3xl font-bold text-gray-900 mb-8">Student Dashboard</h1>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <StatCard
              title="Available Tests"
              value={tests.filter((t) => !t.hasAttempted).length}
              icon="📝"
              color="blue"
            />
            <StatCard
              title="Tests Completed"
              value={completedAttempts.length}
              icon="✅"
              color="green"
            />
            <StatCard
              title="Average Score"
              value={`${avgScore.toFixed(1)}%`}
              icon="📊"
              color="purple"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <ActionCard
              title="Available Tests"
              description="View and take available tests"
              link="/student/tests"
              icon="📋"
              badge={tests.filter((t) => !t.hasAttempted).length}
            />
            <ActionCard
              title="My Results"
              description="View your test results and feedback"
              link="/student/results"
              icon="📊"
            />
          </div>

          {/* Recent Tests */}
          <div className="bg-white shadow rounded-lg p-6 mb-6">
            <h2 className="text-xl font-semibold mb-4">Available Tests</h2>
            {tests.filter((t) => !t.hasAttempted).length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <p>No available tests at the moment</p>
              </div>
            ) : (
              <div className="space-y-4">
                {tests
                  .filter((t) => !t.hasAttempted)
                  .slice(0, 3)
                  .map((test) => (
                    <div
                      key={test._id}
                      className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition"
                    >
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <h3 className="text-lg font-medium text-gray-900">{test.title}</h3>
                          <p className="text-sm text-gray-500 mt-1">{test.description}</p>
                          <div className="mt-2 flex items-center space-x-4 text-sm text-gray-500">
                            <span>📝 {test.questions.length} questions</span>
                            <span>⏱️ {test.duration} minutes</span>
                            <span>💯 {test.totalPoints} points</span>
                            {test.isProctored && <span>👁️ Proctored</span>}
                          </div>
                          <div className="mt-2 text-xs text-gray-400">
                            Available until: {new Date(test.endDate).toLocaleString()}
                          </div>
                        </div>
                        <Link
                          to={`/student/tests/${test._id}/take`}
                          className="bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-md text-sm font-medium transition ml-4"
                        >
                          Start Test
                        </Link>
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </div>

          {/* Recent Results */}
          <div className="bg-white shadow rounded-lg p-6">
            <h2 className="text-xl font-semibold mb-4">Recent Results</h2>
            {completedAttempts.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <p>No completed tests yet</p>
              </div>
            ) : (
              <div className="space-y-4">
                {completedAttempts.slice(0, 5).map((attempt) => {
                  // Skip if test was deleted
                  if (!attempt.test) return null;
                  
                  return (
                  <div
                    key={attempt._id}
                    className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition"
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <h3 className="text-lg font-medium text-gray-900">
                          {attempt.test.title}
                        </h3>
                        <div className="mt-2 flex items-center space-x-4">
                          <div className="text-sm">
                            <span className="text-gray-500">Score:</span>
                            <span className="ml-2 font-medium">
                              {attempt.totalScore.toFixed(1)} / {attempt.maxScore}
                            </span>
                          </div>
                          <div className="text-sm">
                            <span className="text-gray-500">Percentage:</span>
                            <span
                              className={`ml-2 font-medium ${
                                attempt.percentage >= 70
                                  ? 'text-green-600'
                                  : attempt.percentage >= 50
                                  ? 'text-yellow-600'
                                  : 'text-red-600'
                              }`}
                            >
                              {attempt.percentage.toFixed(1)}%
                            </span>
                          </div>
                          <div className="text-sm">
                            <span className="text-gray-500">Proctoring:</span>
                            <span className="ml-2 font-medium">
                              {attempt.proctoringScore}/100
                            </span>
                          </div>
                        </div>
                      </div>
                      <Link
                        to={`/student/results/${attempt._id}`}
                        className="bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-md text-sm font-medium transition ml-4"
                      >
                        View Details
                      </Link>
                    </div>
                  </div>
                  );
                })}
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

const ActionCard = ({ title, description, link, icon, badge }) => {
  return (
    <Link to={link} className="block">
      <div className="bg-white overflow-hidden shadow-lg rounded-lg hover:shadow-xl transition-shadow duration-300 h-full">
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="text-4xl">{icon}</div>
            {badge > 0 && (
              <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-primary-100 text-primary-800">
                {badge}
              </span>
            )}
          </div>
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

export default StudentDashboard;
