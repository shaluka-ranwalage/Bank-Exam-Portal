// app/admin/schedule-exams/page.js
'use client';
import { useEffect, useState } from 'react';

export default function ScheduleExam() {
  const [templates, setTemplates] = useState([]);
  const [emailTemplates, setEmailTemplates] = useState([]);
  const [selectedTemplate, setSelectedTemplate] = useState('');
  const [selectedEmailTemplate, setSelectedEmailTemplate] = useState('');
  const [examDate, setExamDate] = useState('');
  const [examTime, setExamTime] = useState('');
  const [duration, setDuration] = useState('');
  const [examIdPrefix, setExamIdPrefix] = useState('EXAM');
  const [csvFile, setCsvFile] = useState(null);
  const [scheduling, setScheduling] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [debugInfo, setDebugInfo] = useState(null);
  const [selectedTemplateData, setSelectedTemplateData] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  // Update duration when template is selected and generate exam ID prefix
  useEffect(() => {
    if (selectedTemplate && selectedTemplateData) {
      const templateDuration = getTemplateProperty(selectedTemplateData, 'duration_minutes');
      setDuration(templateDuration?.toString() || '60');
      
      // Generate a default exam ID prefix based on template name
      const templateName = getTemplateProperty(selectedTemplateData, 'title', 'EXAM');
      const defaultPrefix = templateName.replace(/\s+/g, '_').toUpperCase().substring(0, 10);
      setExamIdPrefix(defaultPrefix);
    }
  }, [selectedTemplate, selectedTemplateData]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('adminToken');
      
      if (!token) {
        setError('Not authenticated. Please login again.');
        setLoading(false);
        return;
      }

      // Fetch exam templates
      const templatesRes = await fetch('/api/admin/exam-templates', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      // Fetch email templates
      const emailTemplatesRes = await fetch('/api/admin/email-templates', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (templatesRes.ok) {
        const templatesData = await templatesRes.json();
        setTemplates(Array.isArray(templatesData) ? templatesData : []);
      } else {
        console.error('❌ Failed to load templates:', templatesRes.status);
        throw new Error('Failed to load exam templates');
      }

      if (emailTemplatesRes.ok) {
        const emailTemplatesData = await emailTemplatesRes.json();
        setEmailTemplates(Array.isArray(emailTemplatesData) ? emailTemplatesData : []);
      } else {
        console.error('❌ Failed to load email templates:', emailTemplatesRes.status);
      }
    } catch (err) {
      console.error('Error fetching data:', err);
      setError('Failed to load templates. Please refresh the page.');
    } finally {
      setLoading(false);
    }
  };

  // Enhanced template property getter
  const getTemplateProperty = (template, property, fallback = 'N/A') => {
    if (!template) return fallback;
    
    const propertyVariations = {
      'title': ['title', 'name', 'template_name', 'exam_name'],
      'duration_minutes': ['duration_minutes', 'duration', 'exam_duration', 'time_limit'],
      'total_marks': ['total_marks', 'total_marks', 'max_marks', 'maximum_marks'],
      'pass_marks': ['pass_marks', 'passing_marks', 'minimum_marks'],
      'category': ['category', 'type', 'exam_type'],
      'description': ['description', 'desc', 'template_description']
    };

    const variations = propertyVariations[property] || [property];
    
    for (const variation of variations) {
      if (template[variation] !== undefined && template[variation] !== null) {
        return template[variation];
      }
    }
    
    return fallback;
  };

  const handleTemplateChange = async (templateId) => {
    setSelectedTemplate(templateId);
    setSelectedTemplateData(null);
    
    if (!templateId) {
      setDuration('');
      return;
    }

    try {
      const token = localStorage.getItem('adminToken');
      
      const response = await fetch(`/api/admin/template-by-id`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ templateId })
      });

      if (response.ok) {
        const templateData = await response.json();
        setSelectedTemplateData(templateData);
        const templateDuration = getTemplateProperty(templateData, 'duration_minutes');
        setDuration(templateDuration?.toString() || '60');
      } else {
        const basicTemplate = templates.find(t => t.id === templateId);
        if (basicTemplate) {
          setSelectedTemplateData(basicTemplate);
          const templateDuration = getTemplateProperty(basicTemplate, 'duration_minutes');
          setDuration(templateDuration?.toString() || '60');
        }
      }
    } catch (error) {
      const basicTemplate = templates.find(t => t.id === templateId);
      if (basicTemplate) {
        setSelectedTemplateData(basicTemplate);
        const templateDuration = getTemplateProperty(basicTemplate, 'duration_minutes');
        setDuration(templateDuration?.toString() || '60');
      }
    }
  };

  const handleExamIdPrefixChange = (e) => {
    const value = e.target.value;
    // Allow alphanumeric and underscore, max 20 characters
    if (/^[a-zA-Z0-9_]{0,20}$/.test(value)) {
      setExamIdPrefix(value.toUpperCase());
    }
  };

  const downloadExampleCsv = () => {
    const csvContent = "data:text/csv;charset=utf-8," +
      "name,email,nic\n" +
      "John Doe,john.doe@example.com,123456789V\n" +
      "Jane Smith,jane.smith@example.com,987654321V\n" +
      "Bob Johnson,bob.johnson@example.com,456123789V";

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "candidates_template.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (!file.name.toLowerCase().endsWith('.csv')) {
        setError('Please select a CSV file');
        setCsvFile(null);
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        setError('File size must be less than 5MB');
        setCsvFile(null);
        return;
      }
      setCsvFile(file);
      setError('');
      setDebugInfo(null);
    }
  };

  const triggerFileInput = () => {
    const fileInput = document.getElementById('csv-upload');
    if (fileInput) {
      fileInput.click();
    }
  };

  const handleDurationChange = (e) => {
    const value = e.target.value;
    if (value === '' || /^\d+$/.test(value)) {
      setDuration(value);
    }
  };

  const handleSchedule = async () => {
    setError('');
    setSuccess('');
    setDebugInfo(null);

    if (!selectedTemplate || !examDate || !examTime) {
      setError('Please fill all required fields (Exam Template, Date, and Time)');
      return;
    }

    if (!duration || parseInt(duration) < 1) {
      setError('Please enter a valid duration (minimum 1 minute)');
      return;
    }

    if (!examIdPrefix) {
      setError('Please enter an Exam ID Prefix');
      return;
    }

    if (!csvFile) {
      setError('Please upload a CSV file with candidate data to schedule the exam');
      return;
    }

    try {
      setScheduling(true);
      const token = localStorage.getItem('adminToken');
      
      if (!token) {
        throw new Error('Not authenticated. Please login again.');
      }

      let candidatesData = null;
      
      // Upload CSV file
      const formData = new FormData();
      formData.append('csv', csvFile);

      const uploadRes = await fetch('/api/admin/upload-candidates', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formData
      });

      const uploadData = await uploadRes.json();
      console.log('📥 Upload response:', uploadData);

      setDebugInfo({
        uploadStep: uploadData.debug || 'No debug info',
        uploadResponse: uploadData
      });

      if (!uploadData.success && uploadData.details?.successful === 0) {
        const errorMsg = uploadData.error || 'Upload failed - no candidates were processed';
        const details = uploadData.details?.errorDetails?.join(', ') || '';
        const duplicateDetails = uploadData.details?.duplicateDetails?.join(', ') || '';
        
        let fullError = `CSV upload failed: ${errorMsg}`;
        if (details) fullError += ` - ${details}`;
        if (duplicateDetails) fullError += ` - Duplicates: ${duplicateDetails}`;
        
        throw new Error(fullError);
      }

      candidatesData = uploadData;

      // Schedule the exam with exam ID prefix
      console.log('📅 Scheduling exam with prefix:', examIdPrefix);
      const scheduleRes = await fetch('/api/admin/schedule-exam', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          templateId: selectedTemplate,
          examIdPrefix: examIdPrefix, // Pass the custom prefix
          date: examDate,
          time: examTime,
          duration: parseInt(duration),
          emailTemplateId: selectedEmailTemplate || null,
          useUploadedCandidates: true,
          uploadedCandidateIds: candidatesData.details?.newCandidateIds || []
        })
      });

      const scheduleData = await scheduleRes.json();
      console.log('📅 Schedule response:', scheduleData);
      
      if (!scheduleRes.ok) {
        throw new Error(scheduleData.error || `HTTP error! status: ${scheduleRes.status}`);
      }

      if (scheduleData.success) {
        let successMessage = 'Exam scheduled successfully!';
        
        if (candidatesData.details?.successful > 0) {
          successMessage += ` ${candidatesData.details.successful} new candidates uploaded.`;
        }
        if (candidatesData.details?.duplicates > 0) {
          successMessage += ` ${candidatesData.details.duplicates} candidates were already in the system.`;
        }
        if (candidatesData.details?.errors > 0) {
          successMessage += ` ${candidatesData.details.errors} candidates failed to process.`;
        }
        
        // Show exam ID format
        successMessage += ` Exam ID Format: ${examIdPrefix}_${new Date(examDate).toISOString().slice(0, 10).replace(/-/g, '')}_******`;
        
        setSuccess(successMessage);
        
        // Reset form
        setSelectedTemplate('');
        setSelectedEmailTemplate('');
        setSelectedTemplateData(null);
        setExamDate('');
        setExamTime('');
        setDuration('');
        setExamIdPrefix('EXAM');
        setCsvFile(null);
        
        const fileInput = document.getElementById('csv-upload');
        if (fileInput) fileInput.value = '';
      } else {
        throw new Error(scheduleData.error || 'Failed to schedule exam');
      }
    } catch (err) {
      console.error('Error scheduling exam:', err);
      setError(err.message || 'Network error. Please try again.');
    } finally {
      setScheduling(false);
    }
  };

  const clearError = () => {
    setError('');
    setDebugInfo(null);
  };

  const clearSuccess = () => {
    setSuccess('');
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <h2 className="text-2xl font-bold mb-6">Schedule Exam</h2>
        <div className="flex items-center justify-center h-32">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span className="ml-3">Loading templates...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <h2 className="text-2xl font-bold mb-6">Schedule Exam</h2>
      
      {/* Status Messages */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4">
          <div className="flex justify-between items-start">
            <div className="flex items-center flex-1">
              <svg className="w-5 h-5 text-red-500 mr-2 flex-shrink-0" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
              <span className="text-red-800">{error}</span>
            </div>
            <button onClick={clearError} className="text-red-500 hover:text-red-700 ml-2 flex-shrink-0">×</button>
          </div>
        </div>
      )}

      {success && (
        <div className="bg-green-50 border border-green-200 rounded-xl p-4">
          <div className="flex justify-between items-start">
            <div className="flex items-center flex-1">
              <svg className="w-5 h-5 text-green-500 mr-2 flex-shrink-0" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <span className="text-green-800">{success}</span>
            </div>
            <button onClick={clearSuccess} className="text-green-500 hover:text-green-700 ml-2 flex-shrink-0">×</button>
          </div>
        </div>
      )}

      {/* Important Notice */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
        <div className="flex items-center">
          <svg className="w-5 h-5 text-blue-500 mr-2" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
          </svg>
          <div>
            <h3 className="font-semibold text-blue-800">Important Notice</h3>
            <p className="text-blue-700 text-sm mt-1">
              You must upload a CSV file with candidate data to schedule an exam. Each candidate will receive a unique exam ID.
            </p>
          </div>
        </div>
      </div>

      {/* Exam Details Section */}
      <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-6 shadow-lg border border-gray-200/50">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Exam Details</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Exam Template *
            </label>
            <select 
              value={selectedTemplate} 
              onChange={e => handleTemplateChange(e.target.value)} 
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              required
            >
              <option value="">-- Select Exam Template --</option>
              {templates.map(t => (
                <option key={t.id} value={t.id}>
                  {getTemplateProperty(t, 'title', 'Untitled Template')} ({getTemplateProperty(t, 'duration_minutes', 60)} min)
                </option>
              ))}
            </select>
            {templates.length === 0 && (
              <p className="text-xs text-orange-600 mt-1">
                No templates found. <a href="/admin/exam-templates/new" className="text-blue-600 hover:underline">Create a template first</a>
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email Template
            </label>
            <select 
              value={selectedEmailTemplate} 
              onChange={e => setSelectedEmailTemplate(e.target.value)} 
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">-- Default Email Template --</option>
              {emailTemplates.map(et => (
                <option key={et.id} value={et.id}>
                  {getTemplateProperty(et, 'name', 'Untitled Email Template')}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Exam ID Prefix *
            </label>
            <input 
              type="text" 
              value={examIdPrefix} 
              onChange={handleExamIdPrefixChange}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="EXAM"
              required
            />
            <p className="text-xs text-gray-500 mt-1">
              Each candidate will get: {examIdPrefix}_{examDate ? new Date(examDate).toISOString().slice(0, 10).replace(/-/g, '') : 'YYYYMMDD'}_UNIQUE_CODE
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Exam Date *
            </label>
            <input 
              type="date" 
              value={examDate} 
              onChange={e => setExamDate(e.target.value)} 
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              min={new Date().toISOString().split('T')[0]}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Start Time *
            </label>
            <input 
              type="time" 
              value={examTime} 
              onChange={e => setExamTime(e.target.value)} 
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Duration (minutes) *
            </label>
            <input 
              type="number" 
              value={duration} 
              onChange={handleDurationChange}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              min="1"
              placeholder="Enter duration in minutes"
              required
            />
          </div>
        </div>
      </div>

      {/* Candidate Selection Section */}
      <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-6 shadow-lg border border-gray-200/50">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Candidates *
          <span className="text-red-500 ml-1">(Required)</span>
        </h3>
        
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">
                {csvFile 
                  ? `Selected: ${csvFile.name} (${(csvFile.size / 1024).toFixed(2)} KB)`
                  : 'No CSV file selected. You must upload a CSV file to schedule an exam.'
                }
              </p>
              {!csvFile && (
                <p className="text-red-600 text-xs mt-1">
                  ⚠️ CSV file is required to schedule an exam
                </p>
              )}
            </div>
            
            <div className="flex space-x-3">
              <button
                onClick={triggerFileInput}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors font-medium text-sm"
              >
                {csvFile ? 'Change CSV File' : 'Choose CSV File'}
              </button>
              
              <button
                onClick={downloadExampleCsv}
                className="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors font-medium text-sm"
              >
                Download Template
              </button>
            </div>
          </div>

          <input
            id="csv-upload"
            type="file"
            accept=".csv"
            onChange={handleFileSelect}
            className="hidden"
            required
          />

          {csvFile && (
            <div className="bg-green-50 border border-green-200 rounded-xl p-4">
              <p className="text-green-800 text-sm">
                ✅ <strong>{csvFile.name}</strong> is ready to upload. 
                Each candidate will receive a unique exam ID with prefix: <strong>{examIdPrefix}</strong>
              </p>
            </div>
          )}

          {!csvFile && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-4">
              <p className="text-red-700 text-sm">
                📋 You must upload a CSV file with candidate data to schedule an exam. 
              </p>
            </div>
          )}

          {/* CSV Format Instructions */}
          <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4">
            <h4 className="font-semibold text-yellow-800 mb-2">CSV Format:</h4>
            <div className="text-sm text-yellow-700 space-y-1">
              <p><strong>Required columns:</strong> <code>name</code>, <code>email</code>, <code>nic</code></p>
              <p><strong>First row must be headers.</strong> Maximum file size: 5MB</p>
              <p>Download the template above for the correct format.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Schedule Button */}
      <button 
        onClick={handleSchedule} 
        disabled={!selectedTemplate || !examDate || !examTime || !duration || !examIdPrefix || !csvFile || scheduling}
        className="w-full bg-green-600 hover:bg-green-700 text-white px-6 py-4 rounded-xl font-semibold disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-300 flex items-center justify-center text-lg"
      >
        {scheduling ? (
          <>
            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
            Uploading CSV & Scheduling Exam...
          </>
        ) : (
          'Upload CSV & Schedule Exam'
        )}
      </button>

      {/* Quick Links */}
      <div className="flex justify-center space-x-4 text-sm">
        <a href="/admin/exam-templates" className="text-blue-600 hover:text-blue-700">Manage Exam Templates</a>
        <span className="text-gray-300">|</span>
        <a href="/admin/email-templates" className="text-blue-600 hover:text-blue-700">Manage Email Templates</a>
      </div>
    </div>
  );
}