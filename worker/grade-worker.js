// worker/grade-worker.js
import { supabaseServer } from '@/utils/supabaseServer';
import { gradeEssay } from '@/utils/openai';
import { sendEmail } from '@/utils/mailer';

const supabase = supabaseServer();

async function processQueue() {
  try {
    const { data: jobs } = await supabase.from('grade_queue').select('id, candidate_answer_id').eq('processed', false).limit(5);
    if (!jobs || jobs.length === 0) return;

    for (const job of jobs) {
      // fetch answer
      const { data: ans } = await supabase.from('candidate_answers').select('*').eq('id', job.candidate_answer_id).single();
      if (!ans) {
        await supabase.from('grade_queue').update({ processed: true }).eq('id', job.id);
        continue;
      }

      // grade using OpenAI
      const score = await gradeEssay(ans.answer_text || '');

      // write ai_score to answer
      await supabase.from('candidate_answers').update({ ai_score: score }).eq('id', ans.id);

      // mark job processed
      await supabase.from('grade_queue').update({ processed: true }).eq('id', job.id);

      // recalc total for candidate and update passed flag
      await recalcCandidate(ans.candidate_id);
    }
  } catch (err) {
    console.error('Grade worker error', err);
  }
}

async function recalcCandidate(candidateId) {
  // fetch all answers for candidate
  const { data: answers } = await supabase.from('candidate_answers').select('*').eq('candidate_id', candidateId);

  let total = 0;
  for (const a of answers) {
    total += (a.mcq_score || 0) + (a.ai_score || 0);
  }

  // find candidate link -> exam -> template -> pass_marks
  const { data: candidate } = await supabase.from('candidates').select('*').eq('id', candidateId).single();
  const { data: link } = await supabase.from('candidate_exam_links').select('*, scheduled_exams(*)').eq('candidate_id', candidateId).single();
  const templateId = link?.scheduled_exams?.template_id;

  let passMarks = 0;
  if (templateId) {
    const { data: template } = await supabase.from('exam_templates').select('pass_marks').eq('id', templateId).single();
    passMarks = template?.pass_marks || 0;
  }

  const passed = total >= passMarks;

  // update candidate record and link
  await supabase.from('candidates').update({ total_score: total, passed }).eq('id', candidateId);
  if (link) await supabase.from('candidate_exam_links').update({ final_score: total, passed }).eq('id', link.id);

  // enqueue result email
  const resultBody = `<p>Dear ${candidate.full_name},</p><p>Your exam is graded. Score: ${total}. Result: ${passed ? 'Passed' : 'Failed'}</p>`;
  await supabase.from('mail_queue').insert({ candidate_id: candidateId, subject: 'Exam Result', body: resultBody });
}

async function loop() {
  while (true) {
    await processQueue();
    await new Promise(r => setTimeout(r, 4000));
  }
}

loop().catch(err => console.error(err));
console.log('Grade worker started');
