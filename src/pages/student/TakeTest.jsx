import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import MediaPipeProctoring from '../../components/MediaPipeProctoring';
import CodeRunner from '../../components/CodeRunner';

const TakeTest = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [test, setTest] = useState(null);
  const [attempt, setAttempt] = useState(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const timerRef = useRef(null);
  const startTimeRef = useRef({});
  
  // Proctoring data storage
  const [proctoringData, setProctoringData] = useState({
    violations: [],
    screenshots: [],
    tabSwitches: 0,
    faceDetectionLogs: [],
    attentionLogs: []
  });

  useEffect(() => {
    fetchTestAndStart();
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [id]);

  useEffect(() => {
    if (timeRemaining > 0) {
      timerRef.current = setInterval(() => {
        setTimeRemaining((prev) => {
          if (prev <= 1) {
            handleSubmit();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [timeRemaining]);

  const fetchTestAndStart = async () => {
    try {
      const { data: testData } = await axios.get(`/api/student/tests/${id}`);
      setTest(testData);

      const { data: attemptData } = await axios.post(`/api/student/tests/${id}/start`);
      setAttempt(attemptData);
      setTimeRemaining(testData.duration * 60);

      // Initialize answers
      const initialAnswers = {};
      testData.questions.forEach((q, i) => {
        initialAnswers[i] = '';
        startTimeRef.current[i] = Date.now();
      });
      setAnswers(initialAnswers);
    } catch (error) {
      console.error('Error starting test:', error);
      const errorMessage = error.response?.data?.message || 'Failed to start test';
      alert(errorMessage);
      
      // If test already completed, redirect to results
      if (error.response?.data?.attemptId) {
        navigate(`/student/results/${error.response.data.attemptId}`);
      } else {
        navigate('/student/tests');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleAnswerChange = (value) => {
    setAnswers({
      ...answers,
      [currentQuestionIndex]: value,
    });
  };

  const handleCodeKeyDown = (e) => {
    const currentQuestion = test?.questions[currentQuestionIndex];
    if (currentQuestion?.type !== 'coding') return;

    // Tab key - insert 4 spaces
    if (e.key === 'Tab') {
      e.preventDefault();
      const start = e.target.selectionStart;
      const end = e.target.selectionEnd;
      const value = e.target.value;
      const newValue = value.substring(0, start) + '    ' + value.substring(end);
      handleAnswerChange(newValue);
      setTimeout(() => {
        e.target.selectionStart = e.target.selectionEnd = start + 4;
      }, 0);
    }
    
    // Enter key after colon - auto-indent
    if (e.key === 'Enter') {
      const start = e.target.selectionStart;
      const value = e.target.value;
      const lineStart = value.lastIndexOf('\n', start - 1) + 1;
      const currentLine = value.substring(lineStart, start);
      const indent = currentLine.match(/^\s*/)[0];
      
      // Add extra indent if line ends with colon
      const extraIndent = currentLine.trim().endsWith(':') ? '    ' : '';
      
      e.preventDefault();
      const newValue = value.substring(0, start) + '\n' + indent + extraIndent + value.substring(start);
      handleAnswerChange(newValue);
      setTimeout(() => {
        e.target.selectionStart = e.target.selectionEnd = start + 1 + indent.length + extraIndent.length;
      }, 0);
    }
  };

  const saveAnswer = async () => {
    if (!attempt) return;

    const question = test.questions[currentQuestionIndex];
    const timeTaken = Math.floor((Date.now() - startTimeRef.current[currentQuestionIndex]) / 1000);

    try {
      await axios.post(`/api/student/attempts/${attempt._id}/answer`, {
        questionId: question._id,
        answer: answers[currentQuestionIndex],
        timeTaken,
      });
    } catch (error) {
      console.error('Error saving answer:', error);
    }
  };

  const handleNext = async () => {
    await saveAnswer();
    if (currentQuestionIndex < test.questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
      startTimeRef.current[currentQuestionIndex + 1] = Date.now();
    }
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const handleQuestionJump = async (index) => {
    await saveAnswer();
    setCurrentQuestionIndex(index);
    startTimeRef.current[index] = Date.now();
  };

  const handleProctoringViolation = (violation) => {
    // Store violation locally
    setProctoringData(prev => ({
      ...prev,
      violations: [...prev.violations, violation],
      tabSwitches: violation.eventType === 'tab-switch' ? prev.tabSwitches + 1 : prev.tabSwitches
    }));
    
    console.log('📝 Violation logged:', violation.eventType);
  };

  const handleScreenshot = (screenshot) => {
    // Store screenshot locally
    setProctoringData(prev => ({
      ...prev,
      screenshots: [...prev.screenshots, screenshot]
    }));
    
    console.log('📸 Screenshot stored:', screenshot.timestamp);
  };

  const handleSubmit = async () => {
    if (submitting) return;

    if (!window.confirm('Are you sure you want to submit the test? This action cannot be undone.')) {
      return;
    }

    setSubmitting(true);

    try {
      await saveAnswer();
      
      // Submit test with proctoring data (async mode for faster submission)
      const response = await axios.post(`/api/student/attempts/${attempt._id}/submit`, {
        proctoringData: proctoringData,
        async: true  // Enable async evaluation
      });
      
      console.log('✅ Test submitted with proctoring data:', {
        violations: proctoringData.violations.length,
        screenshots: proctoringData.screenshots.length,
        tabSwitches: proctoringData.tabSwitches,
        mode: 'async'
      });
      
      alert('Test submitted successfully! Results will be available in 1-2 minutes.');
      navigate('/student/results');
    } catch (error) {
      console.error('Error submitting test:', error);
      alert('Failed to submit test. Please try again.');
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading test...</p>
        </div>
      </div>
    );
  }

  if (!test || !attempt) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">Test not found</p>
        </div>
      </div>
    );
  }

  const currentQuestion = test.questions[currentQuestionIndex];
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-xl font-bold text-gray-900">{test.title}</h1>
              <p className="text-sm text-gray-500">
                Question {currentQuestionIndex + 1} of {test.questions.length}
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <div
                className={`text-lg font-bold ${
                  timeRemaining < 300 ? 'text-red-600' : 'text-gray-900'
                }`}
              >
                ⏱️ {formatTime(timeRemaining)}
              </div>
              <button
                onClick={handleSubmit}
                disabled={submitting}
                className="bg-green-500 hover:bg-green-600 text-white px-6 py-2 rounded-md font-medium transition disabled:opacity-50"
              >
                {submitting ? 'Submitting...' : 'Submit Test'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* AI Proctoring with MediaPipe */}
      {test.isProctored && (
        <MediaPipeProctoring 
          onViolation={handleProctoringViolation} 
          onScreenshot={handleScreenshot}
          isActive={true} 
        />
      )}

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Question Navigation */}
          <div className="lg:col-span-1">
            <div className="bg-white shadow rounded-lg p-4 sticky top-24">
              <h3 className="font-semibold mb-3">Questions</h3>
              <div className="grid grid-cols-5 lg:grid-cols-4 gap-2">
                {test.questions.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => handleQuestionJump(index)}
                    className={`w-10 h-10 rounded-md text-sm font-medium transition ${
                      index === currentQuestionIndex
                        ? 'bg-primary-600 text-white'
                        : answers[index] !== undefined && answers[index] !== null && answers[index] !== ''
                        ? 'bg-green-100 text-green-800 hover:bg-green-200'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {index + 1}
                  </button>
                ))}
              </div>
              <div className="mt-4 text-xs space-y-1">
                <div className="flex items-center">
                  <div className="w-4 h-4 bg-primary-600 rounded mr-2"></div>
                  <span>Current</span>
                </div>
                <div className="flex items-center">
                  <div className="w-4 h-4 bg-green-100 rounded mr-2"></div>
                  <span>Answered</span>
                </div>
                <div className="flex items-center">
                  <div className="w-4 h-4 bg-gray-100 rounded mr-2"></div>
                  <span>Not Answered</span>
                </div>
              </div>
            </div>
          </div>

          {/* Question Content */}
          <div className="lg:col-span-3">
            <div className="bg-white shadow rounded-lg p-6">
              <div className="mb-6">
                <div className="flex items-center justify-between mb-4">
                  <span className="px-3 py-1 bg-primary-100 text-primary-800 text-sm font-medium rounded-full">
                    {currentQuestion.type.toUpperCase()}
                  </span>
                  <span className="text-sm text-gray-500">{currentQuestion.points} points</span>
                </div>
                <h2 className="text-xl font-semibold text-gray-900 mb-4">
                  {currentQuestion.question}
                </h2>
              </div>

              {/* MCQ Options */}
              {currentQuestion.type === 'mcq' && (
                <div className="space-y-3">
                  {currentQuestion.options.map((option, index) => (
                    <label
                      key={index}
                      className={`flex items-center p-4 border-2 rounded-lg cursor-pointer transition ${
                        answers[currentQuestionIndex] === index
                          ? 'border-primary-500 bg-primary-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <input
                        type="radio"
                        name={`question-${currentQuestionIndex}`}
                        value={index}
                        checked={answers[currentQuestionIndex] === index}
                        onChange={() => handleAnswerChange(index)}
                        className="mr-3"
                      />
                      <span className="text-gray-900">{option}</span>
                    </label>
                  ))}
                </div>
              )}

              {/* Coding Question */}
              {currentQuestion.type === 'coding' && (
                <div>
                  <div className="mb-4">
                    <span className="text-sm text-gray-600">
                      Language: <span className="font-medium">{currentQuestion.language}</span>
                    </span>
                  </div>
                  <textarea
                    value={answers[currentQuestionIndex] || currentQuestion.starterCode || ''}
                    onChange={(e) => handleAnswerChange(e.target.value)}
                    onKeyDown={handleCodeKeyDown}
                    rows="15"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 font-mono text-sm"
                    placeholder="Write your code here..."
                  />
                  
                  {/* Code Runner Component */}
                  <CodeRunner
                    code={answers[currentQuestionIndex] || currentQuestion.starterCode || ''}
                    language={currentQuestion.language}
                    testCases={currentQuestion.testCases || []}
                  />
                </div>
              )}

              {/* Essay Question */}
              {currentQuestion.type === 'essay' && (
                <div>
                  {currentQuestion.maxWords && (
                    <div className="mb-2 text-sm text-gray-600">
                      Word Limit: {currentQuestion.maxWords} words
                      {answers[currentQuestionIndex] && (
                        <span className="ml-2">
                          (Current:{' '}
                          {answers[currentQuestionIndex].split(/\s+/).filter(Boolean).length} words)
                        </span>
                      )}
                    </div>
                  )}
                  <textarea
                    value={answers[currentQuestionIndex] || ''}
                    onChange={(e) => handleAnswerChange(e.target.value)}
                    rows="12"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                    placeholder="Write your answer here..."
                  />
                  {currentQuestion.rubric && (
                    <div className="mt-4 p-4 bg-blue-50 rounded-lg">
                      <h4 className="text-sm font-semibold mb-2">Rubric:</h4>
                      <p className="text-sm text-gray-700">{currentQuestion.rubric}</p>
                    </div>
                  )}
                </div>
              )}

              {/* Navigation Buttons */}
              <div className="flex justify-between mt-8">
                <button
                  onClick={handlePrevious}
                  disabled={currentQuestionIndex === 0}
                  className="px-6 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  ← Previous
                </button>
                <div className="flex space-x-3">
                  <button
                    onClick={saveAnswer}
                    className="px-6 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-md transition"
                  >
                    Save Answer
                  </button>
                  {currentQuestionIndex < test.questions.length - 1 ? (
                    <button
                      onClick={handleNext}
                      className="px-6 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-md transition"
                    >
                      Next →
                    </button>
                  ) : (
                    <button
                      onClick={handleSubmit}
                      disabled={submitting}
                      className="px-6 py-2 bg-green-500 hover:bg-green-600 text-white rounded-md transition disabled:opacity-50"
                    >
                      {submitting ? 'Submitting...' : 'Submit Test'}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TakeTest;
