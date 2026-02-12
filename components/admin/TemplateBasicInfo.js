// components/admin/TemplateBasicInfo.js
export default function TemplateBasicInfo({ template, onChange, onNext }) {
  const categories = [
    'banking-assistant',
    'trainee', 
    'management-trainee',
    'internal-promotion',
    'other'
  ];

  // Safe defaults for template properties
  const safeTemplate = {
    title: template?.title || '',
    description: template?.description || '',
    category: template?.category || '',
    duration_minutes: template?.duration_minutes || 60,
    total_marks: template?.total_marks || 100,
    pass_marks: template?.pass_marks || 50,
  };

  const handleChange = (field, value) => {
    onChange({ [field]: value });
  };

  const isFormValid = () => {
    return safeTemplate.title && safeTemplate.category && safeTemplate.duration_minutes > 0 && 
           safeTemplate.total_marks > 0 && safeTemplate.pass_marks > 0;
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-xl font-semibold text-gray-900 mb-4">Template Basic Information</h3>
        <p className="text-gray-600 mb-6">Define the basic details of your exam template</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Title */}
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Template Title *
          </label>
          <input
            type="text"
            value={safeTemplate.title}
            onChange={(e) => handleChange('title', e.target.value)}
            placeholder="e.g., Banking Assistant Entrance Exam 2024"
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        {/* Description */}
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Description
          </label>
          <textarea
            value={safeTemplate.description}
            onChange={(e) => handleChange('description', e.target.value)}
            placeholder="Brief description of this exam template..."
            rows={3}
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        {/* Category */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Category *
          </label>
          <select
            value={safeTemplate.category}
            onChange={(e) => handleChange('category', e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="">Select a category</option>
            {categories.map(category => (
              <option key={category} value={category}>
                {category.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')}
              </option>
            ))}
          </select>
        </div>

        {/* Duration */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Duration (minutes) *
          </label>
          <input
            type="number"
            min="1"
            value={safeTemplate.duration_minutes}
            onChange={(e) => handleChange('duration_minutes', parseInt(e.target.value) || 60)}
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        {/* Total Marks */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Total Marks *
          </label>
          <input
            type="number"
            min="1"
            value={safeTemplate.total_marks}
            onChange={(e) => handleChange('total_marks', parseInt(e.target.value) || 100)}
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        {/* Pass Marks */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Pass Marks *
          </label>
          <input
            type="number"
            min="1"
            max={safeTemplate.total_marks}
            value={safeTemplate.pass_marks}
            onChange={(e) => handleChange('pass_marks', parseInt(e.target.value) || 50)}
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
          <p className="text-sm text-gray-500 mt-1">
            Minimum marks required to pass: {safeTemplate.pass_marks} / {safeTemplate.total_marks}
          </p>
        </div>
      </div>

      <div className="flex justify-end pt-6">
        <button
          onClick={onNext}
          disabled={!isFormValid()}
          className="px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-300"
        >
          Continue to Questions
        </button>
      </div>
    </div>
  );
}