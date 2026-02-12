// app/api/exam/get-by-token/[token]/route.js
import { NextResponse } from 'next/server';
import { supabaseServer } from '@/utils/supabaseServer';

export async function GET(req, { params }) {
  try {
    const supabase = supabaseServer();
    
    // Extract token from params (handle Promise in Next.js 15)
    const resolvedParams = await params;
    const token = resolvedParams.token;

    console.log('🔑 Looking up exam token:', token);

    if (!token) {
      return NextResponse.json({ error: 'Token is required' }, { status: 400 });
    }

    // First, try to find the candidate_exam_links record
    const { data: link, error: linkErr } = await supabase
      .from('candidate_exam_links')
      .select(`
        *,
        candidates (*),
        scheduled_exams (
          *,
          exam_templates (*)
        )
      `)
      .eq('exam_token', token)
      .limit(1)
      .single();

    console.log('🔍 Link query result:', { link, linkErr });

    if (linkErr || !link) {
      console.log('❌ No link found, checking candidates table directly...');
      
      // Fallback: check candidates table directly
      const { data: cand, error: candErr } = await supabase
        .from('candidates')
        .select('*')
        .eq('exam_token', token)
        .limit(1)
        .single();

      console.log('🔍 Candidate query result:', { cand, candErr });

      if (candErr || !cand) {
        console.log('❌ No candidate found with token:', token);
        return NextResponse.json({ error: 'Invalid or expired token' }, { status: 404 });
      }

      // Return basic candidate data
      return NextResponse.json({ 
        candidate: cand,
        exam: {
          duration: 60, // default duration
          template: { title: 'Scheduled Exam' }
        }
      });
    }

    // Check if exam is already submitted
    if (link.status === 'submitted') {
      return NextResponse.json({ error: 'Exam already submitted' }, { status: 410 });
    }

    // Check if exam start time has passed (basic validation)
    if (link.scheduled_exams?.exam_date && link.scheduled_exams?.start_time) {
      const examDateTime = new Date(`${link.scheduled_exams.exam_date}T${link.scheduled_exams.start_time}`);
      const now = new Date();
      
      if (examDateTime < now) {
        console.log('⚠️ Exam time has passed');
        // You might want to handle this differently - maybe allow late starts?
      }
    }

    // Return consolidated payload
    const responseData = {
      linkId: link.id,
      candidate: link.candidates,
      exam: {
        id: link.scheduled_exams?.id,
        date: link.scheduled_exams?.exam_date,
        time: link.scheduled_exams?.start_time,
        duration: link.scheduled_exams?.duration || 60,
        template: link.scheduled_exams?.exam_templates ? {
          id: link.scheduled_exams.exam_templates.id,
          title: link.scheduled_exams.exam_templates.title,
          questions: link.scheduled_exams.exam_templates.questions,
          pass_marks: link.scheduled_exams.exam_templates.pass_marks
        } : null
      }
    };

    console.log('✅ Successfully found exam data:', responseData);
    return NextResponse.json(responseData);

  } catch (error) {
    console.error('💥 API Error:', error);
    return NextResponse.json({ 
      error: 'Internal server error',
      details: error.message 
    }, { status: 500 });
  }
}