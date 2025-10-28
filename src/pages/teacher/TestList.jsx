import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import Navbar from '../../components/Navbar';

const TestList = () => {
  const [tests, setTests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingIRT, setUpdatingIRT] = useState(null); // Track which test is updating IRT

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

  const handleDelete = async (testId) => {
    if (!window.confirm('Are you sure you want to delete this test?')) {
      return;
    }
    try {
      await axios.delete(`/api/teacher/tests/${testId}`);
      fetchTests();
    } catch (error) {
      console.error('Error deleting test:', error);
      alert('Failed to delete test');
    }
  };

  const handleUpdateIRT = async (testId) => {
    // Prevent multiple simultaneous updates
    if (updatingIRT) {
      alert('Please wait for the current IRT update to complete');
      return;
    }
    
    try {
      setUpdatingIRT(testId);
      const response = await axios.post(`/api/teacher/tests/${testId}/update-irt`);
      
      // Show detailed success message
      const { studentsAnalyzed, studentsRescored } = response.data;
      alert(
        `IRT parameters updated successfully!\n\n` +
        `✓ Analyzed ${studentsAnalyzed} student responses\n` +
        `✓ Rescored ${studentsRescored} existing students with new parameters\n` +
        `✓ All students now have fair, calibrated scores`
      );
      fetchTests();
    } catch (error) {
      console.error('Error updating IRT:', error);
      const errorMsg = error.response?.data?.message || 'Failed to update IRT parameters';
      alert(errorMsg);
    } finally {
      setUpdatingIRT(null);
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
          <div className="flex justify-between items-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900">My Tests</h1>
            <Link
              to="/teacher/tests/create"
              className="bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-md text-sm font-medium transition"
            >
              + Create New Test
            </Link>
          </div>

          {tests.length === 0 ? (
            <div className="bg-white shadow rounded-lg p-12 text-center">
              <div className="text-6xl mb-4">📝</div>
              <h2 className="text-2xl font-semibold text-gray-900 mb-2">No tests yet</h2>
              <p className="text-gray-600 mb-6">Create your first test to get started</p>
              <Link
                to="/teacher/tests/create"
                className="inline-block bg-primary-600 hover:bg-primary-700 text-white px-6 py-3 rounded-md font-medium transition"
              >
                Create Test
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6">
              {tests.map((test) => {
                const now = new Date();
                const isActive = now >= new Date(test.startDate) && now <= new Date(test.endDate);
                const isUpcoming = now < new Date(test.startDate);
                const isCompleted = now > new Date(test.endDate);

                return (
                  <div
                    key={test._id}
                    className="bg-white shadow-lg rounded-lg overflow-hidden hover:shadow-xl transition"
                  >
                    <div className="p-6">
                      <div className="flex justify-between items-start mb-4">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-2">
                            <h2 className="text-2xl font-bold text-gray-900">{test.title}</h2>
                            {isActive && (
                              <span className="px-3 py-1 bg-green-100 text-green-800 text-sm font-medium rounded-full">
                                Active
                              </span>
                            )}
                            {isUpcoming && (
                              <span className="px-3 py-1 bg-blue-100 text-blue-800 text-sm font-medium rounded-full">
                                Upcoming
                              </span>
                            )}
                            {isCompleted && (
                              <span className="px-3 py-1 bg-gray-100 text-gray-800 text-sm font-medium rounded-full">
                                Completed
                              </span>
                            )}
                          </div>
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
                              <span className="text-gray-500">Proctored:</span>
                              <span className="ml-2 font-medium">
                                {test.isProctored ? 'Yes' : 'No'}
                              </span>
                            </div>
                          </div>
                          <div className="mt-4 text-sm text-gray-500">
                            <div>Start: {new Date(test.startDate).toLocaleString()}</div>
                            <div>End: {new Date(test.endDate).toLocaleString()}</div>
                          </div>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-3 mt-4">
                        <Link
                          to={`/teacher/tests/${test._id}/results`}
                          className="bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-md text-sm font-medium transition"
                        >
                          📊 View Results
                        </Link>
                        <Link
                          to={`/teacher/tests/${test._id}/analytics`}
                          className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-md text-sm font-medium transition"
                        >
                          📈 Analytics
                        </Link>
                        <button
                          onClick={() => handleUpdateIRT(test._id)}
                          disabled={updatingIRT !== null}
                          className={`px-4 py-2 rounded-md text-sm font-medium transition ${
                            updatingIRT === test._id
                              ? 'bg-blue-400 cursor-wait'
                              : updatingIRT
                              ? 'bg-gray-400 cursor-not-allowed'
                              : 'bg-blue-500 hover:bg-blue-600'
                          } text-white`}
                        >
                          {updatingIRT === test._id ? '⏳ Updating...' : '🔄 Update IRT'}
                        </button>
                        <button
                          onClick={() => handleDelete(test._id)}
                          className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-md text-sm font-medium transition"
                        >
                          🗑️ Delete
                        </button>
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

export default TestList;
