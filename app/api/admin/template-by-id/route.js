// app/api/admin/template-by-id/route.js
import { NextResponse } from "next/server";
import { db } from '@/utils/db';

export async function POST(request) {
  try {
    const { templateId } = await request.json();
    
    console.log('🔍 Received templateId:', templateId);

    if (!templateId) {
      return NextResponse.json({ error: 'Template ID is required' }, { status: 400 });
    }

    // Simple authentication check
    const authHeader = request.headers.get('authorization');
    if (!authHeader) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    console.log('📊 Querying database for template with choices...');

    // Get the full template with relationships INCLUDING choices
    const { data: template, error } = await db
      .from('exam_templates')
      .select(`
        *,
        exam_template_sections (
          id,
          name,
          description,
          order_index,
          exam_template_questions (
            id,
            question_type,
            question_text,
            marks,
            order_index,
            word_limit,
            marking_criteria,
            explanation,
            image_url,
            exam_template_question_choices (
              id,
              choice_text,
              is_correct,
              order_index
            )
          )
        )
      `)
      .eq('id', templateId)
      .single();

    if (error || !template) {
      console.log('❌ Error:', error);
      return NextResponse.json({ 
        error: 'Template not found',
        dbError: error?.message
      }, { status: 404 });
    }

    console.log('✅ Template loaded successfully:', template.name);
    
    // Debug: Log choices count
    let totalChoices = 0;
    if (template.exam_template_sections) {
      template.exam_template_sections.forEach((section, sectionIndex) => {
        if (section.exam_template_questions) {
          section.exam_template_questions.forEach((question, questionIndex) => {
            const choicesCount = question.exam_template_question_choices?.length || 0;
            totalChoices += choicesCount;
            console.log(`Section ${sectionIndex + 1}, Q${questionIndex + 1}: ${choicesCount} choices`);
          });
        }
      });
    }
    console.log(`📋 Total choices loaded: ${totalChoices}`);

    return NextResponse.json(template);

  } catch (error) {
    console.error('💥 API Error:', error);
    return NextResponse.json({ 
      error: 'Internal server error',
      message: error.message
    }, { status: 500 });
  }
}