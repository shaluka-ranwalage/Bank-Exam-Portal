// app/api/admin/exam-links/route.js
import { NextResponse } from "next/server";
import { supabaseServer } from "@/utils/supabaseClient";

export async function GET(req) {
  try {
    const supabase = supabaseServer();
    
    const { data, error } = await supabase
      .from('candidate_exam_links')
      .select(`
        id,
        exam_token,
        exam_link,
        status,
        created_at,
        candidates (name, email),
        scheduled_exams (exam_date, start_time, end_time, exam_templates (name))
      `)
      .order('created_at', { ascending: false });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // Transform the data
    const links = data.map(item => ({
      link_id: item.id,
      exam_token: item.exam_token,
      exam_link: item.exam_link,
      status: item.status,
      candidate_name: item.candidates?.name,
      candidate_email: item.candidates?.email,
      exam_date: item.scheduled_exams?.exam_date,
      start_time: item.scheduled_exams?.start_time,
      end_time: item.scheduled_exams?.end_time,
      exam_template_name: item.scheduled_exams?.exam_templates?.name
    }));

    return NextResponse.json(links);
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}