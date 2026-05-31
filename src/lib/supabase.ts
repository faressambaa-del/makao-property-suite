import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://brneserplixsrygxifxg.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJybmVzZXJwbGl4c3J5Z3hpZnhnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzk2NjI3MjUsImV4cCI6MjA5NTIzODcyNX0.TnHRu46rwe-jiN6dOMymgAll2JiDhv7grbnuLpAApBA';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);