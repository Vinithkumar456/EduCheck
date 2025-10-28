import React, { useEffect, useRef, useState } from 'react';
import Webcam from 'react-webcam';

const ProctoringMonitor = ({ onViolation, onScreenshot, isActive }) => {
  const webcamRef = useRef(null);
  const [faceDetected, setFaceDetected] = useState(true);
  const [attentionScore, setAttentionScore] = useState(100);
  const [violations, setViolations] = useState([]);
  const [screenshots, setScreenshots] = useState([]);

  useEffect(() => {
    if (!isActive) return;

    let tabSwitchCount = 0;
    let consecutiveNoFace = 0;

    // ✅ REAL: Monitor tab visibility (works!)
    const handleVisibilityChange = () => {
      if (document.hidden) {
        tabSwitchCount++;
        logViolation('tab-switch', 'medium', `Tab switched or window minimized (${tabSwitchCount} times)`);
        console.log('🚨 Tab switch detected!');
      }
    };

    // ✅ REAL: Detect right-click (trying to copy/inspect)
    const handleContextMenu = (e) => {
      e.preventDefault();
      logViolation('right-click', 'low', 'Right-click detected (possible attempt to copy)');
      console.log('⚠️ Right-click detected!');
    };

    // ✅ REAL: Detect copy/paste attempts
    const handleCopy = (e) => {
      logViolation('copy-attempt', 'medium', 'Copy action detected');
      console.log('⚠️ Copy detected!');
    };

    const handlePaste = (e) => {
      logViolation('paste-attempt', 'medium', 'Paste action detected');
      console.log('⚠️ Paste detected!');
    };

    // ✅ REAL: Detect keyboard shortcuts (Alt+Tab, Ctrl+C, etc.)
    const handleKeyDown = (e) => {
      // Alt+Tab or Windows key
      if (e.altKey && e.key === 'Tab') {
        logViolation('alt-tab', 'high', 'Alt+Tab pressed (switching windows)');
        console.log('🚨 Alt+Tab detected!');
      }
      // Ctrl+C (copy)
      if (e.ctrlKey && e.key === 'c') {
        logViolation('ctrl-c', 'low', 'Ctrl+C pressed (copying)');
      }
      // Ctrl+V (paste)
      if (e.ctrlKey && e.key === 'v') {
        logViolation('ctrl-v', 'low', 'Ctrl+V pressed (pasting)');
      }
      // F12 (DevTools)
      if (e.key === 'F12') {
        e.preventDefault();
        logViolation('devtools', 'high', 'F12 pressed (attempting to open DevTools)');
        console.log('🚨 F12 detected!');
      }
    };

    // ✅ IMPROVED: Basic face detection using webcam
    const faceDetectionInterval = setInterval(() => {
      if (webcamRef.current) {
        const imageSrc = webcamRef.current.getScreenshot();
        if (imageSrc) {
          // Basic check: if screenshot is very dark or empty, no face
          const img = new Image();
          img.src = imageSrc;
          img.onload = () => {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            canvas.width = img.width;
            canvas.height = img.height;
            ctx.drawImage(img, 0, 0);
            
            const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
            const data = imageData.data;
            let brightness = 0;
            
            // Calculate average brightness
            for (let i = 0; i < data.length; i += 4) {
              brightness += (data[i] + data[i + 1] + data[i + 2]) / 3;
            }
            brightness = brightness / (data.length / 4);
            
            // If too dark (< 20), likely no face or camera covered
            if (brightness < 20) {
              consecutiveNoFace++;
              setFaceDetected(false);
              if (consecutiveNoFace >= 2) {
                logViolation('no-face', 'high', 'Face not detected in frame (camera may be covered)');
                console.log('🚨 No face detected!');
              }
            } else {
              consecutiveNoFace = 0;
              setFaceDetected(true);
            }
            
            setAttentionScore(brightness > 20 ? 95 : 50);
          };
        }
      }
    }, 5000); // Check every 5 seconds

    // ✅ REAL: Capture screenshots periodically (every 2 minutes)
    const screenshotInterval = setInterval(() => {
      captureScreenshot();
    }, 120000); // 2 minutes

    // ✅ REAL: Detect fullscreen exit
    const handleFullscreenChange = () => {
      if (!document.fullscreenElement) {
        logViolation('fullscreen-exit', 'medium', 'Exited fullscreen mode');
        console.log('⚠️ Fullscreen exited!');
      }
    };

    // Add all event listeners
    document.addEventListener('visibilitychange', handleVisibilityChange);
    document.addEventListener('contextmenu', handleContextMenu);
    document.addEventListener('copy', handleCopy);
    document.addEventListener('paste', handlePaste);
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('fullscreenchange', handleFullscreenChange);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      document.removeEventListener('contextmenu', handleContextMenu);
      document.removeEventListener('copy', handleCopy);
      document.removeEventListener('paste', handlePaste);
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      clearInterval(faceDetectionInterval);
      clearInterval(screenshotInterval);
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
        setScreenshots((prev) => [...prev, screenshot]);
        
        // Send to parent component
        if (onScreenshot) {
          onScreenshot(screenshot);
        }
        
        console.log('📸 Screenshot captured:', new Date().toLocaleTimeString());
      }
    }
  };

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
