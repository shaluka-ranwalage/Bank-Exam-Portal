// app/api/exam/session-info/route.js
import { NextResponse } from 'next/server';
import { supabaseServer } from '@/utils/supabaseServer';

export async function POST(req) {
  try {
    console.log('🔄 Session-info API called');
    
    const { sessionId } = await req.json();
    console.log('📋 Session ID:', sessionId);

    if (!sessionId) {
      return NextResponse.json({ error: 'Missing sessionId' }, { status: 400 });
    }

    const supabase = supabaseServer();

    // Get the candidate exam link with relationships
    const { data: link, error: linkError } = await supabase
      .from('candidate_exam_links')
      .select(`
        *,
        candidates(*),
        scheduled_exams(
          *,
          exam_templates(*)
        )
      `)
      .eq('id', sessionId)
      .single();

    if (linkError || !link) {
      console.error('❌ Error fetching link:', linkError);
      return NextResponse.json({ error: 'Session not found' }, { status: 404 });
    }

    console.log('✅ Link found, template ID:', link.scheduled_exams?.template_id);

    // Get questions with their choices from the database tables
    const { data: sections, error: sectionsError } = await supabase
      .from('exam_template_sections')
      .select(`
        id,
        name,
        description,
        order_index,
        exam_template_questions(
          id,
          question_type,
          question_text,
          marks,
          order_index,
          word_limit,
          marking_criteria,
          explanation,
          image_url,
          exam_template_question_choices(
            id,
            choice_text,
            is_correct,
            order_index
          )
        )
      `)
      .eq('template_id', link.scheduled_exams.template_id)
      .order('order_index');

    if (sectionsError) {
      console.error('❌ Error fetching sections:', sectionsError);
      // Fallback: try to get questions directly
      return NextResponse.json({ 
        error: 'Failed to load questions',
        details: sectionsError.message 
      }, { status: 500 });
    }

    console.log('📋 Sections found:', sections?.length);

    // Flatten all questions from all sections
    let allQuestions = [];
    
    if (sections && sections.length > 0) {
      sections.forEach(section => {
        if (section.exam_template_questions && section.exam_template_questions.length > 0) {
          section.exam_template_questions.forEach(question => {
            // Transform question to match frontend format
            const transformedQuestion = {
              id: question.id,
              text: question.question_text,
              type: question.question_type,
              marks: question.marks || 1,
              word_limit: question.word_limit,
              marking_criteria: question.marking_criteria,
              explanation: question.explanation,
              image_url: question.image_url,
              // Transform choices to simple array for frontend
              choices: question.exam_template_question_choices?.map(choice => ({
                id: choice.id,
                text: choice.choice_text,
                is_correct: choice.is_correct
              })) || [],
              // For MCQ types, determine if multiple select
              multiple: question.question_type === 'multiple_select'
            };
            
            allQuestions.push(transformedQuestion);
          });
        }
      });
    }

    console.log('📝 Total questions loaded:', allQuestions.length);

    // If no questions found in relational tables, try the old format
    if (allQuestions.length === 0) {
      console.log('🔄 No questions in relational tables, trying template.questions field...');
      
      const template = link.scheduled_exams.exam_templates;
      if (template.questions) {
        try {
          if (typeof template.questions === 'string') {
            allQuestions = JSON.parse(template.questions);
          } else if (Array.isArray(template.questions)) {
            allQuestions = template.questions;
          }
          console.log('📝 Questions from template field:', allQuestions.length);
        } catch (parseError) {
          console.error('❌ Error parsing template questions:', parseError);
        }
      }
    }

    // Final fallback - create dummy questions for testing
    if (allQuestions.length === 0) {
      console.log('⚠️ No questions found, creating sample questions for testing');
      allQuestions = [
        {
          id: 'q1',
          text: 'What is the capital of France?',
          type: 'mcq',
          marks: 1,
          choices: [
            { id: 1, text: 'London', is_correct: false },
            { id: 2, text: 'Paris', is_correct: true },
            { id: 3, text: 'Berlin', is_correct: false },
            { id: 4, text: 'Madrid', is_correct: false }
          ],
          multiple: false
        },
        {
          id: 'q2', 
          text: 'Explain the importance of banking regulations in 100 words.',
          type: 'essay',
          marks: 10,
          word_limit: 100,
          choices: []
        }
      ];
    }

    // Return session data
    const responseData = {
      candidate: link.candidates,
      duration: link.scheduled_exams.duration || 60,
      questions: allQuestions,
      sessionInfo: {
        linkId: link.id,
        examId: link.scheduled_exams.id,
        templateId: link.scheduled_exams.template_id,
        status: link.status
      }
    };

    console.log('✅ Returning session data with', allQuestions.length, 'questions');
    return NextResponse.json(responseData);

  } catch (error) {
    console.error('💥 Session-info API error:', error);
    return NextResponse.json({ 
      error: 'Internal server error',
      details: error.message
    }, { status: 500 });
  }
}