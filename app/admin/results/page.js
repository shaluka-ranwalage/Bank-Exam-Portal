'use client';
import { useEffect, useState } from 'react';

export default function Results() {
  const [candidates, setCandidates] = useState([]);

  const fetchResults = async () => {
    const token = localStorage.getItem('adminToken');
    const res = await fetch('/api/admin/results', { headers: { Authorization: `Bearer ${token}` } });
    const data = await res.json();
    setCandidates(data);
  };

  useEffect(() => { fetchResults(); }, []);

  const exportCSV = () => {
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "Name,Email,Total Score,Passed\n";
    candidates.forEach(c => {
      csvContent += `${c.name},${c.email},${c.total_score},${c.passed}\n`;
    });
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "exam_results.csv");
    document.body.appendChild(link);
    link.click();
  };

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-4">Candidate Results</h2>
      <button onClick={exportCSV} className="mb-4 bg-green-600 text-white px-4 py-2 rounded">Export CSV</button>
      <table className="w-full border">
        <thead>
          <tr className="bg-gray-100">
            <th className="border p-2">Name</th>
            <th className="border p-2">Email</th>
            <th className="border p-2">Total Score</th>
            <th className="border p-2">Passed</th>
          </tr>
        </thead>
        <tbody>
          {candidates.map(c => (
            <tr key={c.id}>
              <td className="border p-2">{c.name}</td>
              <td className="border p-2">{c.email}</td>
              <td className="border p-2">{c.total_score}</td>
              <td className="border p-2">{c.passed ? 'Yes' : 'No'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
