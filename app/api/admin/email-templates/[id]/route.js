// app/api/admin/email-templates/[id]/route.js
import { NextResponse } from "next/server";
import { supabaseServer } from "@/utils/supabaseClient"; // CORRECT IMPORT PATH

export async function PUT(req, { params }) {
  try {
    const supabase = supabaseServer();
    const { id } = params;
    const body = await req.json();
    
    const { name, subject, body: templateBody } = body;

    if (!name || !subject || !templateBody) {
      return NextResponse.json({ error: 'Name, subject, and body are required' }, { status: 400 });
    }

    const { data, error } = await supabase
      .from("email_templates")
      .update({
        name,
        subject,
        body: templateBody,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Error updating email template:', error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json(data);
  } catch (error) {
    console.error('Error in email-templates PUT API:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}