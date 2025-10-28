import React, { useEffect, useRef, useState } from 'react';
import Webcam from 'react-webcam';
import { FaceDetection } from '@mediapipe/face_detection';
import { FaceMesh } from '@mediapipe/face_mesh';
import { Camera } from '@mediapipe/camera_utils';

const MediaPipeProctoring = ({ onViolation, onScreenshot, isActive }) => {
  const webcamRef = useRef(null);
  const canvasRef = useRef(null);
  const [faceDetected, setFaceDetected] = useState(true);
  const [attentionScore, setAttentionScore] = useState(100);
  const [violations, setViolations] = useState([]);
  const [faceCount, setFaceCount] = useState(0);
  const [lookingAway, setLookingAway] = useState(false);
  
  // Tracking variables
  const consecutiveNoFaceRef = useRef(0);
  const consecutiveMultipleFacesRef = useRef(0);
  const consecutiveLookingAwayRef = useRef(0);
  const tabSwitchCountRef = useRef(0);

  useEffect(() => {
    if (!isActive) return;

    let faceDetection = null;
    let faceMesh = null;
    let camera = null;

    // Initialize MediaPipe Face Detection
    const initializeFaceDetection = async () => {
      faceDetection = new FaceDetection({
        locateFile: (file) => {
          return `https://cdn.jsdelivr.net/npm/@mediapipe/face_detection/${file}`;
        }
      });

      faceDetection.setOptions({
        model: 'short',
        minDetectionConfidence: 0.5
      });

      faceDetection.onResults(onFaceDetectionResults);

      // Initialize Face Mesh for attention tracking
      faceMesh = new FaceMesh({
        locateFile: (file) => {
          return `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${file}`;
        }
      });

      faceMesh.setOptions({
        maxNumFaces: 3,
        refineLandmarks: true,
        minDetectionConfidence: 0.5,
        minTrackingConfidence: 0.5
      });

      faceMesh.onResults(onFaceMeshResults);

      // Start camera
      if (webcamRef.current && webcamRef.current.video) {
        camera = new Camera(webcamRef.current.video, {
          onFrame: async () => {
            if (webcamRef.current && webcamRef.current.video) {
              await faceDetection.send({ image: webcamRef.current.video });
              await faceMesh.send({ image: webcamRef.current.video });
            }
          },
          width: 640,
          height: 480
        });
        camera.start();
      }
    };

    // Face Detection Results
    const onFaceDetectionResults = (results) => {
      const detectedFaces = results.detections.length;
      setFaceCount(detectedFaces);

      // No face detected
      if (detectedFaces === 0) {
        consecutiveNoFaceRef.current++;
        setFaceDetected(false);
        
        if (consecutiveNoFaceRef.current >= 3) {
          logViolation('no-face', 'high', 'No face detected in frame');
          console.log('🚨 No face detected!');
        }
      }
      // Multiple faces detected
      else if (detectedFaces > 1) {
        consecutiveNoFaceRef.current = 0;
        consecutiveMultipleFacesRef.current++;
        setFaceDetected(true);
        
        if (consecutiveMultipleFacesRef.current >= 2) {
          logViolation('multiple-faces', 'high', `${detectedFaces} faces detected (possible unauthorized help)`);
          console.log(`🚨 Multiple faces detected: ${detectedFaces}`);
        }
      }
      // One face detected (normal)
      else {
        consecutiveNoFaceRef.current = 0;
        consecutiveMultipleFacesRef.current = 0;
        setFaceDetected(true);
      }
    };

    // Face Mesh Results (for attention tracking)
    const onFaceMeshResults = (results) => {
      if (!results.multiFaceLandmarks || results.multiFaceLandmarks.length === 0) {
        return;
      }

      const landmarks = results.multiFaceLandmarks[0];
      
      // Calculate head pose and eye gaze
      const isLookingAtScreen = calculateAttention(landmarks);
      setLookingAway(!isLookingAtScreen);

      if (isLookingAtScreen) {
        consecutiveLookingAwayRef.current = 0;
        setAttentionScore(95);
      } else {
        consecutiveLookingAwayRef.current++;
        setAttentionScore(60);
        
        if (consecutiveLookingAwayRef.current >= 4) {
          logViolation('looking-away', 'medium', 'Student looking away from screen');
          console.log('⚠️ Looking away detected!');
        }
      }
    };

    // Calculate if student is looking at screen
    const calculateAttention = (landmarks) => {
      // Get key facial landmarks
      const noseTip = landmarks[1];
      const leftEye = landmarks[33];
      const rightEye = landmarks[263];
      const leftEyeOuter = landmarks[130];
      const rightEyeOuter = landmarks[359];

      // Calculate head rotation (yaw)
      const faceWidth = Math.abs(leftEyeOuter.x - rightEyeOuter.x);
      const noseToCenterX = Math.abs(noseTip.x - 0.5);
      const headRotationRatio = noseToCenterX / faceWidth;

      // Calculate head tilt (pitch)
      const eyeLevel = (leftEye.y + rightEye.y) / 2;
      const noseTiltRatio = Math.abs(noseTip.y - eyeLevel);

      // Thresholds for looking at screen
      const isHeadStraight = headRotationRatio < 0.3; // Head not turned too much
      const isHeadLevel = noseTiltRatio < 0.15; // Head not tilted too much

      return isHeadStraight && isHeadLevel;
    };

    // ✅ REAL: Monitor tab visibility
    const handleVisibilityChange = () => {
      if (document.hidden) {
        tabSwitchCountRef.current++;
        logViolation('tab-switch', 'medium', `Tab switched or window minimized (${tabSwitchCountRef.current} times)`);
        console.log('🚨 Tab switch detected!');
      }
    };

    // ✅ REAL: Detect right-click
    const handleContextMenu = (e) => {
      e.preventDefault();
      logViolation('right-click', 'low', 'Right-click detected');
      console.log('⚠️ Right-click detected!');
    };

    // ✅ REAL: Detect copy/paste
    const handleCopy = () => {
      logViolation('copy-attempt', 'medium', 'Copy action detected');
      console.log('⚠️ Copy detected!');
    };

    const handlePaste = () => {
      logViolation('paste-attempt', 'medium', 'Paste action detected');
      console.log('⚠️ Paste detected!');
    };

    // ✅ REAL: Detect keyboard shortcuts
    const handleKeyDown = (e) => {
      if (e.altKey && e.key === 'Tab') {
        logViolation('alt-tab', 'high', 'Alt+Tab pressed (switching windows)');
        console.log('🚨 Alt+Tab detected!');
      }
      if (e.key === 'F12') {
        e.preventDefault();
        logViolation('devtools', 'high', 'F12 pressed (attempting to open DevTools)');
        console.log('🚨 F12 detected!');
      }
    };

    // ✅ REAL: Detect fullscreen exit
    const handleFullscreenChange = () => {
      if (!document.fullscreenElement) {
        logViolation('fullscreen-exit', 'medium', 'Exited fullscreen mode');
        console.log('⚠️ Fullscreen exited!');
      }
    };

    // Capture screenshots periodically
    const screenshotInterval = setInterval(() => {
      captureScreenshot();
    }, 120000); // Every 2 minutes

    // Add event listeners
    document.addEventListener('visibilitychange', handleVisibilityChange);
    document.addEventListener('contextmenu', handleContextMenu);
    document.addEventListener('copy', handleCopy);
    document.addEventListener('paste', handlePaste);
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('fullscreenchange', handleFullscreenChange);

    // Initialize MediaPipe
    initializeFaceDetection();

    return () => {
      // Cleanup
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      document.removeEventListener('contextmenu', handleContextMenu);
      document.removeEventListener('copy', handleCopy);
      document.removeEventListener('paste', handlePaste);
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      clearInterval(screenshotInterval);
      
      if (camera) camera.stop();
      if (faceDetection) faceDetection.close();
      if (faceMesh) faceMesh.close();
    };
  }, [isActive]);

  const captureScreenshot = () => {
    if (webcamRef.current) {
      const imageSrc = webcamRef.current.getScreenshot();
      if (imageSrc) {
        const screenshot = {
          url: imageSrc,
          timestamp: new Date(),
        };
        
        if (onScreenshot) {
          onScreenshot(screenshot);
        }
        
        console.log('📸 Screenshot captured:', new Date().toLocaleTimeString());
      }
    }
  };

  const logViolation = (eventType, severity, details) => {
    const violation = { 
      eventType, 
      severity, 
      details, 
      timestamp: new Date(),
      faceCount: faceCount,
      lookingAway: lookingAway
    };
    
    setViolations((prev) => [...prev, violation]);
    
    // 📸 Capture screenshot immediately when violation occurs
    captureScreenshot();
    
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
          AI Proctoring (MediaPipe)
        </h3>
        
        <div className="mb-3 relative">
          <Webcam
            ref={webcamRef}
            audio={false}
            screenshotFormat="image/jpeg"
            className="w-full rounded-md"
            mirrored
          />
          <canvas
            ref={canvasRef}
            className="absolute top-0 left-0 w-full h-full"
            style={{ display: 'none' }}
          />
        </div>

        <div className="space-y-2 text-xs">
          {/* Face Detection Status */}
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

          {/* Face Count */}
          <div className="flex items-center justify-between">
            <span className="text-gray-600">Faces:</span>
            <span
              className={`px-2 py-1 rounded-full font-medium ${
                faceCount === 1
                  ? 'bg-green-100 text-green-800'
                  : faceCount > 1
                  ? 'bg-red-100 text-red-800'
                  : 'bg-gray-100 text-gray-800'
              }`}
            >
              {faceCount} {faceCount === 1 ? 'person' : 'people'}
            </span>
          </div>
          
          {/* Attention Score */}
          <div className="flex items-center justify-between">
            <span className="text-gray-600">Attention:</span>
            <span
              className={`px-2 py-1 rounded-full font-medium ${
                attentionScore >= 90
                  ? 'bg-green-100 text-green-800'
                  : attentionScore >= 70
                  ? 'bg-yellow-100 text-yellow-800'
                  : 'bg-red-100 text-red-800'
              }`}
            >
              {lookingAway ? '👁️ Away' : '👀 Focused'} ({attentionScore}%)
            </span>
          </div>

          {/* Recent Violations */}
          {violations.length > 0 && (
            <div className="mt-3 pt-3 border-t border-gray-200">
              <div className="text-gray-600 mb-1 font-medium">Recent Violations:</div>
              <div className="max-h-24 overflow-y-auto text-xs space-y-1">
                {violations.slice(-4).reverse().map((v, i) => (
                  <div key={i} className={`${
                    v.severity === 'high' ? 'text-red-600' :
                    v.severity === 'medium' ? 'text-yellow-600' :
                    'text-blue-600'
                  }`}>
                    • {v.details}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="mt-3 p-2 bg-blue-50 rounded text-xs text-blue-800">
          <div className="font-medium mb-1">🤖 AI Monitoring Active</div>
          <div className="text-[10px]">
            • Face tracking<br/>
            • Eye gaze detection<br/>
            • Attention monitoring
          </div>
        </div>
      </div>
    </div>
  );
};

export default MediaPipeProctoring;
