// app/exam/[token]/page.js
'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function ExamLanding({ params }) {
  const [token, setToken] = useState(null);
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [candidate, setCandidate] = useState(null);
  const [examMeta, setExamMeta] = useState(null);

  useEffect(() => {
    // Extract token from params Promise
    const extractToken = async () => {
      try {
        const resolvedParams = await params;
        setToken(resolvedParams.token);
      } catch (error) {
        console.error('Error extracting token:', error);
        setLoading(false);
      }
    };
    
    extractToken();
  }, [params]);

  useEffect(() => {
    if (!token) return;
    
    async function fetchData() {
      try {
        setLoading(true);
        const res = await fetch(`/api/exam/get-by-token/${token}`);
        const data = await res.json();
        if (data?.error) {
          alert('Invalid link or expired');
          router.push('/');
          return;
        }
        setCandidate(data.candidate);
        setExamMeta(data.exam);
      } catch (error) {
        console.error('Error fetching exam data:', error);
        alert('Failed to load exam data');
        router.push('/');
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [token, router]);

  const startExam = async () => {
    try {
      const res = await fetch('/api/exam/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token })
      });
      const data = await res.json();
      if (data?.error) {
        alert('Cannot start exam: ' + data.error);
        return;
      }
      // redirect to attempt page with sessionId
      router.push(`/exam/attempt/${data.sessionId}`);
    } catch (error) {
      console.error('Error starting exam:', error);
      alert('Failed to start exam');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading exam information...</p>
        </div>
      </div>
    );
  }

  if (!candidate) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center text-red-600">
          <p>Failed to load exam information.</p>
          <button 
            onClick={() => router.push('/')}
            className="mt-4 text-blue-600 hover:text-blue-700"
          >
            Return to Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-gray-100 py-8">
      <div className="max-w-3xl mx-auto bg-white rounded-2xl shadow-lg border border-gray-200 p-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Welcome to Your Exam</h1>
          <p className="text-gray-600">Please review the exam details below before starting</p>
        </div>

        <div className="bg-blue-50 rounded-xl p-6 mb-6 border border-blue-200">
          <h2 className="text-xl font-semibold text-blue-900 mb-4">Candidate Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-blue-700 mb-1">Full Name</label>
              <p className="text-lg font-semibold text-gray-900">{candidate.full_name}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-blue-700 mb-1">Applied Position</label>
              <p className="text-lg text-gray-900">{candidate.applied_position || 'Not specified'}</p>
            </div>
          </div>
        </div>

        <div className="bg-green-50 rounded-xl p-6 mb-6 border border-green-200">
          <h2 className="text-xl font-semibold text-green-900 mb-4">Exam Details</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-green-700 mb-1">Exam Title</label>
              <p className="text-lg font-semibold text-gray-900">{examMeta?.template?.title || 'Scheduled Exam'}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-green-700 mb-1">Duration</label>
              <p className="text-lg text-gray-900">{examMeta?.duration || 'N/A'} minutes</p>
            </div>
            {examMeta?.date && (
              <div>
                <label className="block text-sm font-medium text-green-700 mb-1">Exam Date</label>
                <p className="text-lg text-gray-900">{examMeta.date}</p>
              </div>
            )}
            {examMeta?.time && (
              <div>
                <label className="block text-sm font-medium text-green-700 mb-1">Start Time</label>
                <p className="text-lg text-gray-900">{examMeta.time}</p>
              </div>
            )}
          </div>
        </div>

        <div className="bg-yellow-50 rounded-xl p-6 mb-8 border border-yellow-200">
          <h3 className="text-lg font-semibold text-yellow-800 mb-3">Important Instructions</h3>
          <ul className="text-sm text-yellow-700 space-y-2">
            <li>• Ensure you have a stable internet connection</li>
            <li>• Do not refresh the page during the exam</li>
            <li>• The exam will be timed and auto-submitted when time expires</li>
            <li>• Use the question navigation to move between questions</li>
            <li>• Save your answers periodically</li>
          </ul>
        </div>

        <div className="text-center">
          <button 
            onClick={startExam}
            className="bg-green-600 hover:bg-green-700 text-white px-8 py-4 rounded-xl font-semibold text-lg transition-all duration-300 transform hover:scale-105 shadow-lg"
          >
            Start Exam Now
          </button>
          <p className="text-sm text-gray-500 mt-4">
            Once you start, the timer will begin and cannot be paused
          </p>
        </div>
      </div>
    </div>
  );
}