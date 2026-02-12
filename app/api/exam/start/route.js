import { NextResponse } from 'next/server';
import { db } from '@/utils/db'; // Use existing db utility

export async function POST(req) {
  const { token } = await req.json();
  if (!token) return NextResponse.json({ error: 'Missing token' }, { status: 400 });

  // Use your existing db utility
  const supabase = db;

  // Rest of your existing code...
  const { data: link, error: linkErr } = await supabase
    .from('candidate_exam_links')
    .select('*, candidates(*), scheduled_exams(*)')
    .eq('exam_token', token)
    .limit(1)
    .single();

  if (linkErr || !link) return NextResponse.json({ error: 'Invalid or expired token' }, { status: 404 });

  // Prevent restarting if already submitted
  if (link.status === 'submitted') return NextResponse.json({ error: 'Already submitted' }, { status: 409 });

  // Mark started_at and status
  await supabase.from('candidate_exam_links').update({ status: 'started', started_at: new Date().toISOString() }).eq('id', link.id);

  // Fetch template questions
  const { data: template } = await supabase
    .from('exam_templates')
    .select('questions')
    .eq('id', link.scheduled_exams.template_id)
    .limit(1)
    .single();

  // Return session id (link id) and questions
  return NextResponse.json({
    sessionId: link.id,
    candidate: link.candidates,
    exam: {
      id: link.scheduled_exams.id,
      duration: link.scheduled_exams.duration,
      questions: template?.questions || []
    }
  });
}
