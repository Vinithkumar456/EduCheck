import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import Navbar from '../../components/Navbar';

const MyResults = () => {
  const [attempts, setAttempts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAttempts();
  }, []);

  const fetchAttempts = async () => {
    try {
      const { data } = await axios.get('/api/student/attempts');
      setAttempts(data);
    } catch (error) {
      console.error('Error fetching attempts:', error);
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
    (a) => a.status === 'evaluated' || a.status === 'completed' || a.status === 'flagged'
  );

  const avgScore =
    completedAttempts.length > 0
      ? completedAttempts.reduce((sum, a) => sum + a.percentage, 0) / completedAttempts.length
      : 0;

  const avgProctoringScore =
    completedAttempts.length > 0
      ? completedAttempts.reduce((sum, a) => sum + a.proctoringScore, 0) /
        completedAttempts.length
      : 100;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <h1 className="text-3xl font-bold text-gray-900 mb-8">My Results</h1>

          {completedAttempts.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <StatCard
                title="Tests Completed"
                value={completedAttempts.length}
                icon="✅"
                color="blue"
              />
              <StatCard
                title="Average Score"
                value={`${avgScore.toFixed(1)}%`}
                icon="📊"
                color="green"
              />
              <StatCard
                title="Avg Proctoring"
                value={`${avgProctoringScore.toFixed(0)}/100`}
                icon="👁️"
                color="purple"
              />
            </div>
          )}

          {completedAttempts.length === 0 ? (
            <div className="bg-white shadow rounded-lg p-12 text-center">
              <div className="text-6xl mb-4">📊</div>
              <h2 className="text-2xl font-semibold text-gray-900 mb-2">No results yet</h2>
              <p className="text-gray-600 mb-6">Take a test to see your results here</p>
              <Link
                to="/student/tests"
                className="inline-block bg-primary-600 hover:bg-primary-700 text-white px-6 py-3 rounded-md font-medium transition"
              >
                View Available Tests
              </Link>
            </div>
          ) : (
            <div className="space-y-6">
              {completedAttempts.map((attempt) => {
                // Skip if test was deleted
                if (!attempt.test) return null;
                
                return (
                <div
                  key={attempt._id}
                  className="bg-white shadow-lg rounded-lg overflow-hidden hover:shadow-xl transition"
                >
                  <div className="p-6">
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-2">
                          <h2 className="text-2xl font-bold text-gray-900">
                            {attempt.test.title}
                          </h2>
                          <span
                            className={`px-3 py-1 text-sm font-medium rounded-full ${
                              attempt.status === 'evaluated'
                                ? 'bg-green-100 text-green-800'
                                : attempt.status === 'flagged'
                                ? 'bg-red-100 text-red-800'
                                : 'bg-blue-100 text-blue-800'
                            }`}
                          >
                            {attempt.status}
                          </span>
                        </div>
                        <p className="text-gray-600 mb-4">{attempt.test.description}</p>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                          <div>
                            <div className="text-sm text-gray-500">Score</div>
                            <div className="text-lg font-bold text-gray-900">
                              {attempt.totalScore.toFixed(1)} / {attempt.maxScore}
                            </div>
                          </div>
                          <div>
                            <div className="text-sm text-gray-500">Percentage</div>
                            <div
                              className={`text-lg font-bold ${
                                attempt.percentage >= 70
                                  ? 'text-green-600'
                                  : attempt.percentage >= 50
                                  ? 'text-yellow-600'
                                  : 'text-red-600'
                              }`}
                            >
                              {attempt.percentage.toFixed(1)}%
                            </div>
                          </div>
                          <div>
                            <div className="text-sm text-gray-500">Proctoring Score</div>
                            <div
                              className={`text-lg font-bold ${
                                attempt.proctoringScore >= 80
                                  ? 'text-green-600'
                                  : attempt.proctoringScore >= 50
                                  ? 'text-yellow-600'
                                  : 'text-red-600'
                              }`}
                            >
                              {attempt.proctoringScore}/100
                            </div>
                          </div>
                          <div>
                            <div className="text-sm text-gray-500">Submitted</div>
                            <div className="text-sm font-medium text-gray-900">
                              {new Date(attempt.endTime).toLocaleDateString()}
                            </div>
                          </div>
                        </div>

                        {/* Score Bar */}
                        <div className="mb-4">
                          <div className="flex justify-between text-sm text-gray-600 mb-1">
                            <span>Performance</span>
                            <span>{attempt.percentage.toFixed(1)}%</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-3">
                            <div
                              className={`h-3 rounded-full transition-all ${
                                attempt.percentage >= 70
                                  ? 'bg-green-500'
                                  : attempt.percentage >= 50
                                  ? 'bg-yellow-500'
                                  : 'bg-red-500'
                              }`}
                              style={{ width: `${attempt.percentage}%` }}
                            ></div>
                          </div>
                        </div>

                        {attempt.irtAbility && (
                          <div className="text-sm text-gray-600 mb-2">
                            <span className="font-medium">IRT Ability Estimate:</span>{' '}
                            {attempt.irtAbility.toFixed(2)}
                          </div>
                        )}

                        {attempt.status === 'flagged' && (
                          <div className="p-3 bg-red-50 border border-red-200 rounded-md mb-4">
                            <p className="text-sm text-red-800">
                              ⚠️ This attempt has been flagged due to proctoring violations.
                            </p>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex justify-end space-x-3">
                      <Link
                        to={`/student/results/${attempt._id}`}
                        className="bg-primary-600 hover:bg-primary-700 text-white px-6 py-2 rounded-md text-sm font-medium transition"
                      >
                        View Detailed Results
                      </Link>
                    </div>
                  </div>
                </div>
                );
              })}
            </div>
          )}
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

export default MyResults;
