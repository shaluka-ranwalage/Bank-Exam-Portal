// app/api/admin/exam-templates/route.js
import { NextResponse } from "next/server";
import { db } from '@/utils/db';
import { verifyToken } from '@/utils/auth';

export async function GET(req) {
  try {
    const authHeader = req.headers.get('authorization');
    if (!authHeader) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const token = authHeader.split(' ')[1];
    const user = verifyToken(token);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { data: templates, error } = await db
      .from('exam_templates')
      .select(`
        *,
        exam_template_sections (
          id,
          exam_template_questions (
            id
          )
        )
      `)
      .order('created_at', { ascending: false });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const transformedTemplates = templates.map(template => ({
      ...template,
      questions_count: template.exam_template_sections?.reduce((total, section) => 
        total + (section.exam_template_questions?.length || 0), 0
      ) || 0,
      sections_count: template.exam_template_sections?.length || 0
    }));

    return NextResponse.json(transformedTemplates);

  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}