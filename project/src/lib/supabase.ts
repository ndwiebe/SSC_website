import { createClient } from '@supabase/supabase-js';
import { supabasePublicKey, supabaseUrl } from './supabaseKeys';

if (!supabaseUrl || !supabasePublicKey) {
  throw new Error('Missing Supabase environment variables: PUBLIC_SUPABASE_URL and PUBLIC_SUPABASE_PUBLISHABLE_KEY are required.');
}

export const supabase = createClient(supabaseUrl, supabasePublicKey);
