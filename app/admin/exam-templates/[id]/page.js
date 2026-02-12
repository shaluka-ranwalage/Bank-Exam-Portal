// app/admin/exam-templates/[id]/page.js
'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';

export default function TemplateDetailPage() {
  const [template, setTemplate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [debugInfo, setDebugInfo] = useState({});
  const params = useParams();
  const router = useRouter();

  useEffect(() => {
    if (params?.id) {
      fetchTemplate();
    }
  }, [params?.id]);

  const fetchTemplate = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      console.log('Token exists:', !!token);
      console.log('Template ID:', params.id);

      if (!token) {
        setError('Not authenticated. Please login again.');
        setLoading(false);
        return;
      }

      const response = await fetch(`/api/admin/exam-templates/${params.id}`, {
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      console.log('Response status:', response.status);
      
      const data = await response.json();
      console.log('Response data:', data);

      setDebugInfo({
        status: response.status,
        statusText: response.statusText,
        responseData: data
      });

      if (response.ok) {
        setTemplate(data);
      } else {
        setError(data.error || `API Error: ${response.status} ${response.statusText}`);
      }
    } catch (err) {
      console.error('Fetch error:', err);
      setError(`Network error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  // Helper function to get question type display name
  const getQuestionTypeDisplay = (type) => {
    const types = {
      'mcq': 'Multiple Choice (Single)',
      'multiple_select': 'Multiple Select',
      'true_false': 'True/False',
      'fill_blank': 'Fill in the Blank',
      'image_mcq': 'Image-based MCQ',
      'essay': 'Essay/Written'
    };
    return types[type] || type;
  };

  // Helper function to calculate total questions
  const calculateTotalQuestions = () => {
    if (!template?.exam_template_sections) return 0;
    return template.exam_template_sections.reduce((total, section) => {
      return total + (section.exam_template_questions?.length || 0);
    }, 0);
  };

  // Helper function to calculate total marks
  const calculateTotalMarks = () => {
    if (!template?.exam_template_sections) return 0;
    return template.exam_template_sections.reduce((total, section) => {
      const sectionMarks = section.exam_template_questions?.reduce((sectionTotal, question) => {
        return sectionTotal + (question.marks || 0);
      }, 0) || 0;
      return total + sectionMarks;
    }, 0);
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span className="ml-3">Loading template...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="bg-red-50 border border-red-200 rounded-xl p-6">
          <h2 className="text-red-800 font-semibold mb-2">Error: {error}</h2>
          <div className="text-sm text-red-600 space-y-1 mb-4">
            <p>Template ID: {params.id}</p>
            <p>Status: {debugInfo.status}</p>
            <p>Status Text: {debugInfo.statusText}</p>
          </div>
          
          {debugInfo.responseData && (
            <div className="bg-yellow-50 p-4 rounded mb-4">
              <h3 className="font-semibold mb-2">API Response:</h3>
              <pre className="text-xs overflow-auto">{JSON.stringify(debugInfo.responseData, null, 2)}</pre>
            </div>
          )}
          
          <div className="flex space-x-4">
            <button 
              onClick={fetchTemplate}
              className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
            >
              Retry
            </button>
            <Link href="/admin/exam-templates" className="text-blue-600 hover:text-blue-700 px-4 py-2 border border-blue-600 rounded hover:bg-blue-50">
              ← Back to Templates
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!template) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="text-center py-12">
          <div className="text-6xl mb-4">📝</div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">Template not found</h3>
          <Link href="/admin/exam-templates" className="text-blue-600 hover:text-blue-700">
            ← Back to Templates
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <Link href="/admin/exam-templates" className="text-blue-600 hover:text-blue-700 mb-4 inline-block">
            ← Back to Templates
          </Link>
          <h1 className="text-3xl font-bold text-gray-900">{template.title}</h1>
          <p className="text-gray-600 mt-2">{template.description}</p>
        </div>
        <div className="text-right">
          <div className="text-sm text-gray-500">Total Marks</div>
          <div className="text-2xl font-bold text-blue-600">{calculateTotalMarks()}</div>
        </div>
      </div>

      {/* Template Summary */}
      <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-6 shadow-lg border border-gray-200/50">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-900">{template.exam_template_sections?.length || 0}</div>
            <div className="text-sm text-gray-600">Sections</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-900">{calculateTotalQuestions()}</div>
            <div className="text-sm text-gray-600">Total Questions</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-900">{template.duration_minutes}</div>
            <div className="text-sm text-gray-600">Minutes</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-900">{template.pass_marks}</div>
            <div className="text-sm text-gray-600">Pass Marks</div>
          </div>
        </div>
      </div>

      {/* Sections and Questions */}
      <div className="space-y-6">
        {template.exam_template_sections?.map((section, sectionIndex) => (
          <div key={section.id} className="bg-white/80 backdrop-blur-sm rounded-3xl p-6 shadow-lg border border-gray-200/50">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-semibold text-gray-900">
                  {section.name || `Section ${sectionIndex + 1}`}
                </h2>
                {section.description && (
                  <p className="text-gray-600 mt-1">{section.description}</p>
                )}
              </div>
              <span className="text-sm text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
                {section.exam_template_questions?.length || 0} questions
              </span>
            </div>

            {/* Questions */}
            <div className="space-y-4">
              {section.exam_template_questions?.map((question, questionIndex) => (
                <div key={question.id} className="border border-gray-200 rounded-xl p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center space-x-3">
                      <span className="font-medium text-gray-900">Q{questionIndex + 1}</span>
                      <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                        {getQuestionTypeDisplay(question.question_type)}
                      </span>
                      <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">
                        {question.marks} marks
                      </span>
                    </div>
                  </div>

                  {/* Question Text */}
                  <div className="mb-4">
                    <p className="text-gray-700 font-medium">{question.question_text}</p>
                  </div>

                  {/* Choices for MCQ types */}
                  {(question.question_type === 'mcq' || 
                    question.question_type === 'multiple_select' || 
                    question.question_type === 'true_false' ||
                    question.question_type === 'image_mcq') && 
                    question.exam_template_question_choices?.length > 0 && (
                    <div className="space-y-2 ml-4">
                      <h4 className="text-sm font-medium text-gray-700 mb-2">Options:</h4>
                      {question.exam_template_question_choices.map((choice, choiceIndex) => (
                        <div 
                          key={choice.id}
                          className={`flex items-center space-x-3 p-2 rounded-lg ${
                            choice.is_correct 
                              ? 'bg-green-50 border border-green-200' 
                              : 'bg-gray-50 border border-gray-200'
                          }`}
                        >
                          <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                            choice.is_correct 
                              ? 'bg-green-500 border-green-500 text-white' 
                              : 'bg-white border-gray-300'
                          }`}>
                            {choice.is_correct && '✓'}
                          </div>
                          <span className={`flex-1 ${
                            choice.is_correct ? 'text-green-800 font-medium' : 'text-gray-700'
                          }`}>
                            {choice.choice_text}
                          </span>
                          {choice.is_correct && (
                            <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">
                              Correct
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Essay specific fields */}
                  {question.question_type === 'essay' && (
                    <div className="space-y-3 ml-4">
                      {question.word_limit && (
                        <div className="text-sm text-gray-600">
                          <span className="font-medium">Word Limit:</span> {question.word_limit}
                        </div>
                      )}
                      {question.marking_criteria && (
                        <div className="text-sm text-gray-600">
                          <span className="font-medium">Marking Criteria:</span> {question.marking_criteria}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Fill in the blank specific field */}
                  {question.question_type === 'fill_blank' && (
                    <div className="ml-4">
                      <div className="text-sm text-gray-600">
                        <span className="font-medium">Correct Answer:</span>{' '}
                        {question.exam_template_question_choices?.[0]?.choice_text || 'Not specified'}
                      </div>
                    </div>
                  )}

                  {/* Explanation */}
                  {question.explanation && (
                    <div className="mt-3 p-3 bg-blue-50 rounded-lg">
                      <h4 className="text-sm font-medium text-blue-800 mb-1">Explanation:</h4>
                      <p className="text-sm text-blue-700">{question.explanation}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Empty state for section */}
            {(!section.exam_template_questions || section.exam_template_questions.length === 0) && (
              <div className="text-center py-8 text-gray-500">
                <div className="text-4xl mb-2">❓</div>
                <p>No questions in this section</p>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Empty state for template */}
      {(!template.exam_template_sections || template.exam_template_sections.length === 0) && (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">📝</div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No sections found</h3>
          <p className="text-gray-600">This template doesn't have any sections or questions yet.</p>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex justify-between pt-6">
        <Link 
          href="/admin/exam-templates" 
          className="px-6 py-3 border border-gray-300 rounded-xl text-gray-700 hover:bg-gray-50 transition-colors duration-300"
        >
          ← Back to Templates
        </Link>
        <button
          onClick={() => router.push(`/admin/exam-templates/${template.id}/edit`)}
          className="px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors duration-300"
        >
          Edit Template
        </button>
      </div>
    </div>
  );
}