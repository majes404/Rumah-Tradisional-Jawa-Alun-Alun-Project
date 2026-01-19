// File: assets/js/supabase-client.js
const SUPABASE_URL = "https://oflukgkxbehdiusxbtnq.supabase.co";
const SUPABASE_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9mbHVrZ2t4YmVoZGl1c3hidG5xIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjE5MzA4MjIsImV4cCI6MjA3NzUwNjgyMn0.Hp_6btfg8AH-Xti2RjzFyOkKMnb78nnwJsEqrEXPaaY";
const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
