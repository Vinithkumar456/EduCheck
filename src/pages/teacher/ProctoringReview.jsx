import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import Navbar from '../../components/Navbar';

const ProctoringReview = () => {
  const { testId, attemptId } = useParams();
  const [attempt, setAttempt] = useState(null);
  const [test, setTest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(null);
  const [playingVideo, setPlayingVideo] = useState(null);

  useEffect(() => {
    fetchAttemptDetails();
  }, [attemptId]);

  const fetchAttemptDetails = async () => {
    try {
      const [attemptRes, testRes] = await Promise.all([
        axios.get(`/api/teacher/attempts/${attemptId}`),
        axios.get(`/api/teacher/tests/${testId}`)
      ]);
      setAttempt(attemptRes.data);
      setTest(testRes.data);
    } catch (error) {
      console.error('Error fetching attempt details:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async () => {
    if (!window.confirm('Approve this attempt? This will mark it as legitimate.')) return;
    
    try {
      await axios.post(`/api/teacher/attempts/${attemptId}/approve`);
      alert('Attempt approved successfully!');
      fetchAttemptDetails();
    } catch (error) {
      console.error('Error approving attempt:', error);
      alert('Failed to approve attempt');
    }
  };

  const handleReject = async () => {
    const reason = window.prompt('Reason for rejection:');
    if (!reason) return;
    
    try {
      await axios.post(`/api/teacher/attempts/${attemptId}/reject`, { reason });
      alert('Attempt rejected successfully!');
      fetchAttemptDetails();
    } catch (error) {
      console.error('Error rejecting attempt:', error);
      alert('Failed to reject attempt');
    }
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'high': return 'bg-red-100 text-red-800 border-red-300';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 'low': return 'bg-blue-100 text-blue-800 border-blue-300';
      default: return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  const getSeverityIcon = (severity) => {
    switch (severity) {
      case 'high': return '🚨';
      case 'medium': return '⚠️';
      case 'low': return 'ℹ️';
      default: return '📝';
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
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900">Attempt not found</h2>
          </div>
        </div>
      </div>
    );
  }

  const proctoringData = attempt.proctoringData || {};
  const violations = proctoringData.violations || [];
  const screenshots = proctoringData.screenshots || [];
  const tabSwitches = proctoringData.tabSwitches || 0;
  const faceDetectionLogs = proctoringData.faceDetectionLogs || [];
  const attentionLogs = proctoringData.attentionLogs || [];
  
  // Debug logging
  console.log('Proctoring Review Data:', {
    hasData: !!attempt.proctoringData,
    violations: violations.length,
    screenshots: screenshots.length,
    tabSwitches,
    proctoringScore: attempt.proctoringScore,
    status: attempt.status
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-3xl font-bold text-gray-900">Proctoring Review</h1>
                {attempt.status === 'flagged' ? (
                  <span className="px-3 py-1 bg-red-100 text-red-800 text-sm font-semibold rounded-full">
                    ⚠️ FLAGGED
                  </span>
                ) : (
                  <span className="px-3 py-1 bg-green-100 text-green-800 text-sm font-semibold rounded-full">
                    ✓ CLEAN
                  </span>
                )}
              </div>
              <p className="text-gray-600 mt-2">
                Test: {test?.title} • Student: {attempt.student?.name}
              </p>
            </div>
            
            {/* Action Buttons */}
            <div className="flex space-x-3">
              {attempt.status === 'flagged' ? (
                <>
                  <button
                    onClick={handleApprove}
                    className="px-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition flex items-center"
                  >
                    ✓ Approve (Mark as Clean)
                  </button>
                  <button
                    onClick={handleReject}
                    className="px-6 py-3 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition flex items-center"
                  >
                    ✗ Reject (Confirm Violation)
                  </button>
                </>
              ) : (
                <div className="text-sm text-gray-600 bg-gray-100 px-4 py-3 rounded-lg">
                  <p className="font-medium">✓ This attempt is not flagged</p>
                  <p className="text-xs mt-1">Review proctoring data below</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Status</p>
                <p className={`text-2xl font-bold mt-1 ${
                  attempt.status === 'flagged' ? 'text-red-600' : 'text-green-600'
                }`}>
                  {attempt.status === 'flagged' ? '⚠️ Flagged' : '✓ Clean'}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Violations</p>
                <p className="text-2xl font-bold mt-1 text-gray-900">{violations.length}</p>
              </div>
              <div className="text-3xl">🚨</div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Tab Switches</p>
                <p className="text-2xl font-bold mt-1 text-gray-900">{tabSwitches}</p>
              </div>
              <div className="text-3xl">🔄</div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Score</p>
                <p className="text-2xl font-bold mt-1 text-gray-900">
                  {attempt.totalScore?.toFixed(1)}/{attempt.maxScore?.toFixed(1)}
                </p>
              </div>
              <div className="text-3xl">📊</div>
            </div>
          </div>
        </div>

        {/* Violations Timeline */}
        {violations.length > 0 && (
          <div className="bg-white rounded-lg shadow mb-8">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-xl font-bold text-gray-900">🚨 Violations Timeline</h2>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                {violations.map((violation, index) => (
                  <div
                    key={index}
                    className={`border-l-4 rounded-lg p-4 ${getSeverityColor(violation.severity)}`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-start space-x-3">
                        <span className="text-2xl">{getSeverityIcon(violation.severity)}</span>
                        <div>
                          <h3 className="font-semibold text-lg">{violation.type}</h3>
                          <p className="text-sm mt-1">{violation.description}</p>
                          <p className="text-xs mt-2 opacity-75">
                            {new Date(violation.timestamp).toLocaleString()}
                          </p>
                        </div>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold uppercase ${
                        violation.severity === 'high' ? 'bg-red-200' :
                        violation.severity === 'medium' ? 'bg-yellow-200' : 'bg-blue-200'
                      }`}>
                        {violation.severity}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Screenshots Gallery */}
        {screenshots.length > 0 && (
          <div className="bg-white rounded-lg shadow mb-8">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-xl font-bold text-gray-900">📸 Screenshots ({screenshots.length})</h2>
              <p className="text-sm text-gray-600 mt-1">Captured during the test</p>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {screenshots.map((screenshot, index) => {
                  // Debug log
                  if (index === 0) {
                    console.log('First screenshot:', {
                      hasUrl: !!screenshot?.url,
                      urlLength: screenshot?.url?.length,
                      urlPrefix: screenshot?.url?.substring(0, 50),
                      hasTimestamp: !!screenshot?.timestamp
                    });
                  }
                  
                  return (
                    <div
                      key={index}
                      className="relative group cursor-pointer"
                      onClick={() => setSelectedImage(screenshot)}
                    >
                      {screenshot?.url ? (
                        <img
                          src={screenshot.url}
                          alt={`Screenshot ${index + 1}`}
                          className="w-full h-48 object-cover rounded-lg border-2 border-gray-200 group-hover:border-primary-500 transition"
                          onError={(e) => {
                            console.error(`Screenshot ${index + 1} failed to load`);
                            e.target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="200" height="200"%3E%3Crect fill="%23ddd" width="200" height="200"/%3E%3Ctext x="50%25" y="50%25" text-anchor="middle" fill="%23999"%3EImage Error%3C/text%3E%3C/svg%3E';
                          }}
                        />
                      ) : (
                        <div className="w-full h-48 bg-gray-200 rounded-lg flex items-center justify-center">
                          <span className="text-gray-500">No Image</span>
                        </div>
                      )}
                      <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 rounded-lg transition flex items-center justify-center">
                        <span className="text-white opacity-0 group-hover:opacity-100 text-2xl">🔍</span>
                      </div>
                      <div className="mt-2 text-xs text-gray-600 text-center">
                        {screenshot?.timestamp ? new Date(screenshot.timestamp).toLocaleTimeString() : 'No timestamp'}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Face Detection Logs */}
        {faceDetectionLogs.length > 0 && (
          <div className="bg-white rounded-lg shadow mb-8">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-xl font-bold text-gray-900">👤 Face Detection Logs</h2>
            </div>
            <div className="p-6">
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {faceDetectionLogs.map((log, index) => (
                  <div key={index} className="flex items-center justify-between py-2 border-b border-gray-100">
                    <div className="flex items-center space-x-3">
                      <span className={`text-2xl ${log.faceDetected ? '✅' : '❌'}`}>
                        {log.faceDetected ? '✅' : '❌'}
                      </span>
                      <span className="text-sm text-gray-700">
                        {log.faceDetected ? 'Face detected' : 'No face detected'}
                      </span>
                    </div>
                    <span className="text-xs text-gray-500">
                      {new Date(log.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Attention Monitoring Logs */}
        {attentionLogs.length > 0 && (
          <div className="bg-white rounded-lg shadow">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-xl font-bold text-gray-900">👁️ Attention Monitoring</h2>
            </div>
            <div className="p-6">
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {attentionLogs.map((log, index) => (
                  <div key={index} className="flex items-center justify-between py-2 border-b border-gray-100">
                    <div className="flex items-center space-x-3">
                      <span className={`text-2xl ${log.lookingAtScreen ? '👀' : '👁️'}`}>
                        {log.lookingAtScreen ? '👀' : '👁️'}
                      </span>
                      <span className="text-sm text-gray-700">
                        {log.lookingAtScreen ? 'Looking at screen' : 'Looking away'}
                      </span>
                    </div>
                    <span className="text-xs text-gray-500">
                      {new Date(log.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Image Modal */}
      {selectedImage && (
        <div
          className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4"
          onClick={() => setSelectedImage(null)}
        >
          <div className="relative max-w-6xl max-h-full">
            <button
              onClick={() => setSelectedImage(null)}
              className="absolute top-4 right-4 bg-white rounded-full p-2 hover:bg-gray-100 transition"
            >
              ✕
            </button>
            <img
              src={selectedImage.url}
              alt="Screenshot"
              className="max-w-full max-h-screen rounded-lg"
            />
            <div className="text-white text-center mt-4">
              {new Date(selectedImage.timestamp).toLocaleString()}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProctoringReview;
