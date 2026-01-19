// File: assets/js/komponen.js (BARU)

/**
 * Fungsi untuk mendapatkan nilai parameter dari URL.
 */
function getUrlParameter(name) {
  name = name.replace(/[\[]/, '\\[').replace(/[\]]/, '\\]');
  const regex = new RegExp('[\\?&]' + name + '=([^&#]*)');
  const results = regex.exec(location.search);
  return results === null ? null : decodeURIComponent(results[1].replace(/\+/g, ' '));
}

document.addEventListener('DOMContentLoaded', async () => {
  // Pastikan variabel 'supabaseClient' ada
  if (typeof supabaseClient === 'undefined') {
    console.error("Klien Supabase ('supabaseClient') tidak terinisialisasi.");
    return;
  }
  
  const gridContainer = document.getElementById('komponen-grid');
  const titleElement = document.getElementById('komponen-title');
  const breadcrumbCurrent = document.getElementById("breadcrumb-current");

  // 1. Ambil 'tipe' dari URL
  const tipeKomponen = getUrlParameter('tipe'); // Hasilnya: "atap", "tiang", atau "ruang"

  if (!tipeKomponen) {
    titleElement.textContent = "Tipe Komponen Tidak Valid";
    gridContainer.innerHTML = "<p>Silakan pilih tipe komponen dari menu.</p>";
    return;
  }

  // 2. Tentukan Judul Halaman berdasarkan 'tipe'
  const titles = {
    'atap': 'Komponen Atap Rumah',
    'tiang': 'Komponen Tiang Rumah',
    'ruang': 'Ruang Rumah'
  };
  
  const title = titles[tipeKomponen] || 'Komponen';
  titleElement.textContent = title.toUpperCase();
  breadcrumbCurrent.textContent = title;
  document.title = title; // Update judul tab browser

  // 3. Ambil data dari Supabase berdasarkan 'tipe'
  gridContainer.innerHTML = 'Memuat komponen...'; 

  const { data, error } = await supabaseClient
    .from('komponen') 
    .select('*')
    .eq('tipe', tipeKomponen); // <-- Filter berdasarkan 'tipe'

  if (error) {
    console.error("Error mengambil data komponen:", error.message);
    gridContainer.innerHTML = "<p>Gagal memuat data.</p>";
    return;
  }

  if (data.length === 0) {
    gridContainer.innerHTML = `<p>Belum ada data untuk komponen tipe '${tipeKomponen}'.</p>`;
    return;
  }

  // 4. Tampilkan data di grid (sama seperti sebelumnya)
  gridContainer.innerHTML = ''; 
  data.forEach(komponen => {
    const linkElement = document.createElement('a');
    linkElement.href = `komponen-detail.html?id=${komponen.id}`; 
    linkElement.className = 'komponen-grid-link';
    
    linkElement.innerHTML = `
      <span>${komponen.nama}</span>
      <span class="arrow-link">&gt;</span>
    `;
    
    gridContainer.appendChild(linkElement);
  });
});