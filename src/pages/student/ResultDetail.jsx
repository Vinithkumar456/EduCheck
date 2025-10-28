import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import Navbar from '../../components/Navbar';
import Leaderboard from '../../components/Leaderboard';
import { useAuth } from '../../context/AuthContext';

const ResultDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [attempt, setAttempt] = useState(null);
  const [feedback, setFeedback] = useState('');
  const [loadingFeedback, setLoadingFeedback] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showLeaderboard, setShowLeaderboard] = useState(false);

  useEffect(() => {
    fetchAttempt();
  }, [id]);

  const fetchAttempt = async () => {
    try {
      const { data } = await axios.get(`/api/student/attempts/${id}`);
      setAttempt(data);
      if (data.feedback) {
        setFeedback(data.feedback);
      }
    } catch (error) {
      console.error('Error fetching attempt:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateFeedback = async () => {
    setLoadingFeedback(true);
    try {
      const { data } = await axios.get(`/api/student/attempts/${id}/feedback`);
      setFeedback(data.feedback);
    } catch (error) {
      console.error('Error generating feedback:', error);
      alert(error.response?.data?.message || 'Failed to generate feedback');
    } finally {
      setLoadingFeedback(false);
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

  if (!attempt) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">Result not found</p>
            <Link
              to="/student/results"
              className="text-primary-600 hover:text-primary-700 mt-4 inline-block"
            >
              Back to Results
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
          <div className="mb-6 flex items-center justify-between">
            <Link
              to="/student/results"
              className="text-primary-600 hover:text-primary-700 text-sm font-medium"
            >
              ← Back to Results
            </Link>
            <button
              onClick={() => setShowLeaderboard(!showLeaderboard)}
              className="bg-gradient-to-r from-yellow-400 to-orange-500 hover:from-yellow-500 hover:to-orange-600 text-white px-6 py-2 rounded-lg font-medium transition shadow-lg"
            >
              {showLeaderboard ? '📊 Hide Leaderboard' : '🏆 View Leaderboard'}
            </button>
          </div>

          {/* Summary Card */}
          <div className="bg-white shadow-lg rounded-lg p-6 mb-6">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-2">{attempt.test.title}</h1>
                <p className="text-gray-600">{attempt.test.description}</p>
              </div>
              <span
                className={`px-4 py-2 text-sm font-medium rounded-full ${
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

            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-6">
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <div className="text-3xl font-bold text-gray-900">
                  {attempt.totalScore.toFixed(1)}
                </div>
                <div className="text-sm text-gray-500">Score / {attempt.maxScore}</div>
              </div>
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <div
                  className={`text-3xl font-bold ${
                    attempt.percentage >= 70
                      ? 'text-green-600'
                      : attempt.percentage >= 50
                      ? 'text-yellow-600'
                      : 'text-red-600'
                  }`}
                >
                  {attempt.percentage.toFixed(1)}%
                </div>
                <div className="text-sm text-gray-500">Percentage</div>
              </div>
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <div
                  className={`text-3xl font-bold ${
                    attempt.proctoringScore >= 80
                      ? 'text-green-600'
                      : attempt.proctoringScore >= 50
                      ? 'text-yellow-600'
                      : 'text-red-600'
                  }`}
                >
                  {attempt.proctoringScore}
                </div>
                <div className="text-sm text-gray-500">Proctoring / 100</div>
              </div>
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <div className="text-3xl font-bold text-gray-900">
                  {attempt.tabSwitches || 0}
                </div>
                <div className="text-sm text-gray-500">Tab Switches</div>
              </div>
            </div>

            {attempt.irtAbility && (
              <div className="p-4 bg-blue-50 rounded-lg">
                <div className="text-sm text-gray-700">
                  <span className="font-semibold">IRT Ability Estimate:</span>{' '}
                  {attempt.irtAbility.toFixed(2)}
                  <span className="ml-2 text-gray-500">
                    (Higher values indicate better performance on MCQ questions)
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* AI Feedback */}
          <div className="bg-white shadow-lg rounded-lg p-6 mb-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold">AI-Powered Feedback</h2>
              {!feedback && (
                <button
                  onClick={generateFeedback}
                  disabled={loadingFeedback}
                  className="bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-md text-sm font-medium transition disabled:opacity-50"
                >
                  {loadingFeedback ? 'Generating...' : 'Generate Feedback'}
                </button>
              )}
            </div>
            {feedback ? (
              <div className="prose max-w-none">
                <div className="whitespace-pre-wrap text-gray-700">{feedback}</div>
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <p>Click "Generate Feedback" to get AI-powered insights on your performance</p>
              </div>
            )}
          </div>

          {/* Question-wise Results */}
          <div className="bg-white shadow-lg rounded-lg p-6 mb-6">
            <h2 className="text-xl font-semibold mb-4">Question-wise Results</h2>
            <div className="space-y-6">
              {attempt.test.questions.map((question, index) => {
                const answer = attempt.answers[index];
                if (!answer) return null;

                const scorePercentage = (answer.score / answer.maxScore) * 100;

                return (
                  <div key={index} className="border border-gray-200 rounded-lg p-5">
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-2">
                          <span className="font-semibold text-lg">Question {index + 1}</span>
                          <span className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded">
                            {question.type.toUpperCase()}
                          </span>
                          {answer.evaluationMethod && (
                            <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded">
                              {answer.evaluationMethod}
                            </span>
                          )}
                        </div>
                        <p className="text-gray-700 mb-3">{question.question}</p>
                      </div>
                      <div className="text-right ml-4">
                        <div
                          className={`text-2xl font-bold ${
                            scorePercentage >= 70
                              ? 'text-green-600'
                              : scorePercentage >= 50
                              ? 'text-yellow-600'
                              : 'text-red-600'
                          }`}
                        >
                          {answer.score.toFixed(1)} / {answer.maxScore}
                        </div>
                        <div className="text-sm text-gray-500">
                          {scorePercentage.toFixed(0)}%
                        </div>
                      </div>
                    </div>

                    {/* Score Bar */}
                    <div className="mb-3">
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className={`h-2 rounded-full ${
                            scorePercentage >= 70
                              ? 'bg-green-500'
                              : scorePercentage >= 50
                              ? 'bg-yellow-500'
                              : 'bg-red-500'
                          }`}
                          style={{ width: `${scorePercentage}%` }}
                        ></div>
                      </div>
                    </div>

                    {/* Your Answer */}
                    <div className="mb-3">
                      <div className="text-sm font-medium text-gray-700 mb-1">Your Answer:</div>
                      {question.type === 'mcq' ? (
                        <div className="text-gray-900">
                          {question.options[answer.answer] || 'Not answered'}
                        </div>
                      ) : (
                        <div className="bg-gray-50 p-3 rounded-md">
                          <pre className="whitespace-pre-wrap text-sm text-gray-900 font-mono">
                            {answer.answer || 'Not answered'}
                          </pre>
                        </div>
                      )}
                    </div>

                    {/* Feedback */}
                    {answer.feedback && (
                      <div className="p-3 bg-blue-50 rounded-md">
                        <div className="text-sm font-medium text-blue-900 mb-1">Feedback:</div>
                        <div className="text-sm text-blue-800 whitespace-pre-wrap">
                          {answer.feedback}
                        </div>
                      </div>
                    )}

                    {/* Time Taken */}
                    {answer.timeTaken && (
                      <div className="mt-2 text-xs text-gray-500">
                        Time taken: {Math.floor(answer.timeTaken / 60)}m {answer.timeTaken % 60}s
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Proctoring Report */}
          {attempt.proctoringData && attempt.proctoringData.violations && attempt.proctoringData.violations.length > 0 && (
            <div className="bg-white shadow-lg rounded-lg p-6">
              <h2 className="text-xl font-semibold mb-4">Proctoring Report</h2>
              <div className="mb-4 flex gap-4 text-sm">
                <div className="bg-gray-100 px-4 py-2 rounded">
                  <span className="text-gray-600">Total Violations:</span>
                  <span className="ml-2 font-semibold">{attempt.proctoringData.violations.length}</span>
                </div>
                <div className="bg-gray-100 px-4 py-2 rounded">
                  <span className="text-gray-600">Tab Switches:</span>
                  <span className="ml-2 font-semibold">{attempt.proctoringData.tabSwitches || 0}</span>
                </div>
              </div>
              <div className="space-y-3">
                {attempt.proctoringData.violations.map((event, index) => (
                  <div
                    key={index}
                    className={`p-3 rounded-md border ${
                      event.severity === 'high'
                        ? 'bg-red-50 border-red-200'
                        : event.severity === 'medium'
                        ? 'bg-yellow-50 border-yellow-200'
                        : 'bg-blue-50 border-blue-200'
                    }`}
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-1">
                          <span
                            className={`px-2 py-1 text-xs font-medium rounded ${
                              event.severity === 'high'
                                ? 'bg-red-100 text-red-800'
                                : event.severity === 'medium'
                                ? 'bg-yellow-100 text-yellow-800'
                                : 'bg-blue-100 text-blue-800'
                            }`}
                          >
                            {event.severity?.toUpperCase() || 'UNKNOWN'}
                          </span>
                          <span className="text-sm font-medium text-gray-700">
                            {event.eventType ? event.eventType.replace(/-/g, ' ').toUpperCase() : 'VIOLATION'}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600">{event.details || 'No details available'}</p>
                      </div>
                      <div className="text-xs text-gray-500 ml-4">
                        {event.timestamp ? new Date(event.timestamp).toLocaleTimeString() : 'N/A'}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Leaderboard Section */}
          {showLeaderboard && (
            <div className="mt-8">
              <Leaderboard testId={attempt.test._id} currentUserId={user._id} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ResultDetail;
