// File: assets/js/ritual-adat.js

document.addEventListener('DOMContentLoaded', async () => {
  
  // 1. Cek variabel baru: 'supabaseClient'
  if (typeof supabaseClient === 'undefined') {
    console.error("Klien Supabase ('supabaseClient') tidak terinisialisasi. Periksa urutan skrip di HTML.");
    return;
  }
  
  const gridContainer = document.getElementById('ritual-grid');
  if (!gridContainer) return;

  gridContainer.innerHTML = 'Memuat data ritual...'; 

  // 2. Gunakan variabel baru: 'supabaseClient'
  const { data, error } = await supabaseClient
    .from('ritual_adat')
    .select('*'); 

  if (error) {
    console.error("Error mengambil data ritual:", error.message);
    gridContainer.innerHTML = "<p>Gagal memuat data.</p>";
    return;
  }

  if (data.length === 0) {
    gridContainer.innerHTML = "<p>Belum ada data ritual adat.</p>";
    return;
  }

  gridContainer.innerHTML = ''; 

  data.forEach(ritual => {
    const linkElement = document.createElement('a');
    linkElement.href = `ritual-adat-detail.html?id=${ritual.id}`; 
    linkElement.className = 'grid-item-link';

    const itemElement = document.createElement('div');
    itemElement.className = 'grid-item';

    const imageElement = document.createElement('img');
    imageElement.src = ritual.gambar_url; 
    imageElement.alt = ritual.nama;
    imageElement.className = 'item-image-placeholder'; 
    imageElement.onerror = () => { 
        imageElement.src = '../assets/images/image-placeholder.svg'; 
    };
   
    const labelElement = document.createElement('p');
    labelElement.className = 'item-label';
    labelElement.textContent = ritual.nama;

    itemElement.appendChild(imageElement);
    itemElement.appendChild(labelElement);
    linkElement.appendChild(itemElement);
    gridContainer.appendChild(linkElement);
  });
});