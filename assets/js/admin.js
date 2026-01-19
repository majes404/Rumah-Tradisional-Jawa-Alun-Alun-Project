// File: assets/js/admin.js

document.addEventListener('DOMContentLoaded', () => {
  if (typeof supabaseClient === 'undefined') {
    console.error("Klien Supabase ('supabaseClient') tidak terinisialisasi.");
    return;
  }

  // --- 1. DEFINISI SKEMA TABEL ---
  // Ini adalah "peta" untuk membangun formulir dan tabel
  const tableSchemas = {
    ritual_adat: {
      primaryKey: 'id',
      columns: [
        { name: 'id', label: 'ID (Primary Key)', type: 'text' },
        { name: 'nama', label: 'Nama', type: 'text' },
        { name: 'deskripsi', label: 'Deskripsi', type: 'textarea' },
        { name: 'gambar_url', label: 'URL Gambar', type: 'text' },
        { name: 'dimiliki_oleh', label: 'Dimiliki Oleh (JSON)', type: 'json' }
      ]
    },
    ukiran: {
      primaryKey: 'id',
      columns: [
        { name: 'id', label: 'ID (Primary Key)', type: 'text' },
        { name: 'nama', label: 'Nama', type: 'text' },
        { name: 'deskripsi', label: 'Deskripsi', type: 'textarea' },
        { name: 'gambar_url', label: 'URL Gambar', type: 'text' },
        { name: 'dimiliki_oleh', label: 'Dimiliki Oleh (JSON)', type: 'json' }
      ]
    },
    kategori_rumah: {
      primaryKey: 'kategori_id',
      columns: [
        { name: 'kategori_id', label: 'Kategori ID (Primary Key)', type: 'text' },
        { name: 'nama', label: 'Nama Kategori', type: 'text' },
        { name: 'deskripsi', label: 'Deskripsi', type: 'textarea' },
        { name: 'gambar_url', label: 'URL Gambar Utama', type: 'text' }
      ]
    },
    jenis_rumah_detail: {
      primaryKey: 'id_rumah',
      columns: [
        { name: 'id_rumah', label: 'ID Rumah (Primary Key)', type: 'text' },
        { name: 'kategori_id', label: 'Kategori ID (Foreign Key)', type: 'text' },
        { name: 'nama', label: 'Nama', type: 'text' },
        { name: 'deskripsi', label: 'Deskripsi', type: 'textarea' },
        { name: 'kasta', label: 'Kasta', type: 'text' },
        { name: 'gambar_url', label: 'Daftar Gambar (JSON)', type: 'json' },
        { name: 'upacara_adat', label: 'Upacara Adat (JSON)', type: 'json' },
        { name: 'komponen_atap', label: 'Komponen Atap (JSON)', type: 'json' },
        { name: 'komponen_tiang', label: 'Komponen Tiang (JSON)', type: 'json' },
        { name: 'komponen_ruang', label: 'Komponen Ruang (JSON)', type: 'json' },
        { name: 'komponen_lainnya', label: 'Komponen Lainnya (JSON)', type: 'json' },
        { name: 'ragam_hias', label: 'Ragam Hias (JSON)', type: 'json' }
      ]
    }
  };

  // --- 2. AMBIL ELEMEN PENTING ---
  const tableSelect = document.getElementById('table-select');
  const crudSection = document.getElementById('crud-section');
  const crudTitle = document.getElementById('crud-title');
  const adminForm = document.getElementById('admin-form');
  const formFields = document.getElementById('form-fields');
  const tableHead = document.getElementById('data-table-head');
  const tableBody = document.getElementById('data-table-body');
  const clearBtn = document.getElementById('clear-btn');
  const currentEditIdInput = document.getElementById('current-edit-id');

  let currentTable = ''; // Menyimpan tabel yang sedang aktif
  let currentSchema = {}; // Menyimpan skema tabel yang aktif

  // --- 3. FUNGSI DINAMIS ---

  /**
   * Dipanggil saat dropdown berubah
   */
  const onTableSelectChange = () => {
    currentTable = tableSelect.value;
    if (!currentTable) {
      crudSection.style.display = 'none'; // Sembunyikan jika tidak ada yg dipilih
      return;
    }
    
    currentSchema = tableSchemas[currentTable];
    crudTitle.textContent = `Mengelola Tabel: ${currentTable}`;
    
    buildForm();
    loadData();
    
    crudSection.style.display = 'block'; // Tampilkan form & tabel
  };

  /**
   * (REUSABLE) Membangun formulir berdasarkan skema
   */
  const buildForm = () => {
    formFields.innerHTML = ''; // Kosongkan form
    
    currentSchema.columns.forEach(col => {
      const fieldDiv = document.createElement('div');
      fieldDiv.className = 'form-field';
      
      const label = document.createElement('label');
      label.setAttribute('for', col.name);
      label.textContent = col.label;
      fieldDiv.appendChild(label);
      
      let input;
      if (col.type === 'textarea') {
        input = document.createElement('textarea');
        input.rows = 4;
      } else {
        input = document.createElement('input');
        input.type = 'text';
        if (col.type === 'json') {
          input.value = '[]'; // Default untuk field JSON
        }
      }
      
      input.id = col.name;
      input.name = col.name;
      fieldDiv.appendChild(input);
      formFields.appendChild(fieldDiv);
    });
    
    clearForm(); // Pastikan form bersih
  };

  /**
   * (REUSABLE) READ - Muat data ke tabel
   */
  const loadData = async () => {
    tableBody.innerHTML = '<tr><td colspan="3">Memuat data...</td></tr>';
    tableHead.innerHTML = ''; // Kosongkan header

    // Buat Header Tabel
    const headerRow = document.createElement('tr');
    headerRow.innerHTML = `
      <th>${currentSchema.columns[1].label}</th> 
      <th>${currentSchema.columns[0].label}</th>
      <th>Aksi</th>
    `;
    tableHead.appendChild(headerRow);

    // Ambil Data
    const { data, error } = await supabaseClient
      .from(currentTable)
      .select('*');

    if (error) {
      tableBody.innerHTML = `<tr><td colspan="3">Gagal memuat data: ${error.message}</td></tr>`;
      return;
    }
    if (data.length === 0) {
      tableBody.innerHTML = '<tr><td colspan="3">Belum ada data.</td></tr>';
      return;
    }

    tableBody.innerHTML = ''; // Kosongkan body
    
    data.forEach(item => {
      const pkValue = item[currentSchema.primaryKey]; // Ambil nilai Primary Key
      
      const row = document.createElement('tr');
      row.innerHTML = `
        <td>${item[currentSchema.columns[1].name]}</td>
        <td>${pkValue}</td>
        <td>
          <button class="edit-btn" data-id="${pkValue}">Edit</button>
          <button class="delete-btn" data-id="${pkValue}">Hapus</button>
        </td>
      `;
      tableBody.appendChild(row);
    });
  };

  /**
   * (REUSABLE) CREATE & UPDATE
   */
  const handleSave = async (event) => {
    event.preventDefault();
    
    const formData = new FormData(adminForm);
    const dataToSave = {};
    const pkField = currentSchema.primaryKey;
    let pkValue = '';

    // Ubah FormData menjadi objek, tangani JSON
    currentSchema.columns.forEach(col => {
      const value = formData.get(col.name);
      if (col.type === 'json') {
        try {
          dataToSave[col.name] = JSON.parse(value || '[]'); // Parse string JSON
        } catch (e) {
          alert(`Error: Format JSON tidak valid di field ${col.label}.`);
          throw new Error('Invalid JSON format');
        }
      } else {
        dataToSave[col.name] = value;
      }
      
      if (col.name === pkField) {
        pkValue = value;
      }
    });

    const idBeingEdited = currentEditIdInput.value;
    let error;

    if (idBeingEdited) {
      // --- UPDATE ---
      // 'id' (Primary Key) tidak bisa diubah saat update.
      // Jadi kita hapus dari data yang akan di-update.
      const { [pkField]: removedPk, ...updateData } = dataToSave;
      
      const { error: updateError } = await supabaseClient
        .from(currentTable)
        .update(updateData)
        .eq(pkField, idBeingEdited); // Update baris yang PK-nya cocok
      error = updateError;
      
    } else {
      // --- CREATE ---
      const { error: insertError } = await supabaseClient
        .from(currentTable)
        .insert([dataToSave]); // Insert data baru
      error = insertError;
    }

    if (error) {
      console.error('Error menyimpan data:', error.message);
      alert('Gagal menyimpan data: ' + error.message);
    } else {
      alert('Data berhasil disimpan!');
      clearForm();
      loadData(); // Muat ulang tabel
    }
  };

  /**
   * (REUSABLE) (Persiapan) EDIT
   */
  const handleEdit = async (id) => {
    const { data, error } = await supabaseClient
      .from(currentTable)
      .select('*')
      .eq(currentSchema.primaryKey, id)
      .single();

    if (error || !data) {
      alert('Gagal mengambil data untuk diedit.');
      return;
    }

    // Isi formulir dengan data yang ada
    currentSchema.columns.forEach(col => {
      const input = document.getElementById(col.name);
      if (col.type === 'json') {
        input.value = JSON.stringify(data[col.name] || []); // Ubah array jadi string
      } else {
        input.value = data[col.name];
      }
    });
    
    // Simpan ID yang sedang diedit di input tersembunyi
    currentEditIdInput.value = id;
    // Nonaktifkan input Primary Key agar tidak berubah saat edit
    document.getElementById(currentSchema.primaryKey).readOnly = true; 
  };

  /**
   * (REUSABLE) DELETE
   */
  const handleDelete = async (id) => {
    if (!confirm(`Yakin ingin menghapus data dengan ID: ${id}?`)) {
      return;
    }

    const { error } = await supabaseClient
      .from(currentTable)
      .delete()
      .eq(currentSchema.primaryKey, id);

    if (error) {
      alert('Gagal menghapus data: ' + error.message);
    } else {
      alert('Data berhasil dihapus.');
      loadData(); // Muat ulang tabel
    }
  };

  /**
   * (REUSABLE) Mengosongkan formulir
   */
  const clearForm = () => {
    adminForm.reset(); 
    currentEditIdInput.value = ''; 
    // Aktifkan kembali input Primary Key
    document.getElementById(currentSchema.primaryKey).readOnly = false;
    // Set default untuk semua field JSON
    currentSchema.columns.forEach(col => {
      if (col.type === 'json') {
        document.getElementById(col.name).value = '[]';
      }
    });
  };

  // --- 4. INISIALISASI EVENT LISTENERS ---
  
  // Tangani perubahan dropdown
  tableSelect.addEventListener('change', onTableSelectChange);

  // Tangani klik tombol Simpan
  adminForm.addEventListener('submit', handleSave);

  // Tangani klik tombol Batal/Baru
  clearBtn.addEventListener('click', clearForm);

  // Gunakan Event Delegation untuk tombol Edit & Hapus
  tableBody.addEventListener('click', (event) => {
    const target = event.target;
    if (target.classList.contains('edit-btn')) {
      handleEdit(target.dataset.id);
    }
    if (target.classList.contains('delete-btn')) {
      handleDelete(target.dataset.id);
    }
  });

});