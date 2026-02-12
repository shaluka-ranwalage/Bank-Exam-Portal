// app/api/admin/upload-profile-picture/route.js
import { NextResponse } from 'next/server';
import { db } from '@/utils/db';
import { verifyToken } from '@/utils/auth';

export async function POST(req) {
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

    const formData = await req.formData();
    const file = formData.get('profilePicture');

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json({ error: 'Only JPEG, PNG, and WebP images are allowed' }, { status: 400 });
    }

    // Validate file size (5MB max)
    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      return NextResponse.json({ error: 'File size must be less than 5MB' }, { status: 400 });
    }

    // Convert file to buffer
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Generate unique filename
    const fileExtension = file.name.split('.').pop();
    const fileName = `profile-${user.id}-${Date.now()}.${fileExtension}`;

    console.log('📁 Uploading file to storage:', fileName);

    // First, check if the storage bucket exists and create if needed
    try {
      // Try to upload to admin-profiles bucket
      const { data: uploadData, error: uploadError } = await db.storage
        .from('admin-profiles')
        .upload(fileName, buffer, {
          contentType: file.type,
          upsert: true
        });

      if (uploadError) {
        console.log('⚠️ admin-profiles bucket failed, trying profiles bucket...');
        
        // Try profiles bucket as fallback
        const { data: fallbackUpload, error: fallbackError } = await db.storage
          .from('profiles')
          .upload(fileName, buffer, {
            contentType: file.type,
            upsert: true
          });

        if (fallbackError) {
          console.error('❌ All storage uploads failed:', fallbackError);
          return NextResponse.json({ error: 'Failed to upload image to storage' }, { status: 500 });
        }

        console.log('✅ File uploaded to fallback bucket:', fallbackUpload);
        
        // Get public URL from fallback bucket
        const { data: { publicUrl } } = db.storage
          .from('profiles')
          .getPublicUrl(fileName);

        await updateUserProfile(user.id, publicUrl);
        
        return NextResponse.json({
          success: true,
          profile_picture_url: publicUrl,
          message: 'Profile picture updated successfully'
        });
      }

      console.log('✅ File uploaded to admin-profiles bucket:', uploadData);

      // Get public URL
      const { data: { publicUrl } } = db.storage
        .from('admin-profiles')
        .getPublicUrl(fileName);

      await updateUserProfile(user.id, publicUrl);
      
      return NextResponse.json({
        success: true,
        profile_picture_url: publicUrl,
        message: 'Profile picture updated successfully'
      });

    } catch (storageError) {
      console.error('❌ Storage error:', storageError);
      return NextResponse.json({ error: 'Storage configuration error' }, { status: 500 });
    }

  } catch (error) {
    console.error('💥 Upload profile picture error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// Helper function to update user profile in database
async function updateUserProfile(userId, profilePictureUrl) {
  try {
    // First try to update admin_users table
    const { error: adminUpdateError } = await db
      .from('admin_users')
      .update({ 
        profile_picture_url: profilePictureUrl,
        updated_at: new Date().toISOString()
      })
      .eq('id', userId);

    if (adminUpdateError) {
      console.log('⚠️ admin_users update failed, trying users table...');
      
      // Try users table as fallback
      const { error: usersUpdateError } = await db
        .from('users')
        .update({ 
          profile_picture_url: profilePictureUrl,
          updated_at: new Date().toISOString()
        })
        .eq('id', userId);

      if (usersUpdateError) {
        console.error('❌ All database updates failed:', usersUpdateError);
        throw new Error('Failed to update profile in database');
      }
      
      console.log('✅ Profile updated in users table');
    } else {
      console.log('✅ Profile updated in admin_users table');
    }
    
  } catch (error) {
    console.error('❌ Database update error:', error);
    throw error;
  }
}