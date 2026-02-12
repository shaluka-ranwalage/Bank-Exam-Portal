// app/api/admin/schedule-exam/route.js
import { NextResponse } from "next/server";
import { supabaseServer } from "@/utils/supabaseClient";
import generateToken from "@/utils/generateToken";
import nodemailer from "nodemailer";

// Helper function to generate unique exam IDs for candidates
function generateCandidateExamId(prefix, date, index, totalCandidates) {
  const datePart = new Date(date).toISOString().slice(0, 10).replace(/-/g, '');
  // Generate a unique 6-character code for each candidate
  const uniqueCode = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `${prefix}_${datePart}_${uniqueCode}`;
}

export async function POST(req) {
  try {
    console.log('🔔 Schedule exam API called');
    
    const supabase = supabaseServer();
    const body = await req.json();

    console.log('📦 Request body:', body);

    const { templateId, examIdPrefix, date, time, duration = 60, emailTemplateId } = body;

    if (!templateId || !date || !time || !examIdPrefix) {
      return NextResponse.json({ 
        success: false, 
        error: 'Missing required fields (templateId, examIdPrefix, date, time)' 
      }, { status: 400 });
    }

    // Get email template if selected
    let emailTemplate = null;
    if (emailTemplateId) {
      const { data: template, error: templateError } = await supabase
        .from('email_templates')
        .select('*')
        .eq('id', emailTemplateId)
        .single();
      
      if (!templateError && template) {
        emailTemplate = template;
        console.log('📧 Using email template:', template.name);
      }
    }

    // Calculate end_time
    const startTime = time;
    const [hours, minutes] = time.split(':').map(Number);
    const startDate = new Date();
    startDate.setHours(hours, minutes, 0, 0);
    
    const endDate = new Date(startDate.getTime() + duration * 60000);
    const endTime = endDate.toTimeString().slice(0, 5);

    // Generate a unique exam session ID
    const examSessionId = `${examIdPrefix}_SESSION_${new Date().getTime()}`;

    // Insert scheduled exam
    const examData = {
      template_id: templateId,
      exam_id: examSessionId, // Store the session ID
      exam_date: date,
      start_time: startTime,
      end_time: endTime,
      duration: duration,
      exam_id_prefix: examIdPrefix, // Store the prefix for candidate IDs
      created_at: new Date().toISOString()
    };

    const { data: exam, error: examError } = await supabase
      .from("scheduled_exams")
      .insert(examData)
      .select()
      .single();

    if (examError) {
      console.error('❌ Error scheduling exam:', examError);
      return NextResponse.json({ 
        success: false, 
        error: `Database error: ${examError.message}` 
      }, { status: 500 });
    }

    console.log('✅ Exam scheduled:', exam.id, 'with session ID:', examSessionId);

    // Get all candidates
    const { data: candidates, error: candidatesError } = await supabase
      .from("candidates")
      .select("*");

    if (candidatesError) {
      console.error('❌ Error fetching candidates:', candidatesError);
      return NextResponse.json({ 
        success: false, 
        error: `Failed to fetch candidates: ${candidatesError.message}` 
      }, { status: 500 });
    }

    if (!candidates || candidates.length === 0) {
      return NextResponse.json({ 
        success: true, 
        message: 'Exam scheduled but no candidates found to notify',
        examSessionId: examSessionId,
        scheduledExamId: exam.id
      });
    }

    let successfulLinks = 0;
    let emailErrors = 0;
    const candidateExamIds = [];

    // Process candidates - assign unique exam IDs to each
    for (const [index, candidate] of candidates.entries()) {
      try {
        const token = candidate.link_token || generateToken();
        const examLink = `${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/exam/${token}`;

        // Generate unique exam ID for this candidate
        const candidateExamId = generateCandidateExamId(examIdPrefix, date, index, candidates.length);
        candidateExamIds.push({
          candidateId: candidate.id,
          candidateName: candidate.name,
          examId: candidateExamId
        });

        // Insert candidate exam link
        const { error: linkError } = await supabase
          .from("candidate_exam_links")
          .insert({
            candidate_id: candidate.id,
            exam_id: exam.id,
            exam_token: token,
            exam_link: examLink,
            candidate_exam_id: candidateExamId, // Store unique candidate exam ID
            status: 'pending',
            created_at: new Date().toISOString()
          });

        if (linkError) {
          console.error(`❌ Error creating exam link for ${candidate.name}:`, linkError);
          emailErrors++;
          continue;
        }

        // Update candidate with their unique exam ID
        await supabase
          .from("candidates")
          .update({
            exam_link: examLink,
            link_token: token,
            exam_id: candidateExamId, // Store unique exam ID for this candidate
            scheduled_exam_id: exam.id,
            updated_at: new Date().toISOString()
          })
          .eq('id', candidate.id);

        successfulLinks++;

        // Send email
        if (candidate.email && process.env.SMTP_USER && process.env.SMTP_PASS) {
          try {
            const transporter = nodemailer.createTransport({
              host: process.env.SMTP_HOST || "smtp.gmail.com",
              port: process.env.SMTP_PORT || 465,
              secure: true,
              auth: {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASS,
              },
            });

            // Use custom email template or default
            const emailSubject = emailTemplate?.subject || "Your Exam Invitation";
            const emailBody = emailTemplate?.body 
              ? emailTemplate.body
                  .replace('{{candidate_name}}', candidate.name)
                  .replace('{{exam_date}}', date)
                  .replace('{{start_time}}', startTime)
                  .replace('{{end_time}}', endTime)
                  .replace('{{duration}}', duration)
                  .replace('{{exam_link}}', examLink)
                  .replace('{{exam_id}}', candidateExamId) // Include unique exam ID
              : `
                <h2>Exam Scheduled</h2>
                <p>Dear ${candidate.name},</p>
                <p>Your online exam has been scheduled.</p>
                <p><strong>Exam ID:</strong> ${candidateExamId}</p>
                <p><strong>Exam Date:</strong> ${date}</p>
                <p><strong>Start Time:</strong> ${startTime}</p>
                <p><strong>End Time:</strong> ${endTime}</p>
                <p><strong>Duration:</strong> ${duration} minutes</p>
                <a href="${examLink}" style="padding:10px;background:#2563eb;color:white;border-radius:5px;text-decoration:none;">
                  Start Exam
                </a>
                <p>Please use the link above to access your exam at the scheduled time.</p>
                <p><strong>Your Exam ID: ${candidateExamId}</strong> - Please keep this for reference.</p>
              `;

            await transporter.sendMail({
              from: `"Bank HR Department" <${process.env.SMTP_USER}>`,
              to: candidate.email,
              subject: emailSubject,
              html: emailBody
            });
            
            console.log(`✅ Email sent to ${candidate.email} with exam ID: ${candidateExamId}`);
          } catch (emailError) {
            console.error(`❌ Error sending email to ${candidate.email}:`, emailError);
            emailErrors++;
          }
        }
      } catch (candidateError) {
        console.error(`❌ Error processing candidate ${candidate.id}:`, candidateError);
        emailErrors++;
      }
    }

    return NextResponse.json({ 
      success: true, 
      message: `Exam scheduled successfully! ${successfulLinks} candidate links created.`,
      details: {
        examSessionId: examSessionId,
        examIdPrefix: examIdPrefix,
        candidatesProcessed: successfulLinks,
        emailErrors: emailErrors,
        totalCandidates: candidates.length,
        candidateExamIds: candidateExamIds // Return all assigned exam IDs
      }
    });

  } catch (error) {
    console.error('💥 Unexpected error:', error);
    return NextResponse.json({ 
      success: false, 
      error: `Internal server error: ${error.message}` 
    }, { status: 500 });
  }
}