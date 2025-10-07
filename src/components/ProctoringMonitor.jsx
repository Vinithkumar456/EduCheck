import React, { useEffect, useRef, useState } from 'react';
import Webcam from 'react-webcam';

const ProctoringMonitor = ({ onViolation, isActive }) => {
  const webcamRef = useRef(null);
  const [faceDetected, setFaceDetected] = useState(true);
  const [attentionScore, setAttentionScore] = useState(100);
  const [violations, setViolations] = useState([]);

  useEffect(() => {
    if (!isActive) return;

    // Monitor tab visibility
    const handleVisibilityChange = () => {
      if (document.hidden) {
        logViolation('tab-switch', 'medium', 'Tab switched or window minimized');
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    // Simulate face detection (in production, use MediaPipe)
    const faceDetectionInterval = setInterval(() => {
      // Simulate face detection
      const detected = Math.random() > 0.1; // 90% detection rate
      setFaceDetected(detected);

      if (!detected) {
        logViolation('face-not-detected', 'high', 'Face not detected in frame');
      }
    }, 3000);

    // Simulate attention monitoring
    const attentionInterval = setInterval(() => {
      const score = Math.floor(Math.random() * 20) + 80; // 80-100
      setAttentionScore(score);

      if (score < 85) {
        logViolation('looking-away', 'low', 'Student appears to be looking away');
      }
    }, 5000);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      clearInterval(faceDetectionInterval);
      clearInterval(attentionInterval);
    };
  }, [isActive]);

  const logViolation = (eventType, severity, details) => {
    const violation = { eventType, severity, details, timestamp: new Date() };
    setViolations((prev) => [...prev, violation]);
    if (onViolation) {
      onViolation(violation);
    }
  };

  if (!isActive) return null;

  return (
    <div className="fixed top-20 right-4 z-50">
      <div className="bg-white rounded-lg shadow-lg p-4 w-64">
        <h3 className="text-sm font-semibold mb-2 flex items-center">
          <span className="mr-2">👁️</span>
          Proctoring Monitor
        </h3>
        
        <div className="mb-3">
          <Webcam
            ref={webcamRef}
            audio={false}
            screenshotFormat="image/jpeg"
            className="w-full rounded-md"
            mirrored
          />
        </div>

        <div className="space-y-2 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-gray-600">Face Detection:</span>
            <span
              className={`px-2 py-1 rounded-full font-medium ${
                faceDetected
                  ? 'bg-green-100 text-green-800'
                  : 'bg-red-100 text-red-800'
              }`}
            >
              {faceDetected ? '✓ Detected' : '✗ Not Detected'}
            </span>
          </div>
          
          <div className="flex items-center justify-between">
            <span className="text-gray-600">Attention:</span>
            <span
              className={`px-2 py-1 rounded-full font-medium ${
                attentionScore >= 90
                  ? 'bg-green-100 text-green-800'
                  : attentionScore >= 80
                  ? 'bg-yellow-100 text-yellow-800'
                  : 'bg-red-100 text-red-800'
              }`}
            >
              {attentionScore}%
            </span>
          </div>

          {violations.length > 0 && (
            <div className="mt-3 pt-3 border-t border-gray-200">
              <div className="text-gray-600 mb-1">Recent Violations:</div>
              <div className="max-h-20 overflow-y-auto text-xs space-y-1">
                {violations.slice(-3).reverse().map((v, i) => (
                  <div key={i} className="text-red-600">
                    • {v.details}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="mt-3 p-2 bg-yellow-50 rounded text-xs text-yellow-800">
          ⚠️ Stay in frame and focused
        </div>
      </div>
    </div>
  );
};

export default ProctoringMonitor;
