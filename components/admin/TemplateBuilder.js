// components/admin/TemplateBuilder.js
'use client';
import { useState } from 'react';
import TemplateBasicInfo from './TemplateBasicInfo';
import QuestionSection from './QuestionSection';
import TemplatePreview from './TemplatePreview';

export default function TemplateBuilder({ onSave, loading }) {
  const [currentStep, setCurrentStep] = useState(1);
  const [template, setTemplate] = useState({
    title: '',
    description: '',
    category: '',
    duration_minutes: 60,
    total_marks: 100,
    pass_marks: 50,
    sections: [
      {
        id: Date.now(),
        name: 'Section 1',
        description: '',
        questions: []
      }
    ]
  });

  const updateTemplate = (updates) => {
    setTemplate(prev => ({ ...prev, ...updates }));
  };

  const updateSection = (sectionId, updates) => {
    setTemplate(prev => ({
      ...prev,
      sections: prev.sections.map(section =>
        section.id === sectionId ? { ...section, ...updates } : section
      )
    }));
  };

  const addSection = () => {
    const newSection = {
      id: Date.now(),
      name: `Section ${template.sections.length + 1}`,
      description: '',
      questions: []
    };
    setTemplate(prev => ({
      ...prev,
      sections: [...prev.sections, newSection]
    }));
  };

  const addQuestion = (sectionId, questionType) => {
    const section = template.sections.find(s => s.id === sectionId);
    if (!section) return;

    const newQuestion = {
      id: Date.now(),
      type: questionType,
      question_text: '',
      marks: 1,
      ...getDefaultQuestionData(questionType)
    };

    updateSection(sectionId, {
      questions: [...section.questions, newQuestion]
    });
  };

  const updateQuestion = (sectionId, questionId, updates) => {
    const section = template.sections.find(s => s.id === sectionId);
    if (!section) return;

    const updatedQuestions = section.questions.map(q =>
      q.id === questionId ? { ...q, ...updates } : q
    );
    updateSection(sectionId, { questions: updatedQuestions });
  };

  const getDefaultQuestionData = (type) => {
    switch (type) {
      case 'mcq':
        return {
          choices: [
            { id: 1, choice_text: '', is_correct: false },
            { id: 2, choice_text: '', is_correct: false },
            { id: 3, choice_text: '', is_correct: false },
            { id: 4, choice_text: '', is_correct: false }
          ],
          multiple: false
        };
      case 'multiple_select':
        return {
          choices: [
            { id: 1, choice_text: '', is_correct: false },
            { id: 2, choice_text: '', is_correct: false },
            { id: 3, choice_text: '', is_correct: false },
            { id: 4, choice_text: '', is_correct: false }
          ],
          multiple: true
        };
      case 'true_false':
        return {
          choices: [
            { id: 1, choice_text: 'True', is_correct: false },
            { id: 2, choice_text: 'False', is_correct: false }
          ]
        };
      case 'essay':
        return {
          word_limit: 500,
          marking_criteria: ''
        };
      case 'fill_blank':
        return {
          blank_position: 0,
          correct_answer: ''
        };
      case 'image_mcq':
        return {
          choices: [
            { id: 1, choice_text: '', is_correct: false },
            { id: 2, choice_text: '', is_correct: false },
            { id: 3, choice_text: '', is_correct: false },
            { id: 4, choice_text: '', is_correct: false }
          ],
          multiple: false,
          image_url: ''
        };
      default:
        return {};
    }
  };

  const steps = [
    { id: 1, name: 'Basic Info', description: 'Template details' },
    { id: 2, name: 'Build Questions', description: 'Add questions and sections' },
    { id: 3, name: 'Preview', description: 'Review template' }
  ];

  return (
    <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-lg border border-gray-200/50 overflow-hidden">
      {/* Progress Steps */}
      <div className="border-b border-gray-200">
        <nav className="flex overflow-x-auto">
          {steps.map((step, index) => (
            <div key={step.id} className="flex flex-1">
              <button
                onClick={() => setCurrentStep(step.id)}
                className={`flex-1 px-6 py-4 text-sm font-medium text-center min-w-0 ${
                  currentStep === step.id
                    ? 'bg-blue-50 text-blue-700 border-b-2 border-blue-700'
                    : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                } ${index !== steps.length - 1 ? 'border-r border-gray-200' : ''}`}
              >
                <div className="flex items-center justify-center space-x-2">
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs ${
                    currentStep === step.id
                      ? 'bg-blue-700 text-white'
                      : 'bg-gray-200 text-gray-600'
                  }`}>
                    {step.id}
                  </div>
                  <span>{step.name}</span>
                </div>
              </button>
            </div>
          ))}
        </nav>
      </div>

      {/* Step Content */}
      <div className="p-6">
        {currentStep === 1 && (
          <TemplateBasicInfo
            template={template}
            onChange={updateTemplate}
            onNext={() => setCurrentStep(2)}
          />
        )}

        {currentStep === 2 && (
          <div className="space-y-6">
            {template.sections.map((section, index) => (
              <QuestionSection
                key={section.id}
                section={section}
                sectionIndex={index}
                onUpdate={(updates) => updateSection(section.id, updates)}
                onAddQuestion={(type) => addQuestion(section.id, type)}
                onUpdateQuestion={(questionId, updates) => updateQuestion(section.id, questionId, updates)}
                onRemoveSection={() => {
                  if (template.sections.length > 1) {
                    setTemplate(prev => ({
                      ...prev,
                      sections: prev.sections.filter(s => s.id !== section.id)
                    }));
                  }
                }}
              />
            ))}

            <button
              onClick={addSection}
              className="w-full py-4 border-2 border-dashed border-gray-300 rounded-xl text-gray-500 hover:text-gray-700 hover:border-gray-400 transition-all duration-300"
            >
              + Add Another Section
            </button>

            <div className="flex justify-between pt-6">
              <button
                onClick={() => setCurrentStep(1)}
                className="px-6 py-3 border border-gray-300 rounded-xl text-gray-700 hover:bg-gray-50 transition-colors duration-300"
              >
                Back
              </button>
              <button
                onClick={() => setCurrentStep(3)}
                className="px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors duration-300"
              >
                Preview Template
              </button>
            </div>
          </div>
        )}

        {currentStep === 3 && (
          <TemplatePreview
            template={template}
            onBack={() => setCurrentStep(2)}
            onSave={onSave}
            loading={loading}
          />
        )}
      </div>
    </div>
  );
}