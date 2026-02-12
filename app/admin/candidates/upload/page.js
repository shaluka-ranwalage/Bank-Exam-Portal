'use client';
import { useState } from 'react';

export default function CandidatesPage() {
  const [file, setFile] = useState(null);

  const handleUpload = async () => {
    if (!file) return alert('Select a CSV file first');
    const formData = new FormData();
    formData.append('csv', file);

    const res = await fetch('/api/admin/upload-candidates', {
      method: 'POST',
      body: formData
    });

    const data = await res.json();
    if (data.success) alert('Candidates uploaded successfully');
    else alert('Upload failed');
  };

  return (
    <div>
      <h2 className="text-2xl font-bold mb-4">Candidate Management</h2>
      <input type="file" accept=".csv" onChange={e => setFile(e.target.files[0])} className="mb-4" />
      <button onClick={handleUpload} className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700">
        Upload Candidates
      </button>
    </div>
  );
}
