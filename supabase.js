const SUPABASE_URL = "https://zdzryqeepzcinkwgsjwb.supabase.co";
const SUPABASE_KEY = "sb_publishable_M10lNnn0_FXRaSXIiQO-fw_y14FKljL";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);
async function tesKoneksiSupabase() {
    const { data, error } = await supabaseClient
        .from("artikel")
        .select("*");

    if (error) {
        console.error("Koneksi gagal:", error.message);
    } else {
        console.log("Supabase berhasil terhubung!", data);
    }
}

tesKoneksiSupabase();