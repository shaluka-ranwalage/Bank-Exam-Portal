// app/api/admin/results/route.js
import { db } from '@/utils/db'; // Use existing db utility
import { NextResponse } from 'next/server';
import { verifyToken } from '@/utils/auth';

export async function GET(req) {
  const token = req.headers.get('authorization')?.split(' ')[1];
  if (!verifyToken(token)) return NextResponse.json({ error: 'Unauthorized' });

  const { data, error } = await db.from('candidates').select('id, name, email, total_score, passed').order('name', { ascending: true }); // Use db directly

  if (error) return NextResponse.json({ error: error.message });
  return NextResponse.json(data);
}