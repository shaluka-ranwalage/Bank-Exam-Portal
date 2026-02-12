// app/api/admin/dashboard/route.js
import { NextResponse } from 'next/server';
import { db } from '@/utils/db'; // Use existing db utility
import { verifyToken } from '@/utils/auth';

export async function GET(req) {
  try {
    const authHeader = req.headers.get('authorization');
    if (!authHeader) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const token = authHeader.split(' ')[1];
    const user = verifyToken(token);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Use your existing db utility
    const supabase = db;

    // Get counts from different tables
    const [
      { count: candidates },
      { count: exams },
      { count: templates },
      { count: activeSessions }
    ] = await Promise.all([
      supabase.from('candidates').select('*', { count: 'exact', head: true }),
      supabase.from('scheduled_exams').select('*', { count: 'exact', head: true }),
      supabase.from('exam_templates').select('*', { count: 'exact', head: true }),
      supabase.from('candidate_exam_links').select('*', { count: 'exact', head: true })
        .eq('status', 'started')
    ]);

    // Get pass rate (count of passed candidates)
    const { count: passedCandidates } = await supabase
      .from('candidates')
      .select('*', { count: 'exact', head: true })
      .eq('passed', true);

    const totalCandidates = candidates || 0;
    const passRate = totalCandidates > 0 ? Math.round((passedCandidates / totalCandidates) * 100) : 0;

    return NextResponse.json({
      candidates: totalCandidates,
      exams: exams || 0,
      templates: templates || 0,
      activeSessions: activeSessions || 0,
      passRate: passRate
    });

  } catch (error) {
    console.error('Dashboard API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}