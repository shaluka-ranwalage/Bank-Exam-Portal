// app/api/admin/login/route.js
import { NextResponse } from 'next/server';
import { db } from '@/utils/db'; // Use existing db utility
import { verifyPassword } from '@/utils/password';
import { generateToken } from '@/utils/auth';

export async function POST(req) {
  try {
    const { email, password } = await req.json();

    console.log('🔐 Login attempt for:', email);

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      );
    }

    // Use your existing db utility
    const supabase = db;

    // Find admin user in admin_users table
    const { data: user, error } = await supabase
      .from('admin_users')
      .select('*')
      .eq('email', email.toLowerCase().trim())
      .single();

    if (error || !user) {
      console.log('❌ User not found:', email);
      return NextResponse.json(
        { error: 'Invalid email or password' },
        { status: 401 }
      );
    }

    console.log('✅ User found:', user.email);

    // Verify password
    const isValidPassword = await verifyPassword(password, user.password_hash);
    console.log('🔑 Password valid:', isValidPassword);

    if (!isValidPassword) {
      return NextResponse.json(
        { error: 'Invalid email or password' },
        { status: 401 }
      );
    }

    // Generate JWT token
    const token = generateToken({
      id: user.id,
      email: user.email,
      role: user.role
    });

    console.log('✅ Login successful for:', user.email);

    // Return success
    return NextResponse.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role
      },
      message: 'Login successful'
    });

  } catch (error) {
    console.error('💥 Login error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}