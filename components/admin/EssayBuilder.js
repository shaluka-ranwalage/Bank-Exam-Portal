// components/admin/EssayBuilder.js
export default function EssayBuilder({ question, onChange }) {
  const handleChange = (field, value) => {
    onChange({ [field]: value });
  };

  return (
    <div className="space-y-4">
      {/* Question Text */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Essay Question
        </label>
        <textarea
          value={question.question_text}
          onChange={(e) => handleChange('question_text', e.target.value)}
          placeholder="Enter your essay question here..."
          rows={3}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        />
      </div>

      {/* Word Limit */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Word Limit
        </label>
        <input
          type="number"
          min="50"
          value={question.word_limit || 500}
          onChange={(e) => handleChange('word_limit', parseInt(e.target.value))}
          className="w-32 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        />
        <p className="text-sm text-gray-500 mt-1">
          Maximum words allowed for the answer
        </p>
      </div>

      {/* Marking Criteria for AI */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Marking Criteria (for AI Grading)
        </label>
        <textarea
          value={question.marking_criteria || ''}
          onChange={(e) => handleChange('marking_criteria', e.target.value)}
          placeholder="Provide specific criteria for AI grading. Example: 'Score based on grammar (30%), content accuracy (50%), and structure (20%)'"
          rows={4}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        />
        <p className="text-sm text-gray-500 mt-1">
          This helps the AI system grade essays consistently
        </p>
      </div>

      {/* Sample Answer (Optional) */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Sample Answer (Optional)
        </label>
        <textarea
          value={question.sample_answer || ''}
          onChange={(e) => handleChange('sample_answer', e.target.value)}
          placeholder="Provide a sample high-scoring answer..."
          rows={4}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        />
      </div>
    </div>
  );
}