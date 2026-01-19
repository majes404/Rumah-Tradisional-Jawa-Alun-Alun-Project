// File: assets/js/komponen-atap.js

document.addEventListener('DOMContentLoaded', async () => {
  // Pastikan variabel 'supabaseClient' ada
  if (typeof supabaseClient === 'undefined') {
    console.error("Klien Supabase ('supabaseClient') tidak terinisialisasi.");
    return;
  }
  
  const gridContainer = document.getElementById('komponen-grid');
  if (!gridContainer) return;

  gridContainer.innerHTML = 'Memuat komponen...'; // Pesan loading

  // Ambil data dari tabel 'komponen', tapi HANYA yang tipenya 'atap'
  const { data, error } = await supabaseClient
    .from('komponen') 
    .select('*')
    .eq('tipe', 'atap'); // <-- Ini adalah filter penting!

  if (error) {
    console.error("Error mengambil data komponen:", error.message);
    gridContainer.innerHTML = "<p>Gagal memuat data.</p>";
    return;
  }

  if (data.length === 0) {
    gridContainer.innerHTML = "<p>Belum ada data komponen atap.</p>";
    return;
  }

  gridContainer.innerHTML = ''; 

  // Loop data dan buat elemen link
  data.forEach(komponen => {
    const linkElement = document.createElement('a');
    // Siapkan link untuk halaman detail (langkah selanjutnya)
    linkElement.href = `komponen-detail.html?id=${komponen.id}`; 
    linkElement.className = 'komponen-grid-link';
    
    // Tambahkan nama dan panah
    linkElement.innerHTML = `
      <span>${komponen.nama}</span>
      <span class="arrow-link">&gt;</span>
    `;
    
    gridContainer.appendChild(linkElement);
  });
});