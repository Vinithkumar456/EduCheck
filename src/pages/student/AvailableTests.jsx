import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import Navbar from '../../components/Navbar';

const AvailableTests = () => {
  const [tests, setTests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTests();
  }, []);

  const fetchTests = async () => {
    try {
      const { data } = await axios.get('/api/student/tests');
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

  const availableTests = tests.filter((t) => !t.hasAttempted);
  const attemptedTests = tests.filter((t) => t.hasAttempted);

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <h1 className="text-3xl font-bold text-gray-900 mb-8">Available Tests</h1>

          {availableTests.length === 0 && attemptedTests.length === 0 ? (
            <div className="bg-white shadow rounded-lg p-12 text-center">
              <div className="text-6xl mb-4">📝</div>
              <h2 className="text-2xl font-semibold text-gray-900 mb-2">No tests available</h2>
              <p className="text-gray-600">Check back later for new tests</p>
            </div>
          ) : (
            <>
              {availableTests.length > 0 && (
                <div className="mb-8">
                  <h2 className="text-xl font-semibold mb-4">Ready to Take</h2>
                  <div className="grid grid-cols-1 gap-6">
                    {availableTests.map((test) => (
                      <div
                        key={test._id}
                        className="bg-white shadow-lg rounded-lg overflow-hidden hover:shadow-xl transition"
                      >
                        <div className="p-6">
                          <div className="flex justify-between items-start mb-4">
                            <div className="flex-1">
                              <div className="flex items-center space-x-3 mb-2">
                                <h2 className="text-2xl font-bold text-gray-900">{test.title}</h2>
                                <span className="px-3 py-1 bg-green-100 text-green-800 text-sm font-medium rounded-full">
                                  Available
                                </span>
                              </div>
                              <p className="text-gray-600 mb-4">{test.description}</p>
                              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm mb-4">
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
                                  <span className="text-gray-500">Proctored:</span>
                                  <span className="ml-2 font-medium">
                                    {test.isProctored ? 'Yes' : 'No'}
                                  </span>
                                </div>
                              </div>
                              {test.teacher && (
                                <div className="text-sm text-gray-500 mb-2">
                                  <span className="font-medium">Teacher:</span> {test.teacher.name}
                                  {test.teacher.department && ` (${test.teacher.department})`}
                                </div>
                              )}
                              <div className="text-sm text-gray-500">
                                <div>Available until: {new Date(test.endDate).toLocaleString()}</div>
                              </div>
                              {test.isProctored && (
                                <div className="mt-3 p-3 bg-yellow-50 border border-yellow-200 rounded-md">
                                  <p className="text-sm text-yellow-800">
                                    ⚠️ This test is proctored. Make sure you have:
                                  </p>
                                  <ul className="text-xs text-yellow-700 mt-2 ml-4 list-disc">
                                    <li>A working webcam</li>
                                    <li>Good lighting</li>
                                    <li>A quiet environment</li>
                                    <li>Stable internet connection</li>
                                  </ul>
                                </div>
                              )}
                            </div>
                          </div>
                          <div className="flex justify-end">
                            <Link
                              to={`/student/tests/${test._id}/take`}
                              className="bg-primary-600 hover:bg-primary-700 text-white px-6 py-3 rounded-md text-sm font-medium transition"
                            >
                              Start Test →
                            </Link>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {attemptedTests.length > 0 && (
                <div>
                  <h2 className="text-xl font-semibold mb-4">Already Attempted</h2>
                  <div className="grid grid-cols-1 gap-6">
                    {attemptedTests.map((test) => (
                      <div
                        key={test._id}
                        className="bg-white shadow rounded-lg overflow-hidden opacity-75"
                      >
                        <div className="p-6">
                          <div className="flex justify-between items-start">
                            <div className="flex-1">
                              <div className="flex items-center space-x-3 mb-2">
                                <h2 className="text-xl font-bold text-gray-900">{test.title}</h2>
                                <span className="px-3 py-1 bg-gray-100 text-gray-800 text-sm font-medium rounded-full">
                                  {test.attemptStatus || 'Completed'}
                                </span>
                              </div>
                              <p className="text-gray-600 mb-2">{test.description}</p>
                              <div className="flex items-center space-x-4 text-sm text-gray-500">
                                <span>📝 {test.questions.length} questions</span>
                                <span>⏱️ {test.duration} minutes</span>
                                <span>💯 {test.totalPoints} points</span>
                              </div>
                            </div>
                            <Link
                              to="/student/results"
                              className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-md text-sm font-medium transition ml-4"
                            >
                              View Results
                            </Link>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default AvailableTests;
