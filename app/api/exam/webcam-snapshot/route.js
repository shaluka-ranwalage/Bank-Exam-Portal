import { NextResponse } from 'next/server';
import { supabaseServer } from '@/utils/supabaseServer';

export async function POST(req) {
  const { sessionId, image, at } = await req.json(); // image is dataURL
  const supabase = supabaseServer();
  try {
    // Save snapshot into storage or a json column. Here we save into table exam_snapshots
    await supabase.from('exam_snapshots').insert({ session_id: sessionId, snapshot_data: image, captured_at: at });
    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
