// app/api/admin/exam-templates/create/route.js
import { NextResponse } from "next/server";
import { db } from '@/utils/db';
import { verifyToken } from '@/utils/auth';

export async function POST(req) {
  try {
    // Check authentication
    const authHeader = req.headers.get('authorization');
    if (!authHeader) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const token = authHeader.split(' ')[1];
    const user = verifyToken(token);
    if (!user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { 
      title, 
      description = '', 
      category = 'other', 
      duration_minutes = 60, 
      total_marks = 100, 
      pass_marks = 50, 
      sections = [] 
    } = body;

    // Validate required fields
    if (!title) {
      return NextResponse.json({ 
        success: false, 
        error: 'Template title is required' 
      }, { status: 400 });
    }

    // Validate sections and questions
    if (sections.length === 0) {
      return NextResponse.json({ 
        success: false, 
        error: 'At least one section is required' 
      }, { status: 400 });
    }

    const totalQuestions = sections.reduce((total, section) => total + (section.questions?.length || 0), 0);
    if (totalQuestions === 0) {
      return NextResponse.json({ 
        success: false, 
        error: 'At least one question is required' 
      }, { status: 400 });
    }

    // First, let's check the structure of the existing exam_templates table
    const { data: tableInfo, error: tableError } = await db
      .from('information_schema.columns')
      .select('column_name, data_type, is_nullable')
      .eq('table_name', 'exam_templates')
      .eq('table_schema', 'public');

    if (tableError) {
      console.error('Error checking table structure:', tableError);
    }

    console.log('Current exam_templates columns:', tableInfo);

    // Build insert data dynamically based on available columns
    const templateData = {
      title,
      description,
      category,
      duration_minutes,
      total_marks,
      pass_marks,
      created_by: user.id,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    // Filter out columns that might not exist in the table
    const availableColumns = tableInfo?.map(col => col.column_name) || [
      'title', 'description', 'category', 'duration_minutes', 'total_marks', 
      'pass_marks', 'created_by', 'created_at', 'updated_at'
    ];

    const filteredTemplateData = {};
    Object.keys(templateData).forEach(key => {
      if (availableColumns.includes(key)) {
        filteredTemplateData[key] = templateData[key];
      }
    });

    console.log('Inserting template data:', filteredTemplateData);

    // Insert template into database
    const { data: templateResult, error: templateError } = await db
      .from('exam_templates')
      .insert(filteredTemplateData)
      .select()
      .single();

    if (templateError) {
      console.error('Template creation error:', templateError);
      return NextResponse.json({ 
        success: false, 
        error: `Database error: ${templateError.message}` 
      }, { status: 500 });
    }

    // Check if related tables exist before trying to insert
    const { data: sectionsTableExists } = await db
      .from('information_schema.tables')
      .select('table_name')
      .eq('table_name', 'exam_template_sections')
      .eq('table_schema', 'public')
      .single();

    if (sectionsTableExists) {
      // Insert sections and questions
      for (const section of sections) {
        // Insert section
        const { data: sectionData, error: sectionError } = await db
          .from('exam_template_sections')
          .insert({
            template_id: templateResult.id,
            name: section.name || `Section ${sections.indexOf(section) + 1}`,
            description: section.description || '',
            order_index: sections.indexOf(section),
            created_at: new Date().toISOString()
          })
          .select()
          .single();

        if (sectionError) {
          console.error('Section creation error:', sectionError);
          continue;
        }

        // Check if questions table exists
        const { data: questionsTableExists } = await db
          .from('information_schema.tables')
          .select('table_name')
          .eq('table_name', 'exam_template_questions')
          .eq('table_schema', 'public')
          .single();

        if (questionsTableExists && section.questions && Array.isArray(section.questions)) {
          for (const question of section.questions) {
            // Insert question
            const questionData = {
              section_id: sectionData.id,
              question_type: question.type || 'mcq',
              question_text: question.question_text || '',
              marks: question.marks || 1,
              order_index: section.questions.indexOf(question),
              created_at: new Date().toISOString()
            };

            // Add optional fields if they exist
            if (question.image_url) questionData.image_url = question.image_url;
            if (question.word_limit) questionData.word_limit = question.word_limit;
            if (question.marking_criteria) questionData.marking_criteria = question.marking_criteria;
            if (question.explanation) questionData.explanation = question.explanation;

            const { data: questionResult, error: questionError } = await db
              .from('exam_template_questions')
              .insert(questionData)
              .select()
              .single();

            if (questionError) {
              console.error('Question creation error:', questionError);
              continue;
            }

            // Check if choices table exists and insert choices
            const { data: choicesTableExists } = await db
              .from('information_schema.tables')
              .select('table_name')
              .eq('table_name', 'exam_template_question_choices')
              .eq('table_schema', 'public')
              .single();

            if (choicesTableExists && question.choices && Array.isArray(question.choices)) {
              const choicesToInsert = question.choices.map(choice => ({
                question_id: questionResult.id,
                choice_text: choice.choice_text || '',
                is_correct: choice.is_correct || false,
                order_index: question.choices.indexOf(choice)
              }));

              if (choicesToInsert.length > 0) {
                const { error: choicesError } = await db
                  .from('exam_template_question_choices')
                  .insert(choicesToInsert);

                if (choicesError) {
                  console.error('Choices creation error:', choicesError);
                }
              }
            }
          }
        }
      }
    }

    return NextResponse.json({ 
      success: true, 
      data: templateResult,
      message: 'Exam template created successfully'
    });

  } catch (error) {
    console.error('Exam template creation error:', error);
    return NextResponse.json({ 
      success: false, 
      error: 'Internal server error' 
    }, { status: 500 });
  }
}