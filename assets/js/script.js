// File: assets/js/popup-menu.js (Nama baru)

document.addEventListener('DOMContentLoaded', () => {
  const komponenBtn = document.getElementById('komponen-btn');
  const komponenPopup = document.getElementById('komponen-popup');

  if (komponenBtn && komponenPopup) {
    komponenBtn.addEventListener('click', (event) => {
      event.preventDefault(); 
      event.stopPropagation(); 

      // Toggle tampilan popup
      const isVisible = komponenPopup.style.display === 'block';
      komponenPopup.style.display = isVisible ? 'none' : 'block';
    });

    // Menutup popup jika klik di luar
    window.addEventListener('click', (event) => {
      if (!komponenBtn.contains(event.target) && !komponenPopup.contains(event.target)) {
        komponenPopup.style.display = 'none';
      }
    });
    
    // Mencegah popup tertutup saat diklik di dalamnya
     komponenPopup.addEventListener('click', (event) => {
         event.stopPropagation(); 
    });

  } else {
    console.warn('Tombol Komponen atau Popup tidak ditemukan.');
  }
});