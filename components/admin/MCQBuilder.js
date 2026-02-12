// components/admin/MCQBuilder.js
export default function MCQBuilder({ question, onChange }) {
  const handleQuestionTextChange = (text) => {
    onChange({ question_text: text });
  };

  const handleChoiceChange = (choiceId, field, value) => {
    const updatedChoices = question.choices.map(choice =>
      choice.id === choiceId ? { ...choice, [field]: value } : choice
    );
    onChange({ choices: updatedChoices });
  };

  const handleCorrectAnswerChange = (choiceId, isCorrect) => {
    if (question.multiple) {
      // For multiple select, toggle the correct state
      const updatedChoices = question.choices.map(choice =>
        choice.id === choiceId ? { ...choice, is_correct: isCorrect } : choice
      );
      onChange({ choices: updatedChoices });
    } else {
      // For single select, set only one correct answer
      const updatedChoices = question.choices.map(choice => ({
        ...choice,
        is_correct: choice.id === choiceId
      }));
      onChange({ choices: updatedChoices });
    }
  };

  const addChoice = () => {
    const newChoice = {
      id: Date.now(),
      choice_text: '',
      is_correct: false
    };
    onChange({ choices: [...question.choices, newChoice] });
  };

  const removeChoice = (choiceId) => {
    if (question.choices.length > 2) {
      const updatedChoices = question.choices.filter(choice => choice.id !== choiceId);
      onChange({ choices: updatedChoices });
    }
  };

  return (
    <div className="space-y-4">
      {/* Question Text */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Question Text
        </label>
        <textarea
          value={question.question_text}
          onChange={(e) => handleQuestionTextChange(e.target.value)}
          placeholder="Enter your question here..."
          rows={3}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        />
      </div>

      {/* Image Upload (for image-based MCQs) */}
      {question.type === 'image_mcq' && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Question Image
          </label>
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center">
            <input
              type="file"
              accept="image/*"
              className="hidden"
              id={`image-upload-${question.id}`}
            />
            <label
              htmlFor={`image-upload-${question.id}`}
              className="cursor-pointer text-blue-600 hover:text-blue-700"
            >
              Click to upload image
            </label>
            <p className="text-xs text-gray-500 mt-1">PNG, JPG, GIF up to 5MB</p>
          </div>
        </div>
      )}

      {/* Choices */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Answer Choices {question.multiple ? '(Select multiple)' : '(Select one)'}
        </label>
        <div className="space-y-2">
          {question.choices.map((choice, index) => (
            <div key={choice.id} className="flex items-center space-x-3">
              <input
                type={question.multiple ? 'checkbox' : 'radio'}
                checked={choice.is_correct}
                onChange={(e) => handleCorrectAnswerChange(choice.id, e.target.checked)}
                className="text-blue-600 focus:ring-blue-500"
              />
              <input
                type="text"
                value={choice.choice_text}
                onChange={(e) => handleChoiceChange(choice.id, 'choice_text', e.target.value)}
                placeholder={`Option ${index + 1}`}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
              <button
                onClick={() => removeChoice(choice.id)}
                className="text-red-600 hover:text-red-700 p-2"
                disabled={question.choices.length <= 2}
              >
                ×
              </button>
            </div>
          ))}
        </div>
        
        <button
          onClick={addChoice}
          className="mt-2 text-blue-600 hover:text-blue-700 text-sm font-medium"
        >
          + Add Another Choice
        </button>
      </div>

      {/* Explanation (for answer review) */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Explanation (Optional)
        </label>
        <textarea
          value={question.explanation || ''}
          onChange={(e) => onChange({ explanation: e.target.value })}
          placeholder="Explain why the correct answer is right..."
          rows={2}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        />
      </div>
    </div>
  );
}