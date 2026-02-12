import { NextResponse } from 'next/server';
import { supabaseServer } from '@/utils/supabaseServer';

export async function POST(req) {
  const { sessionId, event, at } = await req.json();
  const supabase = supabaseServer();
  try {
    await supabase.from('exam_proctor_events').insert({ session_id: sessionId, event_type: event, payload: { at } });
    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
