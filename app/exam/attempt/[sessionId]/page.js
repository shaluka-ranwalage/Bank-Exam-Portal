// app/exam/attempt/[sessionId]/page.js
'use client';
import { useEffect, useState, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';

export default function ExamAttempt() {
  const [sessionId, setSessionId] = useState(null);
  const [candidate, setCandidate] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [timeLeft, setTimeLeft] = useState(60 * 60); // seconds
  const [answers, setAnswers] = useState({});
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const mounted = useRef(false);
  const params = useParams();
  const router = useRouter();

  useEffect(() => {
    // Extract sessionId from params Promise
    const extractSessionId = async () => {
      try {
        const resolvedParams = await params;
        setSessionId(resolvedParams.sessionId);
      } catch (error) {
        console.error('Error extracting sessionId:', error);
        setError('Invalid session');
        setLoading(false);
      }
    };
    
    extractSessionId();
  }, [params]);

  useEffect(() => {
    if (!sessionId) return;

    async function init() {
      try {
        setLoading(true);
        console.log('🔄 Fetching session info for:', sessionId);
        
        const res = await fetch('/api/exam/session-info', { 
          method: 'POST', 
          headers: {'content-type':'application/json'}, 
          body: JSON.stringify({ sessionId }) 
        });

        console.log('📡 Response status:', res.status);
        
        if (!res.ok) {
          throw new Error(`HTTP error! status: ${res.status}`);
        }

        const text = await res.text();
        console.log('📄 Response text:', text);

        if (!text) {
          throw new Error('Empty response from server');
        }

        const data = JSON.parse(text);
        console.log('📊 Parsed data:', data);

        if (data?.error) {
          setError(data.error);
          return;
        }

        if (!data.candidate) {
          throw new Error('No candidate data received');
        }

        setCandidate(data.candidate);
        setQuestions(data.questions || []);
        setTimeLeft((data.duration || 60) * 60);
        
      } catch (err) {
        console.error('❌ Error initializing exam:', err);
        setError(err.message || 'Failed to load exam');
        router.push('/');
      } finally {
        setLoading(false);
      }
    }
    init();
  }, [sessionId, router]);

  // timer
  useEffect(() => {
    if (!mounted.current || !sessionId) return;
    mounted.current = true;
    
    const id = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) {
          clearInterval(id);
          handleSubmit();
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    
    return () => clearInterval(id);
  }, [sessionId]);

  const current = questions[currentIndex] || {};
  const minutes = Math.floor(timeLeft / 60);
  const seconds = String(timeLeft % 60).padStart(2, '0');

  const setAnswer = (qid, value) => {
    setAnswers(prev => ({ ...prev, [qid]: value }));
  };

  const goto = (i) => setCurrentIndex(i);

  async function handleSave() {
    try {
      await fetch('/api/exam/save-answer', { 
        method: 'POST', 
        headers: {'content-type':'application/json'}, 
        body: JSON.stringify({ sessionId, candidateId: candidate?.id, answers }) 
      });
      console.log('💾 Answers saved');
    } catch (error) {
      console.error('❌ Error saving answers:', error);
    }
  }

  async function handleSubmit() {
    try {
      await handleSave();
      await fetch('/api/exam/submit', { 
        method: 'POST', 
        headers: {'content-type':'application/json'}, 
        body: JSON.stringify({ sessionId, candidateId: candidate?.id }) 
      });
      alert('Submitted — thank you');
      router.push('/');
    } catch (error) {
      console.error('❌ Error submitting exam:', error);
      alert('Error submitting exam. Please try again.');
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading exam...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center text-red-600">
          <p className="text-xl font-semibold mb-2">Exam Error</p>
          <p>{error}</p>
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

  if (!candidate) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center text-red-600">
          <p>Failed to load candidate information.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-8">
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-4 gap-6 px-4">
        {/* Main question area */}
        <div className="lg:col-span-3 bg-white p-6 rounded shadow">
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="text-sm text-slate-500">Candidate</div>
              <div className="text-lg font-semibold text-slate-800">{candidate?.full_name || 'Candidate'}</div>
            </div>
            <div className="text-right">
              <div className="text-sm text-slate-500">Time left</div>
              <div className="text-xl font-bold text-rose-600">{minutes}:{seconds}</div>
            </div>
          </div>

          <hr className="my-4" />

          <div>
            <div className="mb-3 text-slate-600">Q{currentIndex + 1}. <span className="font-semibold text-slate-800">{current?.text}</span></div>

            {/* MCQ */}
            {current.type === 'mcq' && (current.choices || []).map((c, i) => (
              <label key={i} className="block p-3 border rounded mb-2 hover:bg-slate-50 cursor-pointer">
                <input
                  type={current.multiple ? 'checkbox' : 'radio'}
                  name={`q-${current.id}`}
                  checked={ current.multiple
                    ? (answers[current.id] || []).includes(c)
                    : answers[current.id] === c
                  }
                  onChange={(e) => {
                    if (current.multiple) {
                      const prev = answers[current.id] || [];
                      if (e.target.checked) setAnswer(current.id, [...prev, c]);
                      else setAnswer(current.id, prev.filter(x => x !== c));
                    } else {
                      setAnswer(current.id, c);
                    }
                  }}
                  className="mr-3"
                />
                <span className="text-slate-700">{c}</span>
              </label>
            ))}

            {/* Essay */}
            {current.type === 'essay' && (
              <textarea 
                className="w-full p-3 border rounded h-40" 
                value={answers[current.id] || ''} 
                onChange={(e) => setAnswer(current.id, e.target.value)} 
                placeholder="Type your answer here..."
              />
            )}

            {/* Navigation */}
            <div className="mt-6 flex justify-between items-center">
              <div className="flex gap-2">
                <button 
                  onClick={() => { if (currentIndex>0) setCurrentIndex(currentIndex-1); }} 
                  className="px-4 py-2 bg-slate-100 rounded hover:bg-slate-200 disabled:opacity-50"
                  disabled={currentIndex === 0}
                >
                  Previous
                </button>
                <button 
                  onClick={() => { if (currentIndex < questions.length -1) setCurrentIndex(currentIndex+1); }} 
                  className="px-4 py-2 bg-slate-100 rounded hover:bg-slate-200 disabled:opacity-50"
                  disabled={currentIndex === questions.length - 1}
                >
                  Next
                </button>
              </div>

              <div className="flex gap-2">
                <button onClick={handleSave} className="px-4 py-2 bg-amber-100 rounded hover:bg-amber-200">
                  Save
                </button>
                <button onClick={handleSubmit} className="px-4 py-2 bg-rose-600 text-white rounded hover:bg-rose-700">
                  Submit
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Side question map */}
        <aside className="bg-white p-4 rounded shadow">
          <div className="text-sm text-slate-500 mb-3">Question map</div>
          <div className="grid grid-cols-5 gap-2">
            {questions.map((q, i) => {
              const answered = answers[q.id] ? true : false;
              return (
                <button 
                  key={q.id} 
                  onClick={() => goto(i)} 
                  className={`h-10 w-10 rounded ${
                    i===currentIndex ? 'bg-indigo-600 text-white' : 
                    answered ? 'bg-green-50 text-green-600 border border-green-200' : 
                    'bg-slate-100 text-slate-700 border border-slate-200'
                  } hover:scale-105 transition-transform`}
                >
                  {i+1}
                </button>
              );
            })}
          </div>

          <div className="mt-4 text-xs text-slate-500">
            Tip: Use the question map to jump between questions. Unanswered questions are grey.
          </div>
        </aside>
      </div>
    </div>
  );
}