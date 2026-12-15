const SUPABASE_URL = "https://afihykkdxrgzyrmzqmwv.supabase.co/rest/v1/";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_LSvNnMTUVkWg7UCg0Hu7GA_3D0x7edc";

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY
);
