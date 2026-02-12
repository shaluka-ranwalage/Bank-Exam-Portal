// app/test-exam/[token]/page.js
'use client';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';

export default function TestExamPage() {
  const params = useParams();
  const token = params.token;
  const [examData, setExamData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (token) {
      testExamLink(token);
    }
  }, [token]);

  const testExamLink = async (examToken) => {
    try {
      setLoading(true);
      const response = await fetch(`/api/exam/get-by-token/${examToken}`);
      const data = await response.json();
      
      if (response.ok) {
        setExamData(data);
      } else {
        setError(data.error || 'Failed to load exam data');
      }
    } catch (err) {
      setError('Network error: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p>Loading exam data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="text-red-500 text-6xl mb-4">❌</div>
          <h1 className="text-2xl font-bold text-red-600 mb-2">Exam Link Error</h1>
          <p className="text-gray-600">{error}</p>
          <p className="text-sm text-gray-500 mt-4">Token: {token}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-2xl mx-auto bg-white rounded-xl shadow-lg p-8">
        <div className="text-center mb-8">
          <div className="text-green-500 text-6xl mb-4">✅</div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Exam Link Test</h1>
          <p className="text-gray-600">This exam link is working correctly!</p>
        </div>

        <div className="space-y-6">
          <div className="border-t border-b border-gray-200 py-4">
            <h2 className="text-lg font-semibold text-gray-900 mb-3">Exam Token</h2>
            <code className="bg-gray-100 p-2 rounded text-sm block overflow-x-auto">
              {token}
            </code>
          </div>

          {examData.candidate && (
            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-3">Candidate Information</h2>
              <div className="bg-gray-50 rounded-lg p-4">
                <p><strong>Name:</strong> {examData.candidate.name}</p>
                <p><strong>Email:</strong> {examData.candidate.email}</p>
                <p><strong>NIC:</strong> {examData.candidate.nic}</p>
              </div>
            </div>
          )}

          {examData.exam && (
            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-3">Exam Information</h2>
              <div className="bg-blue-50 rounded-lg p-4">
                <p><strong>Date:</strong> {examData.exam.date}</p>
                <p><strong>Time:</strong> {examData.exam.time}</p>
                <p><strong>Duration:</strong> {examData.exam.duration} minutes</p>
                {examData.exam.template && (
                  <p><strong>Template:</strong> {examData.exam.template.title}</p>
                )}
              </div>
            </div>
          )}

          {examData.linkId && (
            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-3">Session Information</h2>
              <div className="bg-green-50 rounded-lg p-4">
                <p><strong>Link ID:</strong> {examData.linkId}</p>
                <p><strong>Status:</strong> Ready for exam</p>
              </div>
            </div>
          )}

          <div className="text-center">
            <button
              onClick={() => window.close()}
              className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
            >
              Close Test
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}