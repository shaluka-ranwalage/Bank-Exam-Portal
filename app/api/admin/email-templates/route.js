// app/api/admin/email-templates/route.js
import { NextResponse } from "next/server";
import { supabaseServer } from "@/utils/supabaseClient"; // CORRECT IMPORT PATH

export async function GET() {
  try {
    const supabase = supabaseServer();
    const { data, error } = await supabase
      .from("email_templates")
      .select("*")
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching email templates:', error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json(data || []);
  } catch (error) {
    console.error('Error in email-templates API:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const supabase = supabaseServer();
    const body = await req.json();
    
    const { name, subject, body: templateBody } = body;

    if (!name || !subject || !templateBody) {
      return NextResponse.json({ error: 'Name, subject, and body are required' }, { status: 400 });
    }

    const { data, error } = await supabase
      .from("email_templates")
      .insert({
        name,
        subject,
        body: templateBody,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      })
      .select()
      .single();

    if (error) {
      console.error('Error creating email template:', error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json(data);
  } catch (error) {
    console.error('Error in email-templates POST API:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}