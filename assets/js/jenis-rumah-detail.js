// File: assets/js/jenis-rumah-detail.js

// Fungsi untuk mengambil parameter ID dari URL
function getUrlParameter(name) {
  name = name.replace(/[\[]/, "\\[").replace(/[\]]/, "\\]");
  const regex = new RegExp("[\\?&]" + name + "=([^&#]*)");
  const results = regex.exec(location.search);
  return results === null
    ? null
    : decodeURIComponent(results[1].replace(/\+/g, " "));
}

/**
 * Fungsi untuk membuat satu item grid sub-tipe
 */
function createGridItem(item) {
  const linkElement = document.createElement("a");
  // Link ke halaman sub-detail dengan 'id_rumah'
  linkElement.href = `jenis-rumah-sub-detail.html?id=${item.id_rumah}`;
  linkElement.className = "sub-grid-item-link";

  const itemElement = document.createElement("div");
  itemElement.className = "grid-item";

  const imageElement = document.createElement("img");
  // Ambil gambar PERTAMA dari array 'gambar_url'
  const daftarGambar = item.gambar_url
    .replace(/[{}]/g, "")
    .split(",")
    .map((item) => item.trim().replace(/"/g, ""));
  imageElement.src =
    daftarGambar && daftarGambar[0]
      ? daftarGambar[0]
      : "../assets/images/image-placeholder.svg";
  imageElement.alt = item.nama;
  imageElement.className = "item-image-placeholder";
  imageElement.onerror = () => {
    imageElement.src = "../assets/images/image-placeholder.svg";
  };

  const labelElement = document.createElement("p");
  labelElement.className = "item-label";
  labelElement.textContent = item.nama;

  itemElement.appendChild(imageElement);
  itemElement.appendChild(labelElement);
  linkElement.appendChild(itemElement);

  return linkElement;
}

/**
 * Fungsi utama yang dijalankan saat halaman dimuat
 */
document.addEventListener("DOMContentLoaded", async () => {
  if (typeof supabaseClient === "undefined") {
    console.error("Klien Supabase ('supabaseClient') tidak terinisialisasi.");
    return;
  }

  // Ambil elemen HTML
  const judulElement = document.getElementById("detail-judul");
  const deskripsiElement = document.getElementById("detail-deskripsi");
  const sumberElement = document.getElementById("detail-sumber");
  const subJudulElement = document.getElementById("sub-jenis-judul");
  const subGridContainer = document.getElementById("sub-grid-container");
  const breadcrumbCurrent = document.getElementById("breadcrumb-current");


  // Ambil ID Kategori dari URL (misal: "rumah_joglo")
  const kategoriId = getUrlParameter("id");
  if (!kategoriId) {
    judulElement.textContent = "Error: ID Kategori tidak ditemukan.";
    return;
  }

  // --- 1. Ambil Data Kategori Utama ---
  // (Mengambil dari tabel 'kategori_rumah')
  const { data: kategoriData, error: kategoriError } = await supabaseClient
    .from("kategori_rumah")
    .select("*")
    .eq("kategori_id", kategoriId) // Cocokkan 'kategori_id'
    .single();

  if (kategoriError || !kategoriData) {
    console.error("Error mengambil data kategori:", kategoriError?.message);
    judulElement.textContent = "Data Kategori Tidak Ditemukan";
    return;
  }

  // Isi bagian atas halaman
  judulElement.textContent = kategoriData.nama;
  breadcrumbCurrent.textContent = kategoriData.nama;
  deskripsiElement.textContent = kategoriData.deskripsi;
  sumberElement.textContent = kategoriData.sumber || ""; // Asumsi Anda punya kolom 'sumber'
  subJudulElement.textContent = `JENIS-JENIS ${kategoriData.nama.toUpperCase()}`;
  document.title = `${kategoriData.nama} - Rumah Tradisional Jawa`;

  // --- 2. Ambil Data Sub-Tipe untuk Grid ---
  // (Mengambil dari tabel 'jenis_rumah_detail')
  const { data: subTipeData, error: subTipeError } = await supabaseClient
    .from("jenis_rumah_detail")
    .select("*")
    .eq("kategori_id", kategoriId); // Filter berdasarkan 'kategori_id'

  if (subTipeError) {
    console.error("Error mengambil data sub-tipe:", subTipeError.message);
    subGridContainer.innerHTML = "<p>Gagal memuat sub-jenis.</p>";
    return;
  }

  if (subTipeData.length === 0) {
    subGridContainer.innerHTML =
      "<p>Belum ada data sub-jenis untuk kategori ini.</p>";
    return;
  }

  // Kosongkan dan isi grid
  subGridContainer.innerHTML = "";
  subTipeData.forEach((item) => {
    const gridItem = createGridItem(item);
    subGridContainer.appendChild(gridItem);
  });
});
