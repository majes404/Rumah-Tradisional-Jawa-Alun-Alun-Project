// File: assets/js/ukiran.js

document.addEventListener("DOMContentLoaded", async () => {
  // Pastikan variabel 'supabaseClient' ada
  if (typeof supabaseClient === "undefined") {
    console.error("Klien Supabase ('supabaseClient') tidak terinisialisasi.");
    return;
  }

  // Dapatkan kontainer grid
  const gridContainer = document.getElementById("ukiran-grid");
  if (!gridContainer) return;

  gridContainer.innerHTML = "Memuat data ukiran..."; // Pesan loading

  // Ambil SEMUA data dari tabel 'ukiran'
  const { data, error } = await supabaseClient
    .from("ukiran") // <-- Nama tabel Anda di Supabase
    .select("*");

  // Tangani error
  if (error) {
    console.error("Error mengambil data ukiran:", error.message);
    gridContainer.innerHTML = "<p>Gagal memuat data.</p>";
    return;
  }

  // Tangani jika data kosong
  if (data.length === 0) {
    gridContainer.innerHTML = "<p>Belum ada data ukiran.</p>";
    return;
  }

  // Kosongkan grid sebelum diisi
  gridContainer.innerHTML = "";

  // Loop data dan buat elemen HTML
  data.forEach((ukiran) => {
    // Buat elemen link (<a>)
    const linkElement = document.createElement("a");
    linkElement.href = `ukiran-detail.html?id=${ukiran.id}`; // Gunakan ID dari database
    linkElement.className = "grid-item-link";

    // Buat elemen div item (<div>)
    const itemElement = document.createElement("div");
    itemElement.className = "grid-item";

    // Buat elemen gambar
    const imageElement = document.createElement("img");
    imageElement.src = ukiran.gambar_url; // Langsung pakai URL dari database
    imageElement.alt = ukiran.nama;
    imageElement.className = "item-image-placeholder"; // Tetap pakai class ini untuk styling
    imageElement.onerror = () => {
      imageElement.src = "../assets/images/image-placeholder.svg"; // Fallback
    };

    // Buat elemen label (<p>)
    const labelElement = document.createElement("p");
    labelElement.className = "item-label";
    labelElement.textContent = ukiran.nama;

    // Susun elemen
    itemElement.appendChild(imageElement);
    itemElement.appendChild(labelElement);
    linkElement.appendChild(itemElement);

    // Tambahkan ke grid
    gridContainer.appendChild(linkElement);
  });
});
