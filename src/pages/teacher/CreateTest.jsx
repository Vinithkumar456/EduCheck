import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Navbar from '../../components/Navbar';

const CreateTest = () => {
  const navigate = useNavigate();
  const [testData, setTestData] = useState({
    title: '',
    description: '',
    duration: 60,
    startDate: '',
    endDate: '',
    isProctored: true,
    proctoringSettings: {
      faceDetection: true,
      attentionMonitoring: true,
      tabSwitchLimit: 3,
    },
  });
  const [questions, setQuestions] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState({
    type: 'mcq',
    question: '',
    options: ['', '', '', ''],
    correctAnswer: 0,
    points: 1,
    difficulty: 0.5,
    discrimination: 1.0,
    testCases: [],
    starterCode: '',
    language: 'python',
    keywords: [],
    maxWords: 500,
    rubric: '',
  });
  const [loading, setLoading] = useState(false);

  const handleTestDataChange = (e) => {
    const { name, value, type, checked } = e.target;
    setTestData({
      ...testData,
      [name]: type === 'checkbox' ? checked : value,
    });
  };

  const handleProctoringChange = (e) => {
    const { name, value, type, checked } = e.target;
    setTestData({
      ...testData,
      proctoringSettings: {
        ...testData.proctoringSettings,
        [name]: type === 'checkbox' ? checked : value,
      },
    });
  };

  const handleQuestionChange = (e) => {
    const { name, value } = e.target;
    setCurrentQuestion({
      ...currentQuestion,
      [name]: value,
    });
  };

  const handleOptionChange = (index, value) => {
    const newOptions = [...currentQuestion.options];
    newOptions[index] = value;
    setCurrentQuestion({
      ...currentQuestion,
      options: newOptions,
    });
  };

  const addTestCase = () => {
    setCurrentQuestion({
      ...currentQuestion,
      testCases: [...currentQuestion.testCases, { input: '', expectedOutput: '' }],
    });
  };

  const updateTestCase = (index, field, value) => {
    const newTestCases = [...currentQuestion.testCases];
    newTestCases[index][field] = value;
    setCurrentQuestion({
      ...currentQuestion,
      testCases: newTestCases,
    });
  };

  const removeTestCase = (index) => {
    const newTestCases = currentQuestion.testCases.filter((_, i) => i !== index);
    setCurrentQuestion({
      ...currentQuestion,
      testCases: newTestCases,
    });
  };

  const addKeyword = () => {
    const keyword = prompt('Enter keyword:');
    if (keyword) {
      setCurrentQuestion({
        ...currentQuestion,
        keywords: [...currentQuestion.keywords, keyword],
      });
    }
  };

  const removeKeyword = (index) => {
    const newKeywords = currentQuestion.keywords.filter((_, i) => i !== index);
    setCurrentQuestion({
      ...currentQuestion,
      keywords: newKeywords,
    });
  };

  const addQuestion = () => {
    if (!currentQuestion.question.trim()) {
      alert('Please enter a question');
      return;
    }

    setQuestions([...questions, { ...currentQuestion }]);
    setCurrentQuestion({
      type: 'mcq',
      question: '',
      options: ['', '', '', ''],
      correctAnswer: 0,
      points: 1,
      difficulty: 0.5,
      discrimination: 1.0,
      testCases: [],
      starterCode: '',
      language: 'python',
      keywords: [],
      maxWords: 500,
      rubric: '',
    });
  };

  const removeQuestion = (index) => {
    setQuestions(questions.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (questions.length === 0) {
      alert('Please add at least one question');
      return;
    }

    const totalPoints = questions.reduce((sum, q) => sum + parseFloat(q.points), 0);

    const testPayload = {
      ...testData,
      questions,
      totalPoints,
      duration: parseInt(testData.duration),
    };

    setLoading(true);

    try {
      await axios.post('/api/teacher/tests', testPayload);
      alert('Test created successfully!');
      navigate('/teacher/tests');
    } catch (error) {
      console.error('Error creating test:', error);
      alert(error.response?.data?.message || 'Failed to create test');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-5xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <h1 className="text-3xl font-bold text-gray-900 mb-8">Create New Test</h1>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Test Details */}
            <div className="bg-white shadow rounded-lg p-6">
              <h2 className="text-xl font-semibold mb-4">Test Details</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Test Title *
                  </label>
                  <input
                    type="text"
                    name="title"
                    required
                    value={testData.title}
                    onChange={handleTestDataChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description
                  </label>
                  <textarea
                    name="description"
                    value={testData.description}
                    onChange={handleTestDataChange}
                    rows="3"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Duration (minutes) *
                  </label>
                  <input
                    type="number"
                    name="duration"
                    required
                    value={testData.duration}
                    onChange={handleTestDataChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Start Date *
                  </label>
                  <input
                    type="datetime-local"
                    name="startDate"
                    required
                    value={testData.startDate}
                    onChange={handleTestDataChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    End Date *
                  </label>
                  <input
                    type="datetime-local"
                    name="endDate"
                    required
                    value={testData.endDate}
                    onChange={handleTestDataChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                  />
                </div>
              </div>

              {/* Proctoring Settings */}
              <div className="mt-6">
                <h3 className="text-lg font-medium mb-3">Proctoring Settings</h3>
                <div className="space-y-3">
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      name="isProctored"
                      checked={testData.isProctored}
                      onChange={handleTestDataChange}
                      className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                    />
                    <span className="ml-2 text-sm text-gray-700">Enable Proctoring</span>
                  </label>
                  {testData.isProctored && (
                    <>
                      <label className="flex items-center ml-6">
                        <input
                          type="checkbox"
                          name="faceDetection"
                          checked={testData.proctoringSettings.faceDetection}
                          onChange={handleProctoringChange}
                          className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                        />
                        <span className="ml-2 text-sm text-gray-700">Face Detection</span>
                      </label>
                      <label className="flex items-center ml-6">
                        <input
                          type="checkbox"
                          name="attentionMonitoring"
                          checked={testData.proctoringSettings.attentionMonitoring}
                          onChange={handleProctoringChange}
                          className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                        />
                        <span className="ml-2 text-sm text-gray-700">Attention Monitoring</span>
                      </label>
                      <div className="ml-6">
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Tab Switch Limit
                        </label>
                        <input
                          type="number"
                          name="tabSwitchLimit"
                          value={testData.proctoringSettings.tabSwitchLimit}
                          onChange={handleProctoringChange}
                          className="w-32 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                        />
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Add Question */}
            <div className="bg-white shadow rounded-lg p-6">
              <h2 className="text-xl font-semibold mb-4">Add Question</h2>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Question Type
                  </label>
                  <select
                    name="type"
                    value={currentQuestion.type}
                    onChange={handleQuestionChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                  >
                    <option value="mcq">Multiple Choice (MCQ)</option>
                    <option value="coding">Coding</option>
                    <option value="essay">Essay</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Question *
                  </label>
                  <textarea
                    name="question"
                    value={currentQuestion.question}
                    onChange={handleQuestionChange}
                    rows="3"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Points *
                    </label>
                    <input
                      type="number"
                      name="points"
                      value={currentQuestion.points}
                      onChange={handleQuestionChange}
                      min="1"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                    />
                  </div>
                </div>

                {/* MCQ Options */}
                {currentQuestion.type === 'mcq' && (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Options
                      </label>
                      {currentQuestion.options.map((option, index) => (
                        <div key={index} className="flex items-center mb-2">
                          <input
                            type="radio"
                            name="correctAnswer"
                            checked={currentQuestion.correctAnswer === index}
                            onChange={() =>
                              setCurrentQuestion({ ...currentQuestion, correctAnswer: index })
                            }
                            className="mr-2"
                          />
                          <input
                            type="text"
                            value={option}
                            onChange={(e) => handleOptionChange(index, e.target.value)}
                            placeholder={`Option ${index + 1}`}
                            className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                          />
                        </div>
                      ))}
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Difficulty (IRT)
                        </label>
                        <input
                          type="number"
                          name="difficulty"
                          value={currentQuestion.difficulty}
                          onChange={handleQuestionChange}
                          step="0.1"
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Discrimination (IRT)
                        </label>
                        <input
                          type="number"
                          name="discrimination"
                          value={currentQuestion.discrimination}
                          onChange={handleQuestionChange}
                          step="0.1"
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                        />
                      </div>
                    </div>
                  </>
                )}

                {/* Coding Question Fields */}
                {currentQuestion.type === 'coding' && (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Programming Language
                      </label>
                      <select
                        name="language"
                        value={currentQuestion.language}
                        onChange={handleQuestionChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                      >
                        <option value="python">Python</option>
                        <option value="javascript">JavaScript</option>
                        <option value="java">Java</option>
                        <option value="cpp">C++</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Starter Code (Optional)
                      </label>
                      <textarea
                        name="starterCode"
                        value={currentQuestion.starterCode}
                        onChange={handleQuestionChange}
                        rows="5"
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500 font-mono text-sm"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <label className="block text-sm font-medium text-gray-700">
                          Test Cases
                        </label>
                        <button
                          type="button"
                          onClick={addTestCase}
                          className="text-sm text-primary-600 hover:text-primary-700"
                        >
                          + Add Test Case
                        </button>
                      </div>
                      {currentQuestion.testCases.map((testCase, index) => (
                        <div key={index} className="border border-gray-300 rounded-md p-3 mb-2">
                          <div className="flex justify-between items-center mb-2">
                            <span className="text-sm font-medium">Test Case {index + 1}</span>
                            <button
                              type="button"
                              onClick={() => removeTestCase(index)}
                              className="text-red-600 hover:text-red-700 text-sm"
                            >
                              Remove
                            </button>
                          </div>
                          <div className="space-y-2">
                            <input
                              type="text"
                              placeholder="Input"
                              value={testCase.input}
                              onChange={(e) => updateTestCase(index, 'input', e.target.value)}
                              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500 font-mono text-sm"
                            />
                            <input
                              type="text"
                              placeholder="Expected Output"
                              value={testCase.expectedOutput}
                              onChange={(e) =>
                                updateTestCase(index, 'expectedOutput', e.target.value)
                              }
                              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500 font-mono text-sm"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                )}

                {/* Essay Question Fields */}
                {currentQuestion.type === 'essay' && (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Max Words
                      </label>
                      <input
                        type="number"
                        name="maxWords"
                        value={currentQuestion.maxWords}
                        onChange={handleQuestionChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Rubric (Optional)
                      </label>
                      <textarea
                        name="rubric"
                        value={currentQuestion.rubric}
                        onChange={handleQuestionChange}
                        rows="3"
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <label className="block text-sm font-medium text-gray-700">
                          Keywords (for evaluation)
                        </label>
                        <button
                          type="button"
                          onClick={addKeyword}
                          className="text-sm text-primary-600 hover:text-primary-700"
                        >
                          + Add Keyword
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {currentQuestion.keywords.map((keyword, index) => (
                          <span
                            key={index}
                            className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-primary-100 text-primary-800"
                          >
                            {keyword}
                            <button
                              type="button"
                              onClick={() => removeKeyword(index)}
                              className="ml-2 text-primary-600 hover:text-primary-800"
                            >
                              ×
                            </button>
                          </span>
                        ))}
                      </div>
                    </div>
                  </>
                )}

                <button
                  type="button"
                  onClick={addQuestion}
                  className="w-full bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-md font-medium transition"
                >
                  Add Question to Test
                </button>
              </div>
            </div>

            {/* Questions List */}
            {questions.length > 0 && (
              <div className="bg-white shadow rounded-lg p-6">
                <h2 className="text-xl font-semibold mb-4">
                  Questions ({questions.length})
                </h2>
                <div className="space-y-3">
                  {questions.map((q, index) => (
                    <div
                      key={index}
                      className="border border-gray-300 rounded-md p-4 flex justify-between items-start"
                    >
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-2">
                          <span className="font-medium">Q{index + 1}.</span>
                          <span className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded">
                            {q.type.toUpperCase()}
                          </span>
                          <span className="text-sm text-gray-500">{q.points} points</span>
                        </div>
                        <p className="text-gray-700">{q.question}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeQuestion(index)}
                        className="text-red-600 hover:text-red-700 ml-4"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
                <div className="mt-4 text-sm text-gray-600">
                  Total Points: {questions.reduce((sum, q) => sum + parseFloat(q.points), 0)}
                </div>
              </div>
            )}

            {/* Submit */}
            <div className="flex justify-end space-x-4">
              <button
                type="button"
                onClick={() => navigate('/teacher/tests')}
                className="px-6 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading || questions.length === 0}
                className="px-6 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-md font-medium transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Creating...' : 'Create Test'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CreateTest;
