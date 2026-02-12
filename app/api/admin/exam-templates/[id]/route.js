// app/api/admin/exam-templates/[id]/route.js
import { NextResponse } from "next/server";
import { db } from '@/utils/db';

export async function GET(
  request,
  { params }
) {
  try {
    console.log('🔍 All params:', params);
    
    // Extract templateId from the URL path since params might be empty
    const url = new URL(request.url);
    const pathSegments = url.pathname.split('/');
    const templateId = pathSegments[pathSegments.length - 1];
    
    console.log('📋 Extracted templateId from URL:', templateId);
    console.log('📋 Params ID:', params.id);

    // Use the templateId from URL if params.id is undefined
    const finalTemplateId = params.id || templateId;
    
    console.log('🎯 Final templateId to use:', finalTemplateId);

    if (!finalTemplateId || finalTemplateId === 'undefined' || finalTemplateId === '[id]') {
      return NextResponse.json({ 
        error: 'Invalid template ID',
        debug: {
          paramsId: params.id,
          urlTemplateId: templateId,
          finalTemplateId: finalTemplateId,
          pathSegments: pathSegments
        }
      }, { status: 400 });
    }

    // Validate UUID format
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(finalTemplateId)) {
      return NextResponse.json({ 
        error: 'Invalid UUID format',
        templateId: finalTemplateId
      }, { status: 400 });
    }

    // Simple authentication check
    const authHeader = request.headers.get('authorization');
    if (!authHeader) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    console.log('📊 Querying database for template:', finalTemplateId);

    // Get the full template with relationships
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
      .eq('id', finalTemplateId)
      .single();

    if (error) {
      console.log('❌ Database error:', error);
      return NextResponse.json({ 
        error: 'Database query failed',
        dbError: error.message,
        templateId: finalTemplateId
      }, { status: 500 });
    }

    if (!template) {
      console.log('❌ Template not found in database');
      return NextResponse.json({ 
        error: 'Template not found in database',
        templateId: finalTemplateId
      }, { status: 404 });
    }

    console.log('✅ Template loaded successfully:', template.name);
    return NextResponse.json(template);

  } catch (error) {
    console.error('💥 API Error:', error);
    return NextResponse.json({ 
      error: 'Internal server error',
      message: error.message
    }, { status: 500 });
  }
}