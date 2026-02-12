// app/api/admin/user-profile/route.js
import { NextResponse } from 'next/server';
import { db } from '@/utils/db';
import { verifyToken } from '@/utils/auth';

export async function GET(req) {
  try {
    // Check authentication
    const authHeader = req.headers.get('authorization');
    if (!authHeader) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const token = authHeader.split(' ')[1];
    const user = verifyToken(token);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    console.log('🔍 Fetching user data for ID:', user.id);

    // First, let's check what tables and columns exist
    const { data: userData, error } = await db
      .from('admin_users')
      .select('*')
      .eq('id', user.id)
      .single();

    if (error) {
      console.error('❌ Database error:', error);
      
      // If admin_users doesn't exist, try users table as fallback
      const { data: fallbackUser, error: fallbackError } = await db
        .from('users')
        .select('*')
        .eq('id', user.id)
        .single();

      if (fallbackError) {
        console.error('❌ Fallback table error:', fallbackError);
        // Return basic user data from token
        return NextResponse.json({
          id: user.id,
          email: user.email,
          name: 'Admin User',
          full_name: 'Admin User',
          role: user.role || 'Administrator',
          profile_picture_url: null
        });
      }

      console.log('✅ Found user in fallback table:', fallbackUser);
      
      // Map fallback user data
      const responseData = {
        id: fallbackUser.id,
        email: fallbackUser.email,
        name: fallbackUser.name || fallbackUser.full_name || fallbackUser.username || 'Admin User',
        full_name: fallbackUser.full_name || fallbackUser.name || 'Admin User',
        role: fallbackUser.role || 'Administrator',
        profile_picture_url: fallbackUser.profile_picture_url || fallbackUser.avatar_url || null
      };

      return NextResponse.json(responseData);
    }

    console.log('✅ Found user in admin_users:', userData);

    // Map the actual database fields to our expected format
    const responseData = {
      id: userData.id,
      email: userData.email,
      // Try different possible name fields
      name: userData.name || userData.full_name || userData.username || 'Admin User',
      full_name: userData.full_name || userData.name || 'Admin User',
      role: userData.role || 'Administrator',
      profile_picture_url: userData.profile_picture_url || userData.avatar_url || null
    };

    return NextResponse.json(responseData);

  } catch (error) {
    console.error('💥 User profile fetch error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}