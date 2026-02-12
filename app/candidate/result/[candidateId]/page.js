'use client';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';

export default function CandidateResult() {
  const params = useParams();
  const [result, setResult] = useState(null);

  useEffect(() => {
    fetchResult();
  }, []);

  const fetchResult = async () => {
    const res = await fetch(`/api/candidate/result/${params.candidateId}`);
    const data = await res.json();
    setResult(data);
  };

  if (!result) return <p className="p-6">Loading result...</p>;

  return (
    <div className="p-6 max-w-xl mx-auto text-center">
      <h2 className="text-2xl font-bold mb-4">Exam Result</h2>
      <p>Name: {result.name}</p>
      <p>Total Score: {result.total_score}</p>
      <p>Status: {result.passed ? 'Passed' : 'Failed'}</p>
    </div>
  );
}
