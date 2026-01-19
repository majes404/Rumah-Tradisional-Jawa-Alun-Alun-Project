// File: assets/js/jenis-rumah-sub-detail.js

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
 * Fungsi helper untuk membuat grup daftar (judul + list)
 * @param {string} title - Judul grup (misal "Komponen Atap Rumah")
 * @param {string[]} items - Array berisi item (misal ["Atap Brunjung", ...])
 */
function createListGroup(title, items) {
  // Jika tidak ada item, jangan buat grupnya
  if (!items || items.length === 0) {
    return null;
  }

  const groupDiv = document.createElement("div");
  groupDiv.className = "list-group";

  const h4 = document.createElement("h4");
  h4.textContent = `${title} :`;
  groupDiv.appendChild(h4);

  const ul = document.createElement("ul");
  items.forEach((item) => {
    const li = document.createElement("li");

    const linkElement = document.createElement("a");
    linkElement.innerHTML = item;
    if (title == "Upacara Adat") {
      linkElement.href = `ritual-adat-detail.html?id=${item.replaceAll(" ", "_")}`;
    } else if (title == "Ragam Hias"){
      linkElement.href = `ukiran-detail.html?id=${item.toLowerCase().replaceAll(" ", "_")}`;
    } else {
      linkElement.href = `komponen-detail.html?id=${item.toLowerCase().replaceAll(" ", "_")}`;
    } 

    
    linkElement.className = "dimiliki-item-link";
    li.appendChild(linkElement);
    ul.appendChild(li);
  });

  groupDiv.appendChild(ul);
  return groupDiv;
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
  const kastaElement = document.getElementById("detail-kasta");
  const listsWrapper = document.getElementById("lists-wrapper");
  const gambar1Element = document.getElementById("detail-gambar-1");
  const gambar2Element = document.getElementById("detail-gambar-2");
  const breadcrumbParentLink = document.getElementById("breadcrumb-parent-link");
  const breadcrumbCurrent = document.getElementById("breadcrumb-current");

  // Ambil ID Item dari URL (misal: "joglo_kepuhan_lawakan")
  const itemId = getUrlParameter("id");
  if (!itemId) {
    judulElement.textContent = "Error: ID Item tidak ditemukan.";
    return;
  }

  // Ambil SATU data spesifik dari tabel 'jenis_rumah_detail'
  const { data: itemData, error } = await supabaseClient
    .from("jenis_rumah_detail") // <-- Tabel sub-tipe Anda
    .select("*")
    .eq("id_rumah", itemId) // Cocokkan dengan 'id_rumah'
    .single();

  if (error || !itemData) {
    console.error("Error mengambil dokumen sub-detail:", error?.message);
    judulElement.textContent = "Data Item Tidak Ditemukan";
    return;
  }

  // --- Jika Data Berhasil Ditemukan ---

  // 1. Isi Teks Sederhana
  judulElement.textContent = itemData.nama;
  breadcrumbCurrent.textContent = itemData.nama;
  breadcrumbParentLink.textContent = itemData.kategori_id.split("_").map(w => w[0].toUpperCase() + w.slice(1)).join(" ");;
  breadcrumbParentLink.href = "jenis-rumah-detail.html?id=" + itemData.kategori_id
  deskripsiElement.textContent = itemData.deskripsi;
  kastaElement.textContent =
    itemData.kasta
      .toLowerCase()
      .split(" ")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ") || "-";
  document.title = `${itemData.nama} - Rumah Tradisional Jawa`;

  // 2. Isi Gambar (dari kolom 'jsonb' 'gambar_url')
  const daftarGambar = itemData.gambar_url
    .replace(/[{}]/g, "")
    .split(",")
    .map((item) => item.trim().replace(/"/g, "")); // hapus spasi & tanda kutip || [];

  gambar1Element.src = daftarGambar[0]
    ? daftarGambar[0]
    : "../assets/images/image-placeholder.svg";
  gambar1Element.alt = itemData.nama;
  gambar1Element.onerror = () => {
    gambar1Element.src = "../assets/images/image-placeholder.svg";
  };

  gambar2Element.src = daftarGambar[1]
    ? daftarGambar[1]
    : "../assets/images/image-placeholder.svg";
  gambar2Element.alt = `Denah ${itemData.nama}`;
  gambar2Element.onerror = () => {
    gambar2Element.src = "../assets/images/image-placeholder.svg";
  };

  // Sembunyikan elemen gambar ke-2 jika tidak ada gambar ke-2
  if (!daftarGambar[1]) {
    gambar2Element.style.display = "none";
  }

  // 3. Buat dan Isi Semua Daftar
  listsWrapper.innerHTML = ""; // Kosongkan wrapper

  // Buat grup untuk setiap kolom 'jsonb'
  const grupAtap = createListGroup(
    "Komponen Atap Rumah",
    itemData.komponen_atap
  );
  const grupTiang = createListGroup(
    "Komponen Tiang Rumah",
    itemData.komponen_tiang
  );
  const grupRuang = createListGroup("Ruang Rumah", itemData.komponen_ruang);
  const grupUpacara = createListGroup("Upacara Adat", itemData.upacara_adat);
  const grupHias = createListGroup("Ragam Hias", itemData.ragam_hias);
  const grupLainnya = createListGroup(
    "Komponen Lainnya",
    itemData.komponen_lainnya
  );

  // Tambahkan grup ke wrapper (hanya jika tidak null)
  if (grupAtap) listsWrapper.appendChild(grupAtap);
  if (grupUpacara) listsWrapper.appendChild(grupUpacara);
  if (grupTiang) listsWrapper.appendChild(grupTiang);
  if (grupHias) listsWrapper.appendChild(grupHias);
  if (grupRuang) listsWrapper.appendChild(grupRuang);
  if (grupLainnya) listsWrapper.appendChild(grupLainnya);
});
