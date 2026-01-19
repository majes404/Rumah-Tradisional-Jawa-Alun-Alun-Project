// File: assets/js/component-loader.js

/**
 * Fungsi untuk memuat konten HTML dari file lain ke dalam sebuah elemen.
 * @param {string} url - Path ke file HTML komponen (cth: '../components/navbar.html')
 * @param {string} elementId - ID dari elemen 'placeholder' (cth: 'navbar-placeholder')
 */
async function loadComponent(url, elementId) {
  const element = document.getElementById(elementId);
  if (!element) {
    console.warn(`Elemen placeholder '${elementId}' tidak ditemukan.`);
    return;
  }

  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Gagal memuat komponen: ${url}`);
    }
    const html = await response.text();
    element.innerHTML = html;
  } catch (error) {
    console.error(error);
    element.innerHTML = `<p>Gagal memuat ${elementId}.</p>`;
  }
}

// Saat halaman dimuat, panggil fungsi untuk memuat navbar dan footer
document.addEventListener("DOMContentLoaded", () => {
  // Path '../' benar karena file HTML ada di dalam folder 'pages'
  loadComponent("../components/navbar.html", "navbar-placeholder");
  loadComponent("../components/footer.html", "footer-placeholder");
});
