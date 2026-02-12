// app/api/exam/load-answers/route.js
import { NextResponse } from 'next/server';
import { supabaseServer } from '@/utils/supabaseServer';

export async function POST(req) {
  const { sessionId } = await req.json();
  if (!sessionId) return NextResponse.json({ error: 'Missing sessionId' }, { status: 400 });

  const supabase = supabaseServer();

  const { data: link } = await supabase.from('candidate_exam_links').select('*, candidates(*)').eq('id', sessionId).single();
  if (!link) return NextResponse.json({ error: 'Session not found' }, { status: 404 });

  const candidateId = link.candidates.id;

  const { data: answers } = await supabase.from('candidate_answers').select('*').eq('candidate_id', candidateId);

  // map answers to simple object
  const out = {};
  answers.forEach(a => {
    if (a.answer_choice) out[a.question_id] = a.answer_choice;
    else if (a.answer_text) out[a.question_id] = a.answer_text;
  });

  return NextResponse.json({ answers: out || {} });
}
