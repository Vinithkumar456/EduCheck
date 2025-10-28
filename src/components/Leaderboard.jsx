import React, { useState, useEffect } from 'react';
import axios from 'axios';

const Leaderboard = ({ testId, currentUserId }) => {
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // all, top10, myRank

  useEffect(() => {
    fetchLeaderboard();
    // Refresh every 30 seconds for real-time updates
    const interval = setInterval(fetchLeaderboard, 30000);
    return () => clearInterval(interval);
  }, [testId, filter]);

  const fetchLeaderboard = async () => {
    try {
      const { data } = await axios.get(`/api/student/tests/${testId}/leaderboard`, {
        params: { filter }
      });
      setLeaderboard(data);
    } catch (error) {
      console.error('Error fetching leaderboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const getRankBadge = (rank) => {
    if (rank === 1) return '🥇';
    if (rank === 2) return '🥈';
    if (rank === 3) return '🥉';
    return `#${rank}`;
  };

  const getAbilityColor = (ability) => {
    if (ability >= 2) return 'text-green-600 font-bold';
    if (ability >= 1) return 'text-green-500';
    if (ability >= 0) return 'text-yellow-600';
    if (ability >= -1) return 'text-orange-500';
    return 'text-red-500';
  };

  const getProgressColor = (percentage) => {
    if (percentage >= 80) return 'bg-green-500';
    if (percentage >= 60) return 'bg-blue-500';
    if (percentage >= 40) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">🏆 Leaderboard</h2>
          <p className="text-sm text-gray-500 mt-1">Real-time rankings • Updates every 30s</p>
        </div>
        
        {/* Filter Buttons */}
        <div className="flex space-x-2">
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
              filter === 'all'
                ? 'bg-primary-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            All
          </button>
          <button
            onClick={() => setFilter('top10')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
              filter === 'top10'
                ? 'bg-primary-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Top 10
          </button>
          <button
            onClick={() => setFilter('myRank')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
              filter === 'myRank'
                ? 'bg-primary-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            My Rank
          </button>
        </div>
      </div>

      {/* Leaderboard Table */}
      <div className="overflow-x-auto">
        <table className="min-w-full">
          <thead>
            <tr className="border-b-2 border-gray-200">
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Rank
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Student
              </th>
              <th className="px-4 py-3 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Score
              </th>
              <th className="px-4 py-3 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider">
                IRT Ability
              </th>
              <th className="px-4 py-3 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Progress
              </th>
              <th className="px-4 py-3 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Status
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {leaderboard.map((entry, index) => {
              const isCurrentUser = entry.studentId === currentUserId;
              const percentage = (entry.totalScore / entry.maxScore) * 100;
              
              return (
                <tr
                  key={entry._id}
                  className={`transition hover:bg-gray-50 ${
                    isCurrentUser ? 'bg-blue-50 border-l-4 border-blue-500' : ''
                  }`}
                >
                  {/* Rank */}
                  <td className="px-4 py-4 whitespace-nowrap">
                    <span className="text-2xl">{getRankBadge(entry.rank)}</span>
                  </td>

                  {/* Student Name */}
                  <td className="px-4 py-4">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-10 w-10 bg-gradient-to-br from-primary-400 to-primary-600 rounded-full flex items-center justify-center text-white font-bold">
                        {entry.studentName.charAt(0).toUpperCase()}
                      </div>
                      <div className="ml-3">
                        <div className="text-sm font-medium text-gray-900">
                          {entry.studentName}
                          {isCurrentUser && (
                            <span className="ml-2 px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded-full">
                              You
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-gray-500">{entry.studentEmail}</div>
                      </div>
                    </div>
                  </td>

                  {/* Score */}
                  <td className="px-4 py-4 text-center">
                    <div className="text-lg font-bold text-gray-900">
                      {entry.totalScore.toFixed(1)}/{entry.maxScore.toFixed(1)}
                    </div>
                    <div className="text-xs text-gray-500">{percentage.toFixed(1)}%</div>
                  </td>

                  {/* IRT Ability */}
                  <td className="px-4 py-4 text-center">
                    <div className={`text-lg font-bold ${getAbilityColor(entry.irtAbility)}`}>
                      {entry.irtAbility?.toFixed(2) || 'N/A'}
                    </div>
                    <div className="text-xs text-gray-500">θ (theta)</div>
                  </td>

                  {/* Progress Bar */}
                  <td className="px-4 py-4">
                    <div className="w-32 mx-auto">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-medium text-gray-700">
                          {percentage.toFixed(0)}%
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className={`h-2 rounded-full transition-all duration-500 ${getProgressColor(percentage)}`}
                          style={{ width: `${Math.min(percentage, 100)}%` }}
                        ></div>
                      </div>
                    </div>
                  </td>

                  {/* Status */}
                  <td className="px-4 py-4 text-center">
                    <span
                      className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        entry.status === 'evaluated'
                          ? 'bg-green-100 text-green-800'
                          : entry.status === 'flagged'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-yellow-100 text-yellow-800'
                      }`}
                    >
                      {entry.status === 'evaluated' && '✓ Evaluated'}
                      {entry.status === 'flagged' && '⚠ Flagged'}
                      {entry.status === 'submitted' && '⏳ Pending'}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Empty State */}
      {leaderboard.length === 0 && (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">📊</div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No Rankings Yet</h3>
          <p className="text-gray-500">
            Rankings will appear once students complete the test
          </p>
        </div>
      )}

      {/* Stats Footer */}
      {leaderboard.length > 0 && (
        <div className="mt-6 pt-6 border-t border-gray-200">
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <div className="text-2xl font-bold text-gray-900">{leaderboard.length}</div>
              <div className="text-xs text-gray-500">Total Students</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900">
                {(leaderboard.reduce((sum, e) => sum + (e.totalScore / e.maxScore) * 100, 0) / leaderboard.length).toFixed(1)}%
              </div>
              <div className="text-xs text-gray-500">Class Average</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900">
                {(leaderboard.reduce((sum, e) => sum + (e.irtAbility || 0), 0) / leaderboard.length).toFixed(2)}
              </div>
              <div className="text-xs text-gray-500">Avg Ability (θ)</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Leaderboard;
