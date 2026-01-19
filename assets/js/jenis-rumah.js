// File: assets/js/jenis-rumah.js

document.addEventListener('DOMContentLoaded', async () => {
  // Pastikan variabel 'supabaseClient' ada
  if (typeof supabaseClient === 'undefined') {
    console.error("Klien Supabase ('supabaseClient') tidak terinisialisasi.");
    return;
  }
  
  const gridContainer = document.getElementById('jenis-rumah-grid');
  if (!gridContainer) return;

  gridContainer.innerHTML = 'Memuat data jenis rumah...'; 

  // Ambil SEMUA data dari tabel 'kategori_rumah'
  const { data, error } = await supabaseClient
    .from('kategori_rumah') // Ambil dari tabel kategori
    .select('*'); 

  if (error) {
    console.error("Error mengambil data jenis rumah:", error.message);
    gridContainer.innerHTML = "<p>Gagal memuat data.</p>";
    return;
  }

  if (data.length === 0) {
    gridContainer.innerHTML = "<p>Belum ada data jenis rumah.</p>";
    return;
  }

  gridContainer.innerHTML = ''; 

  // Loop data dan buat elemen HTML
  data.forEach(kategori => {
    const linkElement = document.createElement('a');
    // Link ke halaman detail dengan 'kategori_id'
    linkElement.href = `jenis-rumah-detail.html?id=${kategori.kategori_id}`; 
    linkElement.className = 'grid-item-link';

    const itemElement = document.createElement('div');
    itemElement.className = 'grid-item';

    const imageElement = document.createElement('img');
    imageElement.src = kategori.gambar_url; // Gunakan URL gambar dari kolom baru
    imageElement.alt = kategori.nama;
    imageElement.className = 'item-image-placeholder';
    imageElement.onerror = () => { 
        imageElement.src = '../assets/images/image-placeholder.svg'; 
    };
   
    const labelElement = document.createElement('p');
    labelElement.className = 'item-label';
    labelElement.textContent = kategori.nama;

    itemElement.appendChild(imageElement);
    itemElement.appendChild(labelElement);
    linkElement.appendChild(itemElement);
    
    gridContainer.appendChild(linkElement);
  });
});