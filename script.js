
// =================================
// NETVERSE - JAVASCRIPT
// =================================

console.log("NetVerse berhasil dijalankan!");

// =================================
// TOMBOL MASUK
// =================================

const tombolMasuk = document.querySelector("header button");

if (tombolMasuk) {
    tombolMasuk.addEventListener("click", function () {
        alert("Selamat datang di NetVerse!");
    });
}



 // =================================
 // MENGAMBIL ARTIKEL DARI SUPABASE
 // =================================

const wadahArtikel = document.querySelector(
    "#materi .daftar-artikel"
);

let artikelAdmin = [];

async function ambilArtikelAdmin() {

    const { data, error } = await supabaseClient
        .from("artikel")
        .select("*")
        .eq("status", "Terbit")
        .order("created_at", { ascending: false });

    if (error) {
        console.error("Gagal mengambil artikel:", error.message);
        return;
    }

    artikelAdmin = data || [];

    tampilkanArtikelAdmin();
}



// =================================
// FORMAT ISI ARTIKEL NETVERSE
// =================================

function formatArtikel(teks) {

    const baris = String(teks || "")
        .replace(/\r\n/g, "\n")
        .replace(/\r/g, "\n")
        .split("\n");

    let hasil = "";
    let paragraf = [];
    let jenisList = "";

    // Mengamankan teks agar tidak menjalankan HTML berbahaya
    function amankan(teks) {
        return teks
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }

    // Format tulisan tebal
    function formatTeks(teks) {
        return amankan(teks).replace(
            /\*\*(.*?)\*\*/g,
            "<strong>$1</strong>"
        );
    }

    function tutupParagraf() {
        if (paragraf.length > 0) {
            hasil += "<p>" +
                paragraf.map(formatTeks).join(" ") +
                "</p>";

            paragraf = [];
        }
    }

    function tutupList() {
        if (jenisList) {
            hasil += `</${jenisList}>`;
            jenisList = "";
        }
    }

    baris.forEach(function (teks) {

        const isi = teks.trim();

        // Baris kosong
        if (!isi) {
            tutupParagraf();
            tutupList();
            return;
        }

        // Judul utama
        if (isi.startsWith("# ")) {
            tutupParagraf();
            tutupList();

            hasil += `<h2>${formatTeks(isi.substring(2))}</h2>`;
            return;
        }

        // Subjudul
        if (isi.startsWith("## ")) {
            tutupParagraf();
            tutupList();

            hasil += `<h3>${formatTeks(isi.substring(3))}</h3>`;
            return;
        }

        // Subjudul tingkat tiga
        if (isi.startsWith("### ")) {
            tutupParagraf();
            tutupList();

            hasil += `<h4>${formatTeks(isi.substring(4))}</h4>`;
            return;
        }

        // Daftar bernomor
        const nomor = isi.match(/^\d+\.\s+(.+)$/);

        if (nomor) {
            tutupParagraf();

            if (jenisList !== "ol") {
                tutupList();
                hasil += "<ol>";
                jenisList = "ol";
            }

            hasil += `<li>${formatTeks(nomor[1])}</li>`;
            return;
        }

        // Daftar poin
        const poin = isi.match(/^[-*]\s+(.+)$/);

        if (poin) {
            tutupParagraf();

            if (jenisList !== "ul") {
                tutupList();
                hasil += "<ul>";
                jenisList = "ul";
            }

            hasil += `<li>${formatTeks(poin[1])}</li>`;
            return;
        }

        // Paragraf biasa
        tutupList();
        paragraf.push(isi);

    });

    tutupParagraf();
    tutupList();

    return hasil;
}


// =================================
// MENAMPILKAN ARTIKEL ADMIN
// =================================

function tampilkanArtikelAdmin() {

    if (!wadahArtikel) return;

    wadahArtikel.querySelectorAll(".artikel-admin")
        .forEach(function (artikel) {
            artikel.remove();
        });

    artikelAdmin.forEach(function (artikel) {

        const kartu = document.createElement("article");
        kartu.className = "artikel-card artikel-admin";

        const kategoriMap = {
            "Jaringan Komputer": "jaringan",
            "Sistem Operasi": "sistem-operasi",
            "Routing & Switching": "routing",
            "Keamanan Jaringan": "keamanan",
            "Hardware": "hardware",
            "Programming & Web": "programming",
            "Teknologi Digital": "teknologi"
        };

        kartu.dataset.kategori =
            kategoriMap[artikel.kategori] || "lainnya";

        const label = document.createElement("span");
        label.className = "artikel-kategori";
        label.textContent = artikel.kategori;

        const judul = document.createElement("h3");
        judul.textContent = artikel.judul;

        const ringkasan = document.createElement("p");
        ringkasan.className = "artikel-ringkasan";
        ringkasan.textContent = artikel.ringkasan;

        const isi = document.createElement("details");
        isi.className = "artikel-detail";

        const tombolBaca = document.createElement("summary");
        tombolBaca.textContent = "Baca Selengkapnya";

        const konten = document.createElement("div");
        konten.className = "artikel-isi";

        konten.innerHTML = formatArtikel(artikel.isi);

        isi.append(tombolBaca, konten);

        kartu.append(
            label,
            judul,
            ringkasan,
            isi
        );

        wadahArtikel.appendChild(kartu);
    });
}

ambilArtikelAdmin();



// =================================
// MENGAMBIL BERITA DARI SUPABASE
// =================================

async function tampilkanBeritaPublik() {

    const tempatBerita = document.getElementById(
        "daftarBeritaPublik"
    );

    if (!tempatBerita) return;

    const { data, error } = await supabaseClient
        .from("berita")
        .select("*")
        .eq("status", "Terbit")
        .order("created_at", { ascending: false });

    if (error) {
        console.error("Gagal mengambil berita:", error.message);
        tempatBerita.textContent = "Berita gagal dimuat.";
        return;
    }

    tempatBerita.innerHTML = "";

    const beritaTerbit = data || [];

    if (beritaTerbit.length === 0) {
        tempatBerita.textContent = "Belum ada berita terbaru.";
        return;
    }

    beritaTerbit.forEach(function(berita) {

        const kartu = document.createElement("div");
        kartu.className = "berita-card";

        const judul = document.createElement("h3");
        judul.textContent = berita.judul;

        const ringkasan = document.createElement("p");
        ringkasan.textContent = berita.ringkasan;

        const kategori = document.createElement("span");
        kategori.textContent = berita.kategori;

        kartu.append(judul, ringkasan, kategori);

        tempatBerita.appendChild(kartu);
    });
}

tampilkanBeritaPublik();


// =================================
// MENAMPILKAN TUTORIAL DARI ADMIN
// =================================

function tampilkanTutorialPublik() {

    const tempatTutorial = document.getElementById(
        "daftarTutorialPublik"
    );

    if (!tempatTutorial) return;

    const daftarTutorial = JSON.parse(
        localStorage.getItem("netverseTutorial") || "[]"
    );

    tempatTutorial.innerHTML = "";

    const tutorialTerbit = daftarTutorial.filter(function(tutorial) {
        return tutorial.status === "Terbit";
    });

    if (tutorialTerbit.length === 0) {
        tempatTutorial.textContent = "Belum ada tutorial tersedia.";
        return;
    }

    tutorialTerbit.forEach(function(tutorial) {

        const kartu = document.createElement("div");
        kartu.className = "tutorial-card";

        const judul = document.createElement("h3");
        judul.textContent = tutorial.judul;

        const ringkasan = document.createElement("p");
        ringkasan.textContent = tutorial.ringkasan;

        const kategori = document.createElement("span");
        kategori.textContent = tutorial.kategori;

        kartu.append(judul, ringkasan, kategori);

        tempatTutorial.appendChild(kartu);
    });
}

tampilkanTutorialPublik();