// app/api/admin/upload-candidates/route.js
import { NextResponse } from "next/server";
import { supabaseServer } from "@/utils/supabaseServer";
import generateToken from "@/utils/generateToken";

export async function POST(req) {
  let uploadDetails = {
    step: 'start',
    fileInfo: null,
    linesCount: 0,
    candidatesCount: 0,
    errors: []
  };

  try {
    console.log('📥 Upload candidates API called');
    uploadDetails.step = 'parsing_form_data';
    
    const supabase = supabaseServer();
    const formData = await req.formData();
    const file = formData.get("csv");

    uploadDetails.fileInfo = file ? {
      name: file.name,
      type: file.type,
      size: file.size
    } : null;

    console.log('📁 File received:', uploadDetails.fileInfo);

    if (!file) {
      return NextResponse.json({ 
        success: false, 
        error: "No file provided",
        debug: uploadDetails
      }, { status: 400 });
    }

    // Check if file is CSV
    if (!file.name.toLowerCase().endsWith('.csv')) {
      return NextResponse.json({ 
        success: false, 
        error: "Please upload a CSV file",
        debug: uploadDetails
      }, { status: 400 });
    }

    // Check file size (5MB max)
    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json({ 
        success: false, 
        error: "File size must be less than 5MB",
        debug: uploadDetails
      }, { status: 400 });
    }

    // Read the file as text
    uploadDetails.step = 'reading_file';
    const fileText = await file.text();
    console.log('📄 File content length:', fileText.length);
    console.log('📄 First 200 chars:', fileText.substring(0, 200));

    // Parse CSV manually
    uploadDetails.step = 'parsing_csv';
    const lines = fileText.split('\n').filter(line => line.trim() !== '');
    uploadDetails.linesCount = lines.length;
    
    console.log('📊 Lines found:', lines.length);
    
    if (lines.length === 0) {
      return NextResponse.json({ 
        success: false, 
        error: "CSV file is empty",
        debug: uploadDetails
      }, { status: 400 });
    }

    // Parse header row
    const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
    console.log('📋 CSV headers:', headers);

    // Parse data rows
    const candidates = [];
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i];
      // Handle quoted CSV values and commas within values
      const values = line.split(',').map(v => v.trim().replace(/^"|"$/g, ''));
      
      // Skip empty rows
      if (values.length === 0 || values.every(v => v === '')) {
        continue;
      }

      const candidate = {};
      
      headers.forEach((header, index) => {
        candidate[header] = values[index] || '';
      });
      
      // Only add if has basic data
      if (candidate.name || candidate.email) {
        candidates.push(candidate);
      }
    }

    uploadDetails.candidatesCount = candidates.length;
    console.log(`📥 Processing ${candidates.length} candidates from CSV`);

    if (candidates.length === 0) {
      return NextResponse.json({ 
        success: false, 
        error: "No valid candidate data found in CSV. Make sure you have at least 'name' and 'email' columns with data.",
        debug: uploadDetails
      }, { status: 400 });
    }

    let successfulInserts = 0;
    let duplicates = 0;
    let errors = 0;
    const errorDetails = [];
    const duplicateDetails = [];

    uploadDetails.step = 'database_insertion';

    for (const [index, candidate] of candidates.entries()) {
      try {
        // Handle different column name variations
        const candidateName = candidate.name || candidate.full_name || candidate['candidate name'] || `Candidate ${index + 1}`;
        const candidateEmail = candidate.email || candidate['email address'] || candidate['email'] || '';
        const candidateNIC = candidate.nic || candidate.nic_number || candidate['nic number'] || `NIC-${Date.now()}-${index}`;
        
        console.log(`👤 Processing candidate ${index + 1}:`, { candidateName, candidateEmail, candidateNIC });

        // Validate required fields
        if (!candidateEmail) {
          errorDetails.push(`Row ${index + 1}: Missing email address`);
          errors++;
          continue;
        }

        // Basic email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(candidateEmail)) {
          errorDetails.push(`Row ${index + 1}: Invalid email format - ${candidateEmail}`);
          errors++;
          continue;
        }

        // Check if candidate already exists (by email)
        const { data: existingCandidate, error: checkError } = await supabase
          .from("candidates")
          .select("id, email, name")
          .eq("email", candidateEmail)
          .maybeSingle();

        if (checkError) {
          console.error('❌ Error checking existing candidate:', checkError);
          // Continue anyway, don't block on check errors
        }

        if (existingCandidate) {
          console.log(`⚠️ Candidate already exists: ${candidateEmail}`);
          duplicateDetails.push(`Row ${index + 1}: ${candidateName} (${candidateEmail}) already exists`);
          duplicates++;
          continue; // Skip insertion for duplicates
        }

        // Insert new candidate
        const { data: newCandidate, error: insertError } = await supabase
          .from("candidates")
          .insert({
            name: candidateName,
            full_name: candidateName,
            email: candidateEmail,
            nic: candidateNIC,
            link_token: generateToken(),
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          })
          .select()
          .single();

        if (insertError) {
          console.error(`❌ Error inserting candidate ${candidateName}:`, insertError);
          errorDetails.push(`Row ${index + 1}: Database error - ${insertError.message}`);
          errors++;
        } else {
          successfulInserts++;
          console.log(`✅ Added candidate: ${candidateName} (ID: ${newCandidate.id})`);
        }
      } catch (candidateError) {
        console.error(`❌ Error processing candidate at row ${index + 1}:`, candidateError);
        errorDetails.push(`Row ${index + 1}: Processing error - ${candidateError.message}`);
        errors++;
      }
    }

    console.log(`🎉 Upload completed: ${successfulInserts} successful, ${duplicates} duplicates, ${errors} errors`);

    uploadDetails.step = 'completed';
    uploadDetails.successfulInserts = successfulInserts;
    uploadDetails.duplicates = duplicates;
    uploadDetails.errors = errors;

    // Consider upload successful if we processed any candidates without critical errors
    const hasProcessedCandidates = successfulInserts > 0 || duplicates > 0;
    
    return NextResponse.json({ 
      success: hasProcessedCandidates, // Success if we processed candidates (even with duplicates)
      message: successfulInserts > 0 
        ? `Successfully uploaded ${successfulInserts} new candidates. ${duplicates} candidates already existed.`
        : duplicates > 0
          ? `All ${duplicates} candidates already exist in the system. No new candidates were added.`
          : `Failed to upload any candidates. ${errors} errors occurred.`,
      details: {
        successful: successfulInserts,
        duplicates: duplicates,
        errors: errors,
        total: candidates.length,
        duplicateDetails: duplicateDetails.slice(0, 10),
        errorDetails: errorDetails.slice(0, 10)
      },
      debug: uploadDetails
    });

  } catch (err) {
    console.error('💥 Upload candidates error:', err);
    uploadDetails.step = 'error';
    uploadDetails.errors.push(err.message);
    
    return NextResponse.json({ 
      success: false, 
      error: `Upload failed: ${err.message}`,
      debug: uploadDetails
    }, { status: 500 });
  }
}