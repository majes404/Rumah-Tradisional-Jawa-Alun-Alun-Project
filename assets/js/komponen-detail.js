// File: assets/js/komponen-detail.js

/**
 * Fungsi untuk mendapatkan nilai parameter dari URL.
 */
function getUrlParameter(name) {
  name = name.replace(/[\[]/, '\\[').replace(/[\]]/, '\\]');
  const regex = new RegExp('[\\?&]' + name + '=([^&#]*)');
  const results = regex.exec(location.search);
  return results === null ? null : decodeURIComponent(results[1].replace(/\+/g, ' '));
}

/**
 * Fungsi utama yang dijalankan saat halaman dimuat
 */
document.addEventListener('DOMContentLoaded', async () => {
  
  // Pastikan variabel 'supabaseClient' ada
  if (typeof supabaseClient === 'undefined') {
    console.error("Klien Supabase ('supabaseClient') tidak terinisialisasi.");
    return;
  }

  // Ambil semua elemen HTML yang akan diisi
  const judulElement = document.getElementById('detail-judul');
  const deskripsiElement = document.getElementById('detail-deskripsi');
  const gambarElement = document.getElementById('detail-gambar');
  const dimilikiSection = document.getElementById('dimiliki-section');
  const dimilikiListContainer = document.getElementById('detail-dimiliki-list');
  const breadcrumbParentLink = document.getElementById("breadcrumb-parent-link");
  const breadcrumbCurrent = document.getElementById("breadcrumb-current");

  // Dapatkan ID komponen dari URL (misal: "atap_brunjung")
  const komponenId = getUrlParameter('id');

  if (!komponenId) {
    judulElement.textContent = 'Error: ID Komponen tidak ditemukan.';
    return;
  }

  // Ambil SATU data spesifik dari tabel 'komponen' yang 'id'-nya cocok
  const { data: komponenData, error } = await supabaseClient
    .from('komponen')         // <-- Nama tabel Anda
    .select('*')            
    .eq('id', komponenId)     // Cocokkan dengan ID dari URL
    .single();              

  // Tangani jika terjadi error atau data tidak ditemukan
  if (error || !komponenData) {
    console.error("Error mengambil dokumen:", error?.message);
    judulElement.textContent = 'Data Tidak Ditemukan';
    deskripsiElement.textContent = `Detail untuk komponen "${komponenId}" tidak dapat ditemukan.`;
    gambarElement.src = '../assets/images/placeholder.png';
    gambarElement.alt = 'Data tidak ditemukan';
    dimilikiSection.style.display = 'none';
    return;
  }

  // --- Jika Data Berhasil Ditemukan ---

  // 1. Isi Judul dan Deskripsi
  const titles = {
    'atap': 'Komponen Atap Rumah',
    'tiang': 'Komponen Tiang Rumah',
    'ruang': 'Ruang Rumah'
  };
  
  const title = titles[komponenData.tipe] || 'Komponen';

  judulElement.textContent = komponenData.nama;
  breadcrumbParentLink.textContent = title;
  breadcrumbParentLink.href = "komponen.html?tipe=" + komponenData.tipe;
  breadcrumbCurrent.textContent = komponenData.nama;
  deskripsiElement.textContent = komponenData.deskripsi || 'Deskripsi belum tersedia.';
  document.title = `${komponenData.nama} - Rumah Tradisional Jawa`; 

  // 2. Isi Gambar (dari kolom 'jsonb' 'gambar_url')
  const daftarGambar = komponenData.gambar_url || []; // Ambil array
  
  gambarElement.alt = `Gambar ${komponenData.nama}`;
  
  // Ambil gambar PERTAMA dari array (jika ada)
  if (daftarGambar[0]) {
    gambarElement.src = daftarGambar[0]; // Langsung dari URL di database
    gambarElement.onerror = () => { // Jika link gambar rusak
        gambarElement.src = '../assets/images/image-placeholder.svg'; 
    };
  } else {
    // Jika tidak ada URL gambar di database
    gambarElement.src = '../assets/images/image-placeholder.svg';
  }
  

  const dimilikiOleh = komponenData.dimiliki_oleh || []; 

  if (dimilikiOleh.length > 0) {
    dimilikiListContainer.innerHTML = ''; 
    
    const listColumn1 = document.createElement('ul');
    listColumn1.className = 'list-column';
    const listColumn2 = document.createElement('ul');
    listColumn2.className = 'list-column';

    const half = Math.ceil(dimilikiOleh.length / 2);
    
    dimilikiOleh.forEach((itemNama, index) => {
      const listItem = document.createElement('li');
      
      const linkElement = document.createElement("a");
      linkElement.innerHTML = itemNama;
      const link = itemNama.toLowerCase().split(' ');
      linkElement.href = `jenis-rumah-sub-detail.html?id=${link[0]}_${link.join('')}`;
      linkElement.className = "dimiliki-item-link";

      listItem.appendChild(linkElement); // Data sudah berupa string
      
      if (index < half) {
        listColumn1.appendChild(listItem);
      } else {
        listColumn2.appendChild(listItem);
      }
    });

    dimilikiListContainer.appendChild(listColumn1);
    dimilikiListContainer.appendChild(listColumn2);
    dimilikiSection.style.display = 'block';
  } else {
    dimilikiSection.style.display = 'none';
  }

});