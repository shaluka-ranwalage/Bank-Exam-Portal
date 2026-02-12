'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function ExamStart({ params }) {
  const { token } = params;
  const [candidate, setCandidate] = useState(null);
  const [error, setError] = useState('');
  const router = useRouter();

  useEffect(() => {
    fetchCandidate();
  }, []);

  const fetchCandidate = async () => {
    try {
      const res = await fetch(`/api/exam/validate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token })
      });
      const data = await res.json();
      if (data.error) setError(data.error);
      else setCandidate(data);
    } catch (err) {
      setError('Validation failed');
    }
  };

  const startExam = () => {
    router.push(`/exam/attempt/${candidate.id}`);
  };

  if (error) return <p className="p-6 text-red-500">{error}</p>;
  if (!candidate) return <p className="p-6">Loading...</p>;

  return (
    <div className="p-6 max-w-xl mx-auto">
      <h2 className="text-2xl font-bold mb-4">Welcome, {candidate.name}</h2>
      <p>Exam starts at: {candidate.exam_date} {candidate.start_time}</p>
      <p>Duration: {candidate.duration_minutes} minutes</p>
      <button onClick={startExam} className="mt-4 bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700">
        Start Exam
      </button>
    </div>
  );
}
