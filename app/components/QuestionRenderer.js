'use client';

export default function QuestionRenderer({ question, value, onChange }) {
  const handleChange = (e) => onChange(question.id, e.target.value);

  if (question.question_type === 'mcq') {
    return (
      <div className="border p-2 rounded">
        <p>{question.question_text}</p>
        {question.choices?.map((c, idx) => (
          <div key={idx}>
            <input type="radio" name={question.id} value={c.choice_text} checked={value === c.choice_text} onChange={handleChange} />
            <label>{c.choice_text}</label>
          </div>
        ))}
      </div>
    );
  }

  if (question.question_type === 'essay') {
    return (
      <div className="border p-2 rounded">
        <p>{question.question_text}</p>
        <textarea value={value || ''} onChange={handleChange} className="w-full p-2 border rounded"></textarea>
      </div>
    );
  }

  return (
    <div className="border p-2 rounded">
      <p>{question.question_text}</p>
      <input type="text" value={value || ''} onChange={handleChange} className="w-full p-2 border rounded" />
    </div>
  );
}
