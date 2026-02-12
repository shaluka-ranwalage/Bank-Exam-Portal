import { supabaseServer } from '@/utils/supabaseClient'; // Changed from supabase to supabaseServer
import { NextResponse } from 'next/server';

export async function POST(req) {
  const { token } = await req.json();
  const supabase = supabaseServer(); // Create instance
  const { data: candidate, error } = await supabase
    .from('candidates')
    .select('*, scheduled_exams(duration_minutes, start_time, exam_date)')
    .eq('link_token', token)
    .single();

  if (error || !candidate) return NextResponse.json({ error: 'Invalid or expired token' });

  return NextResponse.json({
    id: candidate.id,
    name: candidate.name,
    exam_date: candidate.scheduled_exams.exam_date,
    start_time: candidate.scheduled_exams.start_time,
    duration_minutes: candidate.scheduled_exams.duration_minutes
  });
}