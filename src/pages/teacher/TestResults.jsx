import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import Navbar from '../../components/Navbar';

const TestResults = () => {
  const { id } = useParams();
  const [test, setTest] = useState(null);
  const [attempts, setAttempts] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    try {
      const [testRes, attemptsRes, statsRes] = await Promise.all([
        axios.get(`/api/teacher/tests/${id}`),
        axios.get(`/api/teacher/tests/${id}/attempts`),
        axios.get(`/api/teacher/tests/${id}/stats`),
      ]);
      setTest(testRes.data);
      setAttempts(attemptsRes.data);
      setStats(statsRes.data);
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

  if (!test) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">Test not found</p>
            <Link to="/teacher/tests" className="text-primary-600 hover:text-primary-700 mt-4 inline-block">
              Back to Tests
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <div className="mb-6">
            <Link
              to="/teacher/tests"
              className="text-primary-600 hover:text-primary-700 text-sm font-medium"
            >
              ← Back to Tests
            </Link>
          </div>

          <div className="bg-white shadow rounded-lg p-6 mb-6">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">{test.title}</h1>
            <p className="text-gray-600 mb-4">{test.description}</p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div>
                <span className="text-gray-500">Questions:</span>
                <span className="ml-2 font-medium">{test.questions.length}</span>
              </div>
              <div>
                <span className="text-gray-500">Duration:</span>
                <span className="ml-2 font-medium">{test.duration} min</span>
              </div>
              <div>
                <span className="text-gray-500">Total Points:</span>
                <span className="ml-2 font-medium">{test.totalPoints}</span>
              </div>
              <div>
                <span className="text-gray-500">Attempts:</span>
                <span className="ml-2 font-medium">{attempts.length}</span>
              </div>
            </div>
          </div>

          {stats && (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
              <StatCard
                title="Total Attempts"
                value={stats.totalAttempts}
                icon="📊"
                color="blue"
              />
              <StatCard
                title="Average Score"
                value={`${stats.averageScore.toFixed(1)}%`}
                icon="📈"
                color="green"
              />
              <StatCard
                title="Highest Score"
                value={`${stats.highestScore.toFixed(1)}%`}
                icon="🏆"
                color="yellow"
              />
              <StatCard
                title="Avg Proctoring"
                value={`${stats.averageProctoringScore.toFixed(0)}/100`}
                icon="👁️"
                color="purple"
              />
            </div>
          )}

          <div className="bg-white shadow rounded-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-xl font-semibold">Student Results</h2>
            </div>
            {attempts.length === 0 ? (
              <div className="p-12 text-center text-gray-500">
                No attempts yet
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Student
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Score
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Percentage
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Proctoring
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Submitted
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        IRT Ability
                      </th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {attempts.map((attempt) => (
                      <tr key={attempt._id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">
                            {attempt.student.name}
                          </div>
                          <div className="text-sm text-gray-500">{attempt.student.email}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {attempt.totalScore.toFixed(1)} / {attempt.maxScore}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <span className="text-sm font-medium text-gray-900">
                              {attempt.percentage.toFixed(1)}%
                            </span>
                            <div className="ml-2 w-16 bg-gray-200 rounded-full h-2">
                              <div
                                className={`h-2 rounded-full ${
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
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span
                            className={`px-2 py-1 text-xs font-medium rounded-full ${
                              attempt.proctoringScore >= 80
                                ? 'bg-green-100 text-green-800'
                                : attempt.proctoringScore >= 50
                                ? 'bg-yellow-100 text-yellow-800'
                                : 'bg-red-100 text-red-800'
                            }`}
                          >
                            {attempt.proctoringScore}/100
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span
                            className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                              attempt.status === 'evaluated'
                                ? 'bg-green-100 text-green-800'
                                : attempt.status === 'flagged'
                                ? 'bg-red-100 text-red-800'
                                : attempt.status === 'completed'
                                ? 'bg-blue-100 text-blue-800'
                                : 'bg-yellow-100 text-yellow-800'
                            }`}
                          >
                            {attempt.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {attempt.endTime
                            ? new Date(attempt.endTime).toLocaleString()
                            : 'In Progress'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {attempt.irtAbility ? attempt.irtAbility.toFixed(2) : 'N/A'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <Link
                            to={`/teacher/tests/${id}/attempts/${attempt._id}/review`}
                            className={`${
                              attempt.status === 'flagged'
                                ? 'text-red-600 hover:text-red-900 font-semibold'
                                : 'text-purple-600 hover:text-purple-900'
                            } mr-3`}
                          >
                            {attempt.status === 'flagged' ? '⚠️ Review (Flagged)' : '🔍 Review'}
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Question-wise Analysis */}
          <div className="bg-white shadow rounded-lg p-6 mt-6">
            <h2 className="text-xl font-semibold mb-4">Question-wise Analysis</h2>
            <div className="space-y-4">
              {test.questions.map((question, index) => {
                const questionAttempts = attempts.filter(
                  (a) => a.answers && a.answers[index]
                );
                const avgScore =
                  questionAttempts.length > 0
                    ? questionAttempts.reduce((sum, a) => sum + (a.answers[index]?.score || 0), 0) /
                      questionAttempts.length
                    : 0;
                const maxScore = question.points;

                return (
                  <div key={index} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-1">
                          <span className="font-medium">Q{index + 1}.</span>
                          <span className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded">
                            {question.type.toUpperCase()}
                          </span>
                        </div>
                        <p className="text-gray-700 text-sm">{question.question}</p>
                      </div>
                      <div className="text-right ml-4">
                        <div className="text-sm font-medium text-gray-900">
                          Avg: {avgScore.toFixed(1)} / {maxScore}
                        </div>
                        <div className="text-xs text-gray-500">
                          {questionAttempts.length} attempts
                        </div>
                      </div>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-primary-600 h-2 rounded-full"
                        style={{ width: `${(avgScore / maxScore) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>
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
              <dd className="text-2xl font-semibold text-gray-900">{value}</dd>
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TestResults;
