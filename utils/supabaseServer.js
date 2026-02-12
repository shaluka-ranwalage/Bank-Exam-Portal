// utils/supabaseServer.js
import { createClient } from '@supabase/supabase-js';

export const supabaseServer = () => {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  
  console.log('🔑 Supabase URL:', supabaseUrl ? '✅ Set' : '❌ Missing');
  console.log('🔑 Service Role Key:', supabaseKey ? '✅ Set' : '❌ Missing');
  
  if (!supabaseUrl || !supabaseKey) {
    throw new Error(
      'Missing Supabase environment variables. ' +
      'Required: NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY'
    );
  }
  
  return createClient(supabaseUrl, supabaseKey);
};