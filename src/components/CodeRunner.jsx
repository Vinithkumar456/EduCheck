import { useState } from 'react';
import axios from 'axios';

const CodeRunner = ({ code, language = 'python', testCases = [] }) => {
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');
  const [input, setInput] = useState('');
  const [running, setRunning] = useState(false);
  const [testResults, setTestResults] = useState(null);
  const [activeTab, setActiveTab] = useState('run'); // 'run' or 'test'

  const runCode = async () => {
    if (!code.trim()) {
      setError('Please write some code first');
      return;
    }

    setRunning(true);
    setOutput('');
    setError('');

    try {
      const { data } = await axios.post('/api/code/run', {
        code,
        language,
        input,
      });

      if (data.success) {
        setOutput(data.output || '(no output)');
        if (data.error) {
          setError(data.error);
        }
      } else {
        setError(data.error || 'Execution failed');
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to run code');
    } finally {
      setRunning(false);
    }
  };

  const runTests = async () => {
    if (!code.trim()) {
      setError('Please write some code first');
      return;
    }

    if (testCases.length === 0) {
      setError('No test cases available');
      return;
    }

    setRunning(true);
    setTestResults(null);
    setError('');

    try {
      const { data } = await axios.post('/api/code/test', {
        code,
        language,
        testCases,
      });

      setTestResults(data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to run tests');
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="mt-4 border border-gray-300 rounded-lg overflow-hidden">
      {/* Tabs */}
      <div className="flex border-b border-gray-300 bg-gray-50">
        <button
          onClick={() => setActiveTab('run')}
          className={`px-4 py-2 font-medium ${
            activeTab === 'run'
              ? 'bg-white border-b-2 border-blue-500 text-blue-600'
              : 'text-gray-600 hover:text-gray-800'
          }`}
        >
          ▶ Run Code
        </button>
        {testCases.length > 0 && (
          <button
            onClick={() => setActiveTab('test')}
            className={`px-4 py-2 font-medium ${
              activeTab === 'test'
                ? 'bg-white border-b-2 border-blue-500 text-blue-600'
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            ✓ Run Tests ({testCases.length})
          </button>
        )}
      </div>

      <div className="p-4 bg-white">
        {activeTab === 'run' ? (
          <>
            {/* Input Section */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Input (optional):
              </label>
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Enter input for your program (if needed)"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono text-sm"
                rows="3"
              />
            </div>

            {/* Run Button */}
            <button
              onClick={runCode}
              disabled={running}
              className="w-full bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed font-medium"
            >
              {running ? '⏳ Running...' : '▶ Run Code'}
            </button>

            {/* Output Section */}
            {(output || error) && (
              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Output:
                </label>
                <div className="bg-gray-900 text-green-400 p-4 rounded-md font-mono text-sm whitespace-pre-wrap max-h-64 overflow-y-auto">
                  {error && (
                    <div className="text-red-400 mb-2">
                      <strong>Error:</strong>
                      <br />
                      {error}
                    </div>
                  )}
                  {output && <div>{output}</div>}
                </div>
              </div>
            )}
          </>
        ) : (
          <>
            {/* Test Cases Info */}
            <div className="mb-4 text-sm text-gray-600">
              <p>
                <strong>Sample Test Cases:</strong> {Math.min(2, testCases.length)} shown
              </p>
              {testCases.slice(0, 2).map((tc, i) => (
                <div key={i} className="mt-2 p-2 bg-gray-50 rounded border border-gray-200">
                  <div>
                    <strong>Input:</strong> {tc.input || '(none)'}
                  </div>
                  <div>
                    <strong>Expected Output:</strong> {tc.expectedOutput}
                  </div>
                </div>
              ))}
              {testCases.length > 2 && (
                <p className="mt-2 text-gray-500">
                  + {testCases.length - 2} more hidden test case(s)
                </p>
              )}
            </div>

            {/* Run Tests Button */}
            <button
              onClick={runTests}
              disabled={running}
              className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed font-medium"
            >
              {running ? '⏳ Running Tests...' : '✓ Run All Tests'}
            </button>

            {/* Test Results */}
            {testResults && (
              <div className="mt-4">
                <div className="mb-2">
                  <span
                    className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${
                      testResults.passed === testResults.total
                        ? 'bg-green-100 text-green-800'
                        : 'bg-yellow-100 text-yellow-800'
                    }`}
                  >
                    {testResults.passed}/{testResults.total} Tests Passed
                  </span>
                </div>

                <div className="bg-gray-50 p-4 rounded-md border border-gray-200 max-h-96 overflow-y-auto">
                  {testResults.testResults.map((result, i) => (
                    <div
                      key={i}
                      className={`mb-3 p-3 rounded border ${
                        result.passed
                          ? 'bg-green-50 border-green-200'
                          : 'bg-red-50 border-red-200'
                      }`}
                    >
                      <div className="font-medium mb-1">
                        {result.passed ? '✓' : '✗'} Test Case {result.testCase}
                        <span className="text-xs text-gray-500 ml-2">
                          ({result.executionTime}ms)
                        </span>
                      </div>
                      {!result.passed && (
                        <>
                          <div className="text-sm mt-2">
                            <div>
                              <strong>Input:</strong> {result.input || '(none)'}
                            </div>
                            <div>
                              <strong>Expected:</strong> {result.expectedOutput}
                            </div>
                            <div>
                              <strong>Got:</strong> {result.actualOutput || '(no output)'}
                            </div>
                            {result.error && (
                              <div className="text-red-600 mt-1">
                                <strong>Error:</strong> {result.error}
                              </div>
                            )}
                          </div>
                        </>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {error && (
              <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-md text-red-700 text-sm">
                <strong>Error:</strong> {error}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default CodeRunner;
