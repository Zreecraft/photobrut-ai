import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://vqmtlmnoqegpwdixjztn.supabase.co/rest/v1/';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZxbXRsbW5vcWVncHdkaXhqenRuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODc1NDE1NDUsImV4cCI6MjEwMzExNzU0NX0.CYRQ8uao7gh9TdDBMJgmpqQXA_HEA4HhFenIsMb7700';

export const supabase = createClient(supabaseUrl, supabaseKey);