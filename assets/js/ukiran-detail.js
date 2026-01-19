// File: assets/js/ukiran-detail.js

/**
 * Fungsi untuk mendapatkan nilai parameter dari URL.
 * @param {string} name Nama parameter.
 * @returns {string|null} Nilai parameter atau null jika tidak ada.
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
  const breadcrumbCurrent = document.getElementById("breadcrumb-current");

  // Dapatkan ID ukiran dari URL (misal: "garuda")
  const ukiranId = getUrlParameter('id');

  if (!ukiranId) {
    judulElement.textContent = 'Error';
    deskripsiElement.textContent = 'ID Ukiran tidak ditemukan di URL.';
    console.error('ID Ukiran tidak ditemukan di URL.');
    return;
  }

  // Ambil SATU data spesifik dari tabel 'ukiran' yang 'id'-nya cocok
  const { data: ukiranData, error } = await supabaseClient
    .from('ukiran')         // <-- Nama tabel Anda
    .select('*')            
    .eq('id', ukiranId)     // Cocokkan dengan ID dari URL
    .single();              

  // Tangani jika terjadi error atau data tidak ditemukan
  if (error || !ukiranData) {
    console.error("Error mengambil dokumen:", error?.message);
    judulElement.textContent = 'Data Tidak Ditemukan';
    deskripsiElement.textContent = `Detail untuk ukiran "${ukiranId}" tidak dapat ditemukan.`;
    gambarElement.src = '../assets/images/placeholder.png';
    gambarElement.alt = 'Data tidak ditemukan';
    dimilikiSection.style.display = 'none';
    return;
  }

  // --- Jika Data Berhasil Ditemukan ---

  // 1. Isi Judul dan Deskripsi
  judulElement.textContent = ukiranData.nama;
  breadcrumbCurrent.textContent = ukiranData.nama;
  deskripsiElement.textContent = ukiranData.deskripsi;
  document.title = `${ukiranData.nama} - Rumah Tradisional Jawa`; 

  // 2. Isi Gambar
  gambarElement.alt = `Gambar ${ukiranData.nama}`;
  if (ukiranData.gambar_url) {
    gambarElement.src = ukiranData.gambar_url; // Langsung dari URL di database
    // Kita biarkan kelas 'detail-image-placeholder' tetap ada untuk styling
    gambarElement.onerror = () => { // Jika link gambar rusak
        gambarElement.src = '../assets/images/placeholder.png'; 
    };
  } else {
    gambarElement.src = '../assets/images/image-placeholder.svg';
  }

  // 3. Isi Daftar 'Dimiliki Oleh' (dari kolom 'jsonb' Anda)
  const dimilikiOleh = ukiranData.dimiliki_oleh || []; 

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