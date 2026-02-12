// app/admin/email-templates/page.js
'use client';
import { useEffect, useState } from 'react';

export default function EmailTemplates() {
  const [templates, setTemplates] = useState([]);
  const [editing, setEditing] = useState(null);
  const [name, setName] = useState('');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchTemplates();
  }, []);

  const fetchTemplates = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      const res = await fetch('/api/admin/email-templates', {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (res.ok) {
        const data = await res.json();
        setTemplates(data);
      } else {
        setError('Failed to load templates');
      }
    } catch (err) {
      setError('Network error loading templates');
    } finally {
      setLoading(false);
    }
  };

  const editTemplate = (template) => {
    setEditing(template.id);
    setName(template.name);
    setSubject(template.subject);
    setBody(template.body);
  };

  const saveTemplate = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      const res = await fetch(`/api/admin/email-templates/${editing}`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json', 
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify({ name, subject, body })
      });

      if (res.ok) {
        setSuccess('Template updated successfully');
        setEditing(null);
        fetchTemplates();
      } else {
        setError('Failed to update template');
      }
    } catch (err) {
      setError('Network error updating template');
    }
  };

  const createTemplate = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      const res = await fetch('/api/admin/email-templates', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json', 
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify({ name, subject, body: body })
      });

      if (res.ok) {
        setSuccess('Template created successfully');
        setName('');
        setSubject('');
        setBody('');
        fetchTemplates();
      } else {
        setError('Failed to create template');
      }
    } catch (err) {
      setError('Network error creating template');
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="flex items-center justify-center h-32">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span className="ml-3">Loading templates...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Email Templates</h1>
          <p className="text-gray-600 mt-2">Manage email templates for exam invitations</p>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4">
          <div className="text-red-800">{error}</div>
        </div>
      )}

      {success && (
        <div className="bg-green-50 border border-green-200 rounded-xl p-4">
          <div className="text-green-800">{success}</div>
        </div>
      )}

      {/* Create/Edit Template Form */}
      <div className="bg-white rounded-xl p-6 shadow border">
        <h2 className="text-xl font-semibold mb-4">
          {editing ? 'Edit Template' : 'Create New Template'}
        </h2>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Template Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="e.g., Professional Invitation"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email Subject
            </label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="e.g., Your Exam Invitation - {{exam_name}}"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email Body (HTML)
            </label>
            <textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              rows={12}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-mono text-sm"
              placeholder="Enter HTML email content..."
            />
          </div>

          <div className="bg-blue-50 p-4 rounded-lg">
            <h3 className="font-semibold text-blue-800 mb-2">Available Variables:</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2 text-sm">
              <code className="bg-white px-2 py-1 rounded border">{"{{candidate_name}}"}</code>
              <code className="bg-white px-2 py-1 rounded border">{"{{exam_name}}"}</code>
              <code className="bg-white px-2 py-1 rounded border">{"{{exam_date}}"}</code>
              <code className="bg-white px-2 py-1 rounded border">{"{{start_time}}"}</code>
              <code className="bg-white px-2 py-1 rounded border">{"{{end_time}}"}</code>
              <code className="bg-white px-2 py-1 rounded border">{"{{duration}}"}</code>
              <code className="bg-white px-2 py-1 rounded border">{"{{exam_link}}"}</code>
            </div>
          </div>

          <div className="flex space-x-4">
            {editing ? (
              <>
                <button
                  onClick={saveTemplate}
                  className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700"
                >
                  Save Changes
                </button>
                <button
                  onClick={() => setEditing(null)}
                  className="bg-gray-500 text-white px-6 py-2 rounded-lg hover:bg-gray-600"
                >
                  Cancel
                </button>
              </>
            ) : (
              <button
                onClick={createTemplate}
                className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
              >
                Create Template
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Templates List */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Existing Templates</h2>
        {templates.map(template => (
          <div key={template.id} className="bg-white rounded-xl p-6 shadow border">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">{template.name}</h3>
                <p className="text-gray-600 text-sm mt-1">Subject: {template.subject}</p>
              </div>
              <button
                onClick={() => editTemplate(template)}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 text-sm"
              >
                Edit
              </button>
            </div>
            
            {editing === template.id && (
              <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                <div className="text-sm text-gray-600">
                  <strong>Preview:</strong>
                  <div 
                    className="mt-2 p-4 bg-white rounded border"
                    dangerouslySetInnerHTML={{ __html: body }}
                  />
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}