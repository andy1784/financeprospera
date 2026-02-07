// Initialize Supabase Client
// Ensure config.js is loaded BEFORE this file

if (typeof supabase === 'undefined') {
    console.error('Supabase SDK not loaded.');
} else if (typeof SUPABASE_URL === 'undefined' || typeof SUPABASE_ANON_KEY === 'undefined') {
    console.error('Supabase credentials not found. Make sure config.js is loaded.');
} else {
    window.supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    console.log('Supabase client initialized');
}
