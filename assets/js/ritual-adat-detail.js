// File: assets/js/ritual-adat-detail.js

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
  
  // Pastikan variabel 'supabaseClient' ada (dibuat oleh supabase-client.js)
  if (typeof supabaseClient === 'undefined') {
    console.error("Klien Supabase ('supabaseClient') tidak terinisialisasi. Periksa urutan skrip di HTML.");
    return;
  }

  // Ambil semua elemen HTML yang akan diisi
  const judulElement = document.getElementById('detail-judul');
  const deskripsiElement = document.getElementById('detail-deskripsi');
  const gambarElement = document.getElementById('detail-gambar');
  const dimilikiSection = document.getElementById('dimiliki-section');
  const dimilikiListContainer = document.getElementById('detail-dimiliki-list');
  const breadcrumbCurrent = document.getElementById("breadcrumb-current");

  // Dapatkan ID ritual dari URL (misal: "Pagelaran_Wayang")
  const ritualId = getUrlParameter('id');

  if (!ritualId) {
    judulElement.textContent = 'Error';
    deskripsiElement.textContent = 'ID Ritual tidak ditemukan di URL.';
    console.error('ID Ritual tidak ditemukan di URL.');
    return;
  }

  // Ambil SATU data spesifik dari tabel 'ritual_adat' yang 'id'-nya cocok
  const { data: ritualData, error } = await supabaseClient
    .from('ritual_adat')    // Nama tabel Anda di Supabase
    .select('*')            // Ambil semua kolom
    .eq('id', ritualId)     // Di mana kolom 'id' sama dengan ritualId dari URL
    .single();              // Hanya ambil satu hasil (bukan array)

  // Tangani jika terjadi error atau data tidak ditemukan
  if (error || !ritualData) {
    console.error("Error mengambil dokumen:", error?.message);
    judulElement.textContent = 'Data Tidak Ditemukan';
    deskripsiElement.textContent = `Detail untuk ritual "${ritualId}" tidak dapat ditemukan.`;
    gambarElement.src = '../assets/images/image-placeholder.svg';
    gambarElement.alt = 'Data tidak ditemukan';
    dimilikiSection.style.display = 'none';
    return;
  }

  // --- Jika Data Berhasil Ditemukan ---

  // 1. Isi Judul dan Deskripsi
  judulElement.textContent = ritualData.nama;
  breadcrumbCurrent.textContent = ritualData.nama;
  deskripsiElement.textContent = ritualData.deskripsi;
  document.title = `${ritualData.nama} - Rumah Tradisional Jawa`; // Update judul tab browser

  // 2. Isi Gambar
  gambarElement.alt = `Gambar ${ritualData.nama}`;
  if (ritualData.gambar_url) {
    gambarElement.src = ritualData.gambar_url; // Langsung dari URL di database
    gambarElement.onerror = () => { // Jika link gambar rusak
        gambarElement.src = '../assets/images/image-placeholder.svg'; 
        gambarElement.classList.add('detail-image-placeholder');
    };
  } else {
    // Jika tidak ada URL gambar di database
    gambarElement.src = '../assets/images/placeholder.png';
  }

  // 3. Isi Daftar 'Dimiliki Oleh' (dari kolom 'jsonb' Anda)
  const dimilikiOleh = ritualData.dimiliki_oleh || []; // Ambil array dari database

  if (dimilikiOleh.length > 0) {
    dimilikiListContainer.innerHTML = ''; // Kosongkan kontainer
    
    // Buat 2 elemen <ul> untuk 2 kolom
    const listColumn1 = document.createElement('ul');
    listColumn1.className = 'list-column';
    const listColumn2 = document.createElement('ul');
    listColumn2.className = 'list-column';

    // Hitung titik tengah untuk membagi daftar
    const half = Math.ceil(dimilikiOleh.length / 2);
    
    dimilikiOleh.forEach((itemNama, index) => {
      const listItem = document.createElement('li');

      const linkElement = document.createElement("a");
      linkElement.innerHTML = itemNama;
      const link = itemNama.toLowerCase().split(' ');
      linkElement.href = `jenis-rumah-sub-detail.html?id=${link[0]}_${link.join('')}`;
      linkElement.className = "dimiliki-item-link";

      listItem.appendChild(linkElement); // Data sudah berupa string
      
      // Bagi item ke kolom 1 atau 2
      if (index < half) {
        listColumn1.appendChild(listItem);
      } else {
        listColumn2.appendChild(listItem);
      }
    });

    // Masukkan kedua kolom ke kontainer
    dimilikiListContainer.appendChild(listColumn1);
    dimilikiListContainer.appendChild(listColumn2);
    // Tampilkan seluruh bagian "Dimiliki oleh"
    dimilikiSection.style.display = 'block';
  } else {
    // Jika array 'dimiliki_oleh' kosong, sembunyikan bagian itu
    dimilikiSection.style.display = 'none';
  }
});