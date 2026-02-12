import { supabaseServer } from '@/utils/supabaseClient'; // Changed from supabase to supabaseServer
import { NextResponse } from 'next/server';

export async function GET(req, { params }) {
  const { candidateId } = params;
  const supabase = supabaseServer(); // Create instance
  const { data, error } = await supabase
    .from('candidates')
    .select('id, name, total_score, passed')
    .eq('id', candidateId)
    .single();

  if (error || !data) return NextResponse.json({ error: 'Candidate not found' });
  return NextResponse.json(data);
}