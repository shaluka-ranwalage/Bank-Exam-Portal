// app/admin/exam-links/page.js
'use client';
import { useEffect, useState } from 'react';

export default function ExamLinks() {
  const [links, setLinks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchExamLinks();
  }, []);

  const fetchExamLinks = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch('/api/admin/exam-links', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      
      if (response.ok) {
        const data = await response.json();
        setLinks(data);
      }
    } catch (error) {
      console.error('Error fetching exam links:', error);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    alert('Link copied to clipboard!');
  };

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto p-6">
        <h1 className="text-2xl font-bold mb-4">Exam Links</h1>
        <div className="flex items-center justify-center h-32">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span className="ml-3">Loading exam links...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">Exam Links</h1>
      
      <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Candidate
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Exam Date
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Exam Link
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {links.map((link) => (
              <tr key={link.link_id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap">
                  <div>
                    <div className="font-medium text-gray-900">{link.candidate_name}</div>
                    <div className="text-sm text-gray-500">{link.candidate_email}</div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-900">{link.exam_date}</div>
                  <div className="text-sm text-gray-500">{link.start_time} - {link.end_time}</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`px-2 py-1 text-xs rounded-full ${
                    link.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                    link.status === 'started' ? 'bg-blue-100 text-blue-800' :
                    link.status === 'submitted' ? 'bg-green-100 text-green-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {link.status}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <code className="text-sm bg-gray-100 px-2 py-1 rounded">
                    {link.exam_token}
                  </code>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm">
                  <button
                    onClick={() => copyToClipboard(`${window.location.origin}/exam/${link.exam_token}`)}
                    className="text-blue-600 hover:text-blue-900 mr-3"
                  >
                    Copy Link
                  </button>
                  <a
                    href={`/test-exam/${link.exam_token}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-green-600 hover:text-green-900"
                  >
                    Test Link
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        
        {links.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            No exam links found. Schedule an exam first.
          </div>
        )}
      </div>
    </div>
  );
}