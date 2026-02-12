// components/admin/TemplatePreview.js
export default function TemplatePreview({ template, onBack, onSave, loading }) {
  const calculateTotalMarks = () => {
    return template.sections.reduce((total, section) => {
      return total + section.questions.reduce((sectionTotal, question) => {
        return sectionTotal + (question.marks || 0);
      }, 0);
    }, 0);
  };

  const getQuestionTypeDisplay = (type) => {
    const types = {
      'mcq': 'Multiple Choice',
      'multiple_select': 'Multiple Select', 
      'true_false': 'True/False',
      'fill_blank': 'Fill in Blank',
      'image_mcq': 'Image MCQ',
      'essay': 'Essay'
    };
    return types[type] || type;
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-xl font-semibold text-gray-900 mb-2">Template Preview</h3>
        <p className="text-gray-600">Review your exam template before saving</p>
      </div>

      {/* Template Summary */}
      <div className="bg-blue-50 rounded-xl p-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
          <div>
            <div className="text-2xl font-bold text-blue-600">{template.sections.length}</div>
            <div className="text-sm text-blue-800">Sections</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-blue-600">
              {template.sections.reduce((total, section) => total + section.questions.length, 0)}
            </div>
            <div className="text-sm text-blue-800">Total Questions</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-blue-600">{calculateTotalMarks()}</div>
            <div className="text-sm text-blue-800">Calculated Marks</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-blue-600">{template.duration_minutes}</div>
            <div className="text-sm text-blue-800">Minutes</div>
          </div>
        </div>
      </div>

      {/* Template Details */}
      <div className="space-y-6">
        <div className="border border-gray-200 rounded-xl p-6">
          <h4 className="text-lg font-semibold text-gray-900 mb-4">Template Information</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-700">Title</label>
              <p className="text-gray-900">{template.title || 'Not set'}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Category</label>
              <p className="text-gray-900">
                {template.category ? template.category.split('-').map(word => 
                  word.charAt(0).toUpperCase() + word.slice(1)
                ).join(' ') : 'Not set'}
              </p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Duration</label>
              <p className="text-gray-900">{template.duration_minutes} minutes</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Pass Marks</label>
              <p className="text-gray-900">{template.pass_marks} / {template.total_marks}</p>
            </div>
          </div>
        </div>

        {/* Sections Preview */}
        {template.sections.map((section, sectionIndex) => (
          <div key={section.id} className="border border-gray-200 rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-lg font-semibold text-gray-900">
                {section.name || `Section ${sectionIndex + 1}`}
              </h4>
              <span className="text-sm text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
                {section.questions.length} questions
              </span>
            </div>
            
            {section.description && (
              <p className="text-gray-600 mb-4">{section.description}</p>
            )}

            <div className="space-y-4">
              {section.questions.map((question, qIndex) => (
                <div key={question.id} className="border-l-4 border-blue-500 pl-4 py-2">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <span className="font-medium text-gray-900">Q{qIndex + 1}</span>
                        <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                          {getQuestionTypeDisplay(question.type)}
                        </span>
                        <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">
                          {question.marks} marks
                        </span>
                      </div>
                      <p className="text-gray-700 mb-2">{question.question_text}</p>
                      
                      {question.type !== 'essay' && question.choices && (
                        <div className="space-y-1 ml-4">
                          {question.choices.map((choice, cIndex) => (
                            <div key={choice.id} className="flex items-center space-x-2">
                              <span className={`w-4 h-4 rounded border ${
                                choice.is_correct 
                                  ? 'bg-green-500 border-green-500' 
                                  : 'bg-white border-gray-300'
                              }`}></span>
                              <span className={`text-sm ${
                                choice.is_correct ? 'text-green-700 font-medium' : 'text-gray-600'
                              }`}>
                                {choice.choice_text}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Action Buttons */}
      <div className="flex justify-between pt-6">
        <button
          onClick={onBack}
          className="px-6 py-3 border border-gray-300 rounded-xl text-gray-700 hover:bg-gray-50 transition-colors duration-300"
        >
          Back to Questions
        </button>
        <button
          onClick={onSave}
          disabled={loading || calculateTotalMarks() === 0}
          className="px-6 py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-300"
        >
          {loading ? 'Saving...' : 'Save Template'}
        </button>
      </div>

      {calculateTotalMarks() === 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4">
          <p className="text-yellow-800 text-sm">
            ⚠️ Please add at least one question with marks before saving.
          </p>
        </div>
      )}
    </div>
  );
}