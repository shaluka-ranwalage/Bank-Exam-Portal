// create-first-admin.js
import { hashPassword } from './utils/password.js';
import { createClient } from '@supabase/supabase-js';
import { config } from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

// Load environment variables from .env.local
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
config({ path: join(__dirname, '.env.local') });

async function createFirstAdmin() {
  try {
    console.log('🚀 Starting admin user creation...');
    
    // Check if environment variables are loaded
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !supabaseKey) {
      console.error('❌ Missing environment variables:');
      console.error('   NEXT_PUBLIC_SUPABASE_URL:', supabaseUrl ? '✅ Set' : '❌ Missing');
      console.error('   SUPABASE_SERVICE_ROLE_KEY:', supabaseKey ? '✅ Set' : '❌ Missing');
      console.error('\n💡 Make sure your .env.local file exists and contains these variables.');
      return;
    }

    console.log('✅ Environment variables loaded successfully');

    // Initialize Supabase client
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Admin user data - CHANGE THESE TO YOUR PREFERENCES
    const adminData = {
      email: 'shalukar@virtora.com',      // Change this email
      password: 'Shaluka123',    // Change this password
      role: 'admin'
    };

    console.log('📧 Email:', adminData.email);
    console.log('🔑 Password:', adminData.password);
    console.log('⏳ Hashing password...');

    // Hash password
    const passwordHash = await hashPassword(adminData.password);
    console.log('✅ Password hashed successfully');

    // Check if user already exists
    console.log('🔍 Checking if admin user already exists...');
    const { data: existingUser, error: checkError } = await supabase
      .from('admin_users')
      .select('id, email')
      .eq('email', adminData.email)
      .single();

    if (existingUser) {
      console.log('⚠️ Admin user already exists:');
      console.log('   ID:', existingUser.id);
      console.log('   Email:', existingUser.email);
      console.log('   You can use the existing credentials to login.');
      return;
    }

    if (checkError && checkError.code !== 'PGRST116') { // PGRST116 = no rows returned
      console.error('❌ Error checking existing user:', checkError);
      return;
    }

    // Insert new admin user
    console.log('👤 Creating new admin user...');
    const { data, error } = await supabase
      .from('admin_users')
      .insert({
        email: adminData.email,
        password_hash: passwordHash,
        role: adminData.role
      })
      .select()
      .single();

    if (error) {
      console.error('❌ Error creating admin user:', error);
      return;
    }

    console.log('🎉 Admin user created successfully!');
    console.log('================================');
    console.log('📋 Login Credentials:');
    console.log('   Email:', adminData.email);
    console.log('   Password:', adminData.password);
    console.log('   User ID:', data.id);
    console.log('================================');
    console.log('⚠️ Important:');
    console.log('   1. Save these credentials securely');
    console.log('   2. Change the password after first login');
    console.log('   3. Never commit passwords to version control');
    console.log('   4. Test the login immediately');

  } catch (error) {
    console.error('💥 Unexpected error:', error);
  }
}

// Run the function
createFirstAdmin();