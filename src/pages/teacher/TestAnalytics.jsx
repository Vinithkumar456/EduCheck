import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import Navbar from '../../components/Navbar';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Line, Bar, Doughnut, Scatter } from 'react-chartjs-2';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const TestAnalytics = () => {
  const { testId } = useParams();
  const [test, setTest] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('all'); // all, today, week, month

  useEffect(() => {
    fetchAnalytics();
    // Refresh every 60 seconds for real-time updates
    const interval = setInterval(fetchAnalytics, 60000);
    return () => clearInterval(interval);
  }, [testId, timeRange]);

  const fetchAnalytics = async () => {
    try {
      const [testRes, analyticsRes] = await Promise.all([
        axios.get(`/api/teacher/tests/${testId}`),
        axios.get(`/api/teacher/tests/${testId}/analytics`, {
          params: { timeRange }
        })
      ]);
      setTest(testRes.data);
      setAnalytics(analyticsRes.data);
    } catch (error) {
      console.error('Error fetching analytics:', error);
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

  if (!analytics) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900">No analytics data available</h2>
          </div>
        </div>
      </div>
    );
  }

  // Overall Score Distribution Chart
  const scoreDistributionData = {
    labels: analytics.scoreDistribution.map(d => `${d.range}%`),
    datasets: [
      {
        label: 'Number of Students',
        data: analytics.scoreDistribution.map(d => d.count),
        backgroundColor: 'rgba(59, 130, 246, 0.6)',
        borderColor: 'rgba(59, 130, 246, 1)',
        borderWidth: 2,
      },
    ],
  };

  // IRT Ability Distribution Chart Data
  const abilityDistributionData = {
    labels: analytics.abilityDistribution.map(d => d.range),
    datasets: [
      {
        label: 'Number of Students',
        data: analytics.abilityDistribution.map(d => d.count),
        backgroundColor: [
          'rgba(239, 68, 68, 0.6)',
          'rgba(249, 115, 22, 0.6)',
          'rgba(234, 179, 8, 0.6)',
          'rgba(34, 197, 94, 0.6)',
          'rgba(59, 130, 246, 0.6)',
        ],
        borderColor: [
          'rgba(239, 68, 68, 1)',
          'rgba(249, 115, 22, 1)',
          'rgba(234, 179, 8, 1)',
          'rgba(34, 197, 94, 1)',
          'rgba(59, 130, 246, 1)',
        ],
        borderWidth: 2,
      },
    ],
  };

  // Question Type Distribution
  const questionTypeData = {
    labels: ['MCQ', 'Coding', 'Essay'],
    datasets: [
      {
        label: 'Number of Questions',
        data: [
          analytics.questionStats.filter(q => q.type === 'mcq').length,
          analytics.questionStats.filter(q => q.type === 'coding').length,
          analytics.questionStats.filter(q => q.type === 'essay').length,
        ],
        backgroundColor: [
          'rgba(59, 130, 246, 0.6)',
          'rgba(168, 85, 247, 0.6)',
          'rgba(249, 115, 22, 0.6)',
        ],
        borderColor: [
          'rgba(59, 130, 246, 1)',
          'rgba(168, 85, 247, 1)',
          'rgba(249, 115, 22, 1)',
        ],
        borderWidth: 2,
      },
    ],
  };

  // Average Score by Question Type
  const scoreByTypeData = {
    labels: ['MCQ', 'Coding', 'Essay'],
    datasets: [
      {
        label: 'Average Score %',
        data: [
          analytics.avgScoreByType?.mcq || 0,
          analytics.avgScoreByType?.coding || 0,
          analytics.avgScoreByType?.essay || 0,
        ],
        backgroundColor: [
          'rgba(59, 130, 246, 0.6)',
          'rgba(168, 85, 247, 0.6)',
          'rgba(249, 115, 22, 0.6)',
        ],
        borderColor: [
          'rgba(59, 130, 246, 1)',
          'rgba(168, 85, 247, 1)',
          'rgba(249, 115, 22, 1)',
        ],
        borderWidth: 2,
      },
    ],
  };

  // Performance Comparison by Question Type
  const performanceComparisonData = {
    labels: analytics.questionStats.map((q, i) => `Q${i + 1} (${q.type.toUpperCase()})`),
    datasets: [
      {
        label: 'Average Score %',
        data: analytics.questionStats.map(q => q.avgScorePercentage || 0),
        backgroundColor: analytics.questionStats.map(q => 
          q.type === 'mcq' ? 'rgba(59, 130, 246, 0.6)' :
          q.type === 'coding' ? 'rgba(168, 85, 247, 0.6)' :
          'rgba(249, 115, 22, 0.6)'
        ),
        borderColor: analytics.questionStats.map(q => 
          q.type === 'mcq' ? 'rgba(59, 130, 246, 1)' :
          q.type === 'coding' ? 'rgba(168, 85, 247, 1)' :
          'rgba(249, 115, 22, 1)'
        ),
        borderWidth: 2,
      },
    ],
  };

  // Status Distribution
  const statusData = {
    labels: ['Evaluated', 'Flagged', 'Pending'],
    datasets: [
      {
        data: [
          analytics.statusCounts.evaluated || 0,
          analytics.statusCounts.flagged || 0,
          analytics.statusCounts.pending || 0,
        ],
        backgroundColor: [
          'rgba(34, 197, 94, 0.6)',
          'rgba(239, 68, 68, 0.6)',
          'rgba(234, 179, 8, 0.6)',
        ],
        borderColor: [
          'rgba(34, 197, 94, 1)',
          'rgba(239, 68, 68, 1)',
          'rgba(234, 179, 8, 1)',
        ],
        borderWidth: 2,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
      },
    },
    scales: {
      y: {
        beginAtZero: true,
      },
    },
  };

  const multiAxisOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
      },
    },
    scales: {
      y: {
        type: 'linear',
        display: true,
        position: 'left',
        title: {
          display: true,
          text: 'Difficulty',
        },
      },
      y1: {
        type: 'linear',
        display: true,
        position: 'right',
        title: {
          display: true,
          text: 'Discrimination',
        },
        grid: {
          drawOnChartArea: false,
        },
      },
    },
  };

  const scatterOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        callbacks: {
          label: (context) => {
            return `Time: ${context.parsed.x.toFixed(1)}min, Score: ${context.parsed.y.toFixed(1)}%`;
          },
        },
      },
    },
    scales: {
      x: {
        title: {
          display: true,
          text: 'Time Taken (minutes)',
        },
      },
      y: {
        title: {
          display: true,
          text: 'Score (%)',
        },
        min: 0,
        max: 100,
      },
    },
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">📊 Test Analytics</h1>
              <p className="text-gray-600 mt-2">{test?.title}</p>
              <p className="text-sm text-gray-500 mt-1">
                Real-time analytics • Updates every 60s
              </p>
            </div>
            
            {/* Time Range Filter */}
            <div className="flex space-x-2">
              {['all', 'today', 'week', 'month'].map((range) => (
                <button
                  key={range}
                  onClick={() => setTimeRange(range)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                    timeRange === range
                      ? 'bg-primary-600 text-white'
                      : 'bg-white text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  {range.charAt(0).toUpperCase() + range.slice(1)}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg shadow-lg p-6 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-100 text-sm">Total Students</p>
                <p className="text-3xl font-bold mt-2">{analytics.totalStudents}</p>
              </div>
              <div className="text-5xl opacity-50">👥</div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-lg shadow-lg p-6 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-green-100 text-sm">Average Score</p>
                <p className="text-3xl font-bold mt-2">{analytics.averageScore.toFixed(1)}%</p>
              </div>
              <div className="text-5xl opacity-50">📈</div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg shadow-lg p-6 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-100 text-sm">Avg Ability (θ)</p>
                <p className="text-3xl font-bold mt-2">{analytics.averageAbility.toFixed(2)}</p>
              </div>
              <div className="text-5xl opacity-50">🎯</div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg shadow-lg p-6 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-orange-100 text-sm">Flagged</p>
                <p className="text-3xl font-bold mt-2">{analytics.statusCounts.flagged || 0}</p>
              </div>
              <div className="text-5xl opacity-50">⚠️</div>
            </div>
          </div>
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Overall Score Distribution */}
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">📊 Overall Score Distribution</h3>
            <p className="text-sm text-gray-600 mb-4">Distribution of student scores across all question types</p>
            <div className="h-80">
              <Bar data={scoreDistributionData} options={chartOptions} />
            </div>
          </div>

          {/* Question Type Distribution */}
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">📝 Question Type Distribution</h3>
            <p className="text-sm text-gray-600 mb-4">Number of MCQ, Coding, and Essay questions</p>
            <div className="h-80">
              <Doughnut data={questionTypeData} options={{ responsive: true, maintainAspectRatio: false }} />
            </div>
          </div>

          {/* Average Score by Question Type */}
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">🎯 Performance by Question Type</h3>
            <p className="text-sm text-gray-600 mb-4">Average scores for MCQ, Coding, and Essay questions</p>
            <div className="h-80">
              <Bar data={scoreByTypeData} options={chartOptions} />
            </div>
          </div>

          {/* IRT Ability Distribution (MCQ Only) */}
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">🧠 IRT Ability Distribution</h3>
            <p className="text-sm text-gray-600 mb-4">Student ability levels based on MCQ performance (θ)</p>
            <div className="h-80">
              <Doughnut data={abilityDistributionData} options={{ responsive: true, maintainAspectRatio: false }} />
            </div>
          </div>

          {/* Performance Comparison */}
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">📈 Question-wise Performance</h3>
            <p className="text-sm text-gray-600 mb-4">Average scores for each question (color-coded by type)</p>
            <div className="h-80">
              <Bar data={performanceComparisonData} options={chartOptions} />
            </div>
          </div>

          {/* Status Distribution */}
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">✅ Submission Status</h3>
            <p className="text-sm text-gray-600 mb-4">Evaluated, Flagged, and Pending submissions</p>
            <div className="h-80">
              <Doughnut data={statusData} options={{ responsive: true, maintainAspectRatio: false }} />
            </div>
          </div>
        </div>

        {/* Question Details Table */}
        <div className="mt-8 bg-white rounded-lg shadow-lg overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-bold text-gray-900">Question-wise Analysis</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Question
                  </th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Correct %
                  </th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Difficulty (b)
                  </th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Discrimination (a)
                  </th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Avg Time
                  </th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {analytics.questionStats.map((q, index) => (
                  <tr key={index} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">Question {index + 1}</div>
                      <div className="text-xs text-gray-500">{q.type.toUpperCase()}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <div className="text-sm font-bold text-gray-900">{q.correctPercentage.toFixed(1)}%</div>
                      <div className="text-xs text-gray-500">{q.correctCount}/{q.totalAttempts}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <span className={`text-sm font-bold ${
                        q.difficulty > 1 ? 'text-red-600' :
                        q.difficulty > 0 ? 'text-yellow-600' : 'text-green-600'
                      }`}>
                        {q.difficulty.toFixed(2)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <span className={`text-sm font-bold ${
                        q.discrimination > 1.5 ? 'text-green-600' :
                        q.discrimination > 1.0 ? 'text-blue-600' : 'text-gray-600'
                      }`}>
                        {q.discrimination.toFixed(2)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center text-sm text-gray-900">
                      {q.avgTime.toFixed(1)}s
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                        q.correctPercentage >= 70 ? 'bg-green-100 text-green-800' :
                        q.correctPercentage >= 40 ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {q.correctPercentage >= 70 ? 'Easy' :
                         q.correctPercentage >= 40 ? 'Medium' : 'Hard'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TestAnalytics;
