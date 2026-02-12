// app/api/exam/submit/route.js
import { NextResponse } from 'next/server';
import { supabaseServer } from '@/utils/supabaseServer';

export async function POST(req) {
  const { sessionId, candidateId } = await req.json();
  if (!sessionId || !candidateId) return NextResponse.json({ error: 'Missing payload' }, { status: 400 });

  const supabase = supabaseServer();

  // mark submitted
  await supabase.from('candidate_exam_links').update({ status: 'submitted', submitted_at: new Date().toISOString() }).eq('id', sessionId);

  // Fetch template questions for auto-marking MCQs
  const { data: link } = await supabase.from('candidate_exam_links').select('*, scheduled_exams(*)').eq('id', sessionId).single();
  if (!link) return NextResponse.json({ error: 'Session not found' }, { status: 404 });

  const { data: template } = await supabase
    .from('exam_templates')
    .select('questions')
    .eq('id', link.scheduled_exams.template_id)
    .single();

  const questions = template.questions || [];

  // Fetch candidate answers
  const { data: answers } = await supabase
    .from('candidate_answers')
    .select('*')
    .eq('candidate_id', candidateId);

  // Auto-grade MCQs
  for (const q of questions) {
    if (!q || q.type !== 'mcq') continue;

    const candidateAns = answers.find(a => a.question_id === q.id || a.question_id === q.questionId || String(a.question_id) === String(q.id));
    // candidateAns.answer_choice stores selected value(s)
    const correct = q.correct_choice; // assume template question has correct_choice property
    let mcqScore = 0;
    if (candidateAns && candidateAns.answer_choice) {
      // support single-choice and multi-choice (comma separated)
      const given = String(candidateAns.answer_choice);
      if (q.multiple) {
        const givenArr = given.split(',').map(s => s.trim()).sort();
        const corrArr = String(correct).split(',').map(s => s.trim()).sort();
        mcqScore = JSON.stringify(givenArr) === JSON.stringify(corrArr) ? (q.marks || 1) : 0;
      } else {
        mcqScore = given === String(correct) ? (q.marks || 1) : 0;
      }
      // update answer row with mcq_score
      await supabase.from('candidate_answers').update({ mcq_score: mcqScore }).eq('id', candidateAns.id);
    }
  }

  // Enqueue essay answers for AI grading
  for (const ans of answers) {
    // if this answer is an essay and no ai_score yet, add to grade_queue
    if ((ans.answer_text || ans.answer_choice) && (ans.ai_score === null || ans.ai_score === undefined)) {
      // check question type from template
      const q = questions.find(x => x.id === ans.question_id || x.questionId === ans.question_id);
      if (q && q.type === 'essay') {
        await supabase.from('grade_queue').insert({ candidate_answer_id: ans.id });
      }
    }
  }

  // Optionally: trigger immediate recalc (but grade worker will finalize when ai_score available)
  return NextResponse.json({ success: true });
}
