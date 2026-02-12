import { NextResponse } from 'next/server';
import { supabaseServer } from '@/utils/supabaseClient'; // Changed from supabase to supabaseServer
import { verifyToken } from '@/utils/auth';

export async function GET(req) {
  const authHeader = req.headers.get('authorization');
  if (!authHeader) return NextResponse.json({ error: 'Unauthorized' });

  const token = authHeader.split(' ')[1];
  const user = verifyToken(token);
  if (!user) return NextResponse.json({ error: 'Unauthorized' });

  const supabase = supabaseServer(); // Create instance
  const { data, error } = await supabase.from('exam_templates').select('*');
  if (error) return NextResponse.json({ error: error.message });
  return NextResponse.json(data);
}

export async function POST(req) {
  const authHeader = req.headers.get('authorization');
  if (!authHeader) return NextResponse.json({ error: 'Unauthorized' });

  const token = authHeader.split(' ')[1];
  const user = verifyToken(token);
  if (!user) return NextResponse.json({ error: 'Unauthorized' });

  const { name, duration_minutes, pass_mark } = await req.json();
  const supabase = supabaseServer(); // Create instance
  const { data, error } = await supabase.from('exam_templates').insert({ name, duration_minutes, pass_mark }).select().single();
  if (error) return NextResponse.json({ error: error.message });
  return NextResponse.json(data);
}