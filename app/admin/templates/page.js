'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function Templates() {
  const [templates, setTemplates] = useState([]);
  const router = useRouter();

  const fetchTemplates = async () => {
    const token = localStorage.getItem('adminToken');
    const res = await fetch('/api/admin/templates', {
      headers: { Authorization: `Bearer ${token}` }
    });
    const data = await res.json();
    setTemplates(data);
  };

  useEffect(() => {
    fetchTemplates();
  }, []);

  return (
    <div className="p-6">
      <h2 className="text-2xl mb-4 font-bold">Exam Templates</h2>
      <button onClick={() => router.push('/admin/templates/new')} className="mb-4 bg-blue-600 text-white py-2 px-4 rounded">Add Template</button>
      <ul>
        {templates.map(t => (
          <li key={t.id} className="border p-2 mb-2 rounded">{t.name} - Duration: {t.duration_minutes} min - Pass: {t.pass_mark}</li>
        ))}
      </ul>
    </div>
  );
}
