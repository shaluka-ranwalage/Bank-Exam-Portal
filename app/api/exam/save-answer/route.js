// app/api/exam/save-answer/route.js
import { NextResponse } from 'next/server';
import { supabaseServer } from '@/utils/supabaseServer';

export async function POST(req) {
  const { sessionId, candidateId, answers } = await req.json();
  if (!sessionId || !candidateId || !answers) return NextResponse.json({ error: 'Missing payload' }, { status: 400 });

  const supabase = supabaseServer();

  try {
    // answers = { questionId: { type: 'mcq'|'essay', value: '...' } , ... }
    for (const [qId, payload] of Object.entries(answers)) {
      const existing = await supabase
        .from('candidate_answers')
        .select('id')
        .eq('candidate_id', candidateId)
        .eq('question_id', qId)
        .limit(1);

      if (existing?.data?.length) {
        // update
        await supabase
          .from('candidate_answers')
          .update({
            answer_text: payload.type === 'essay' ? payload.value : null,
            answer_choice: payload.type === 'mcq' ? payload.value : null,
            updated_at: new Date().toISOString()
          })
          .eq('candidate_id', candidateId)
          .eq('question_id', qId);
      } else {
        // insert
        await supabase
          .from('candidate_answers')
          .insert({
            candidate_id: candidateId,
            question_id: qId,
            answer_text: payload.type === 'essay' ? payload.value : null,
            answer_choice: payload.type === 'mcq' ? payload.value : null
          });
      }
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
