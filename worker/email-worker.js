// worker/email-worker.js
import { supabase } from '@/utils/supabaseClient.js';
import { sendEmail } from '@/utils/mailer.js';

async function processEmails() {
  try {
    const { data: mails } = await supabase
      .from('mail_queue')
      .select('*')
      .eq('sent', false)
      .limit(5);

    for (const mail of mails) {
      const { data: candidate } = await supabase
        .from('candidates')
        .select('email, name')
        .eq('id', mail.candidate_id)
        .single();

      if (!candidate) continue;

      const result = await sendEmail({
        to: candidate.email,
        subject: mail.subject,
        html: mail.body
      });

      if (result.success) {
        await supabase.from('mail_queue').update({ sent: true }).eq('id', mail.id);
        console.log(`Email sent to ${candidate.email}`);
      } else {
        await supabase.from('mail_queue').update({ error: result.error }).eq('id', mail.id);
      }
    }
  } catch (err) {
    console.error('Email worker error:', err);
  }
}

// Run every 15 seconds
setInterval(processEmails, 15000);
console.log('Email worker started...');
