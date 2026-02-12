// components/admin/QuestionSection.js
import { useState } from 'react';
import MCQBuilder from './MCQBuilder';
import EssayBuilder from './EssayBuilder';

export default function QuestionSection({ section, sectionIndex, onUpdate, onAddQuestion, onUpdateQuestion, onRemoveSection }) {
  const [expanded, setExpanded] = useState(true);

  const questionTypes = [
    { id: 'mcq', name: 'Multiple Choice (Single)', icon: '🔘' },
    { id: 'multiple_select', name: 'Multiple Select', icon: '☑️' },
    { id: 'true_false', name: 'True/False', icon: '❓' },
    { id: 'fill_blank', name: 'Fill in the Blank', icon: '📝' },
    { id: 'image_mcq', name: 'Image-based MCQ', icon: '🖼️' },
    { id: 'essay', name: 'Essay/Written', icon: '📄' }
  ];

  const handleSectionUpdate = (field, value) => {
    onUpdate({ [field]: value });
  };

  const getQuestionComponent = (question, onQuestionUpdate) => {
    switch (question.type) {
      case 'mcq':
      case 'multiple_select':
      case 'true_false':
      case 'image_mcq':
      case 'fill_blank':
        return (
          <MCQBuilder
            question={question}
            onChange={onQuestionUpdate}
          />
        );
      case 'essay':
        return (
          <EssayBuilder
            question={question}
            onChange={onQuestionUpdate}
          />
        );
      default:
        return <div>Unsupported question type</div>;
    }
  };

  return (
    <div className="border border-gray-200 rounded-xl overflow-hidden">
      {/* Section Header */}
      <div className="bg-gray-50 px-6 py-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => setExpanded(!expanded)}
              className="text-gray-500 hover:text-gray-700"
            >
              {expanded ? '▼' : '►'}
            </button>
            <div className="flex items-center space-x-3">
              <input
                type="text"
                value={section.name}
                onChange={(e) => handleSectionUpdate('name', e.target.value)}
                className="text-lg font-semibold bg-transparent border-none focus:outline-none focus:ring-0"
                placeholder="Section Name"
              />
              <span className="text-sm text-gray-500 bg-white px-2 py-1 rounded">
                {section.questions.length} questions
              </span>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={onRemoveSection}
              className="text-red-600 hover:text-red-700 text-sm font-medium"
            >
              Remove Section
            </button>
          </div>
        </div>
        
        <div className="mt-2">
          <input
            type="text"
            value={section.description}
            onChange={(e) => handleSectionUpdate('description', e.target.value)}
            placeholder="Section description (optional)"
            className="w-full text-sm bg-transparent border-none focus:outline-none focus:ring-0 text-gray-600"
          />
        </div>
      </div>

      {expanded && (
        <div className="p-6">
          {/* Question Type Selector */}
          <div className="mb-6">
            <h4 className="text-sm font-medium text-gray-700 mb-3">Add Question</h4>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2">
              {questionTypes.map(type => (
                <button
                  key={type.id}
                  onClick={() => onAddQuestion(type.id)}
                  className="p-3 border border-gray-200 rounded-lg text-center hover:border-blue-500 hover:bg-blue-50 transition-colors duration-200"
                >
                  <div className="text-2xl mb-1">{type.icon}</div>
                  <div className="text-xs text-gray-700">{type.name}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Questions List */}
          <div className="space-y-4">
            {section.questions.map((question, qIndex) => (
              <div key={question.id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center space-x-3">
                    <span className="text-sm font-medium text-gray-500">Q{qIndex + 1}</span>
                    <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                      {question.type.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')}
                    </span>
                    <input
                      type="number"
                      min="1"
                      value={question.marks}
                      onChange={(e) => onUpdateQuestion(question.id, { marks: parseInt(e.target.value) })}
                      className="w-16 px-2 py-1 border border-gray-300 rounded text-sm"
                      placeholder="Marks"
                    />
                  </div>
                  <button
                    onClick={() => {
                      const updatedQuestions = section.questions.filter(q => q.id !== question.id);
                      onUpdate({ questions: updatedQuestions });
                    }}
                    className="text-red-600 hover:text-red-700 text-sm"
                  >
                    Remove
                  </button>
                </div>

                {getQuestionComponent(question, (updates) => 
                  onUpdateQuestion(question.id, updates)
                )}
              </div>
            ))}

            {section.questions.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                <div className="text-4xl mb-2">📝</div>
                <p>No questions added yet</p>
                <p className="text-sm">Click on a question type above to get started</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}