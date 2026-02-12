// utils/db.js
import { createClient } from '@supabase/supabase-js';

export const db = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY // Service role for admin-level access
);

/*
Use db for inserting answers, grading, etc.
Example:
await db.from('candidate_answers').insert({ candidate_id, question_id, answer_text });
*/