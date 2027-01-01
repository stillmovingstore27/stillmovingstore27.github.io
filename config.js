// Supabase > Project Settings > API : URL + clé "anon / publishable" (jamais la clé secrète)
const SUPABASE_URL = "https://fakddzicckcfpowsfbut.supabase.co";
const SUPABASE_KEY = "sb_publishable_8bfvyxOZAkwIRnvjhCUCig_vi8QCDkd";
const db = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
const $ = id => document.getElementById(id);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
