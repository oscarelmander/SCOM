/* ══════════════════════════════════════════════
   SABIL COM — app.js
   Frontend Logic: UI Interactivity & Navigation
══════════════════════════════════════════════ */

// ─── Init UI ───
document.addEventListener('DOMContentLoaded', () => {
  initNavScroll();
  initNavLinks();
  initContactForm();
});

// ─── Navbar: Efek Blur & Mengecil Saat di-Scroll ───
function initNavScroll() {
  const navbar = document.getElementById('navbar');
  if (!navbar) return;
  
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 60);
  });
}

// ─── Navbar: Deteksi Posisi Halaman (Active Link) ───
function initNavLinks() {
  const links = document.querySelectorAll('.nav-link[href^="#"]');
  const sections = document.querySelectorAll('section[id]');
  
  if (links.length === 0 || sections.length === 0) return;

  window.addEventListener('scroll', () => {
    let current = '';
    sections.forEach(sec => {
      // Toleransi jarak offset agar perpindahan kelas active terasa pas
      if (window.scrollY >= sec.offsetTop - 140) {
        current = sec.id;
      }
    });
    
    links.forEach(link => {
      link.classList.toggle('active', link.getAttribute('href') === `#${current}`);
    });
  });
}

// ─── Responsive: Menu Hamburger (Mobile) ───
function toggleMenu() {
  const navLinks = document.getElementById('navLinks');
  const hamburger = document.getElementById('hamburger');
  
  if (navLinks && hamburger) {
    navLinks.classList.toggle('open');
    hamburger.classList.toggle('active');
  }
}

// Tutup menu otomatis jika salah satu link di klik (khusus tampilan mobile)
document.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('click', () => {
    const navLinks = document.getElementById('navLinks');
    const hamburger = document.getElementById('hamburger');
    if (navLinks && navLinks.classList.contains('open')) {
      navLinks.classList.remove('open');
      hamburger.classList.remove('active');
    }
  });
});

// ─── Contact Form Handling ───
function initContactForm() {
  const form = document.getElementById('contactForm');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault(); // Kita tahan sebentar untuk dikirim via background (AJAX)
    
    const name = form.querySelector('input[name="Nama"]').value;
    
    // Membaca semua data yang diinput di form secara otomatis
    const formData = new FormData(form);

    // Mengirimkan data ke Web3Forms di balik layar tanpa reload halaman
    fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      body: formData
    })
    .then(response => response.json())
    .then(data => {
      if (data.success) {
        // Jika server Web3Forms sukses menerima, munculkan toast keren Anda
        showToast(`📨 Terima kasih ${name}, pesan Anda berhasil dikirim! Kami akan menghubungi segera.`);
        form.reset(); // Kosongkan form kembali
      } else {
        showToast(`❌ Gagal mengirim pesan. Silakan periksa kembali Access Key Anda.`);
      }
    })
    .catch(error => {
      showToast(`❌ Terjadi kesalahan jaringan. Silakan coba lagi nanti.`);
      console.error('Error:', error);
    });
  });
}

// ─── Toast Notification Generator ───
function showToast(message, duration = 4000) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  
  toast.textContent = message;
  toast.classList.add('show');
  
  setTimeout(() => {
    toast.classList.remove('show');
  }, duration);
}

// ─── Fallback Safety Placeholder ───
// Berfungsi agar tombol keranjang di navbar tidak memicu error jika tidak sengaja di-klik
function toggleCart() {
  showToast('🛒 Silakan pilih salah satu kategori produk untuk melihat detail dan memesan via WhatsApp.');
}


/* ─── SISTEM SIDEBAR KERANJANG BELANJA GLOBAL (SABIL COM) ─── */

document.addEventListener("DOMContentLoaded", () => {
  injectCartElements(); // Suntikkan HTML & CSS Keranjang ke halaman
  updateCartBadge();    // Sinkronisasi angka badge navbar
  renderCartItems();    // Render daftar item di dalam keranjang
  bindNavbarCartButton(); // Pastikan tombol navbar bisa diklik di semua halaman
});

// 1. Fungsi Menyuntikkan HTML & CSS Sidebar ke Sisi Kanan Halaman secara Otomatis
function injectCartElements() {
  if (document.getElementById("cartSidebarContainer")) return;

  // SUNTIKAN CSS SIDEBAR TOKOPEDIA STYLE
  const style = document.createElement("style");
  style.innerHTML = `
    .cart-overlay {
      position: fixed; top: 0; left: 0; width: 100%; height: 100%;
      background: rgba(15, 23, 42, 0.6); backdrop-filter: blur(4px);
      z-index: 9998; opacity: 0; pointer-events: none; transition: all 0.3s ease;
    }
    .cart-overlay.active { opacity: 1; pointer-events: auto; }
    
    .cart-sidebar {
      position: fixed; top: 0; right: -400px; width: 380px; height: 100%;
      background: #1e293b; border-left: 1px solid rgba(255, 255, 255, 0.05);
      z-index: 9999; box-shadow: -10px 0 30px rgba(0,0,0,0.3);
      display: flex; flex-direction: column; transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    }
    .cart-sidebar.active { right: 0; }
    @media (max-width: 400px) { .cart-sidebar { width: 100%; right: -100%; } }

    .cart-header {
      padding: 1.5rem; border-bottom: 1px solid rgba(255, 255, 255, 0.05);
      display: flex; justify-content: space-between; align-items: center;
    }
    .cart-header h3 { font-family: 'Syne', sans-serif; font-weight: 700; color: #fff; margin:0; }
    .close-cart-btn { background: none; border: none; color: #94a3b8; cursor: pointer; font-size: 1.5rem; }
    .close-cart-btn:hover { color: #06b6d4; }

    .cart-body { flex-grow: 1; overflow-y: auto; padding: 1.5rem; display: flex; flex-direction: column; gap: 1rem; }
    
    /* ITEM LIST STYLE */
    .cart-item {
      display: flex; gap: 1rem; background: #0f172a; padding: 0.75rem; border-radius: 12px;
      align-items: center; border: 1px solid rgba(255, 255, 255, 0.02);
    }
    .cart-item img { width: 60px; height: 60px; object-fit: cover; border-radius: 8px; background: #1e293b; }
    .item-details { flex-grow: 1; }
    .item-name { color: #fff; font-size: 0.9rem; font-weight: 600; margin-bottom: 0.25rem; }
    
    /* KONTROL JUMLAH */
    .qty-controls { display: flex; align-items: center; gap: 0.75rem; margin-top: 0.5rem; }
    .qty-btn {
      background: #1e293b; border: 1px solid rgba(255, 255, 255, 0.1); color: #fff;
      width: 24px; height: 24px; border-radius: 6px; cursor: pointer;
      display: flex; align-items: center; justify-content: center; font-size: 0.8rem;
    }
    .qty-btn:hover { border-color: #06b6d4; color: #06b6d4; }
    .item-qty { color: #fff; font-size: 0.85rem; font-weight: 600; }
    
    .remove-item-btn { background: none; border: none; color: #ef4444; cursor: pointer; padding: 0.25rem; display: flex; align-items: center; }
    .remove-item-btn:hover { color: #f87171; transform: scale(1.1); }
    .empty-cart-text { color: #94a3b8; text-align: center; margin-top: 3rem; font-size: 0.9rem; }

    .cart-footer { padding: 1.5rem; border-top: 1px solid rgba(255, 255, 255, 0.05); background: #111827; }
    .cart-wa-btn {
      display: flex; align-items: center; justify-content: center; gap: 0.5rem;
      background: #25D366; color: #fff; text-decoration: none; padding: 0.85rem;
      border-radius: 10px; font-weight: 700; font-size: 0.95rem; text-align: center;
      box-shadow: 0 4px 15px rgba(37, 211, 102, 0.2); transition: all 0.2s ease;
    }
    .cart-wa-btn:hover { background: #128C7E; transform: translateY(-2px); }
  `;
  document.head.appendChild(style);

  // SUNTIKAN STRUKTUR HTML SIDEBAR KE BODY
  const container = document.createElement("div");
  container.id = "cartSidebarContainer";
  container.innerHTML = `
    <div class="cart-overlay" id="cartOverlay" onclick="toggleCart()"></div>
    <div class="cart-sidebar" id="cartSidebar">
      <div class="cart-header">
        <h3>Keranjang Belanja</h3>
        <button class="close-cart-btn" onclick="toggleCart()">&times;</button>
      </div>
      <div class="cart-body" id="cartBodyList"></div>
      <div class="cart-footer">
        <a href="#" target="_blank" class="cart-wa-btn" id="cartWaCheckout">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.513 2.266 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.717-1.456L0 24zm6.59-4.846c1.66.986 3.288 1.498 4.76 1.499 5.429 0 9.847-4.388 9.849-9.782.002-2.596-.1-5.033-1.936-6.87-1.837-1.836-4.279-2.846-6.882-2.847-5.432 0-9.85 4.387-9.853 9.782-.001 1.554.437 3.076 1.266 4.422l-.183.503-.941 3.432 3.516-.917.432-.231zm10.634-6.144c-.299-.15-1.765-.871-2.04-.971-.273-.1-.473-.15-.673.15-.199.299-.773.972-.948 1.171-.175.199-.349.224-.648.075-.3-.15-1.265-.467-2.41-1.487-.893-.797-1.495-1.782-1.67-2.081-.175-.299-.019-.462.13-.61.135-.133.3-.349.449-.523.149-.174.199-.299.299-.498.1-.2.05-.374-.025-.523-.075-.15-.673-1.62-.922-2.215-.242-.582-.488-.504-.673-.513-.173-.008-.373-.01-.573-.01-.2 0-.523.075-.798.374-.275.3-.1.572-1.047 1.522-.948.95-2.46 2.32-2.46 5.649 0 3.328 2.422 6.53 2.761 6.977.338.448 4.766 7.278 11.549 10.193 1.613.693 2.871 1.107 3.854 1.419 1.619.515 3.093.442 4.257.269 1.298-.194 2.982-1.218 3.4-2.342.418-1.123.418-2.093.299-2.292-.118-.199-.349-.3-.648-.45z"/></svg>
          Tanyakan Stok & Harga via WA
        </a>
      </div>
    </div>
  </div>`;
  document.body.appendChild(container);
}

// 2. Fungsi Mengunci Event Click ke Tombol Navbar di Berbagai Halaman
// 2. Fungsi Mengunci Event Click ke Tombol Navbar di Berbagai Halaman (DIPERKUAT)
function bindNavbarCartButton() {
  // Mencari tombol dengan berbagai kemungkinan selector yang Anda pakai di index.html
  const cartBtn = document.getElementById("cartBtn") || 
                  document.querySelector(".cart-btn") || 
                  document.querySelector("[onclick='toggleCart()']");
                  
  if (cartBtn) {
    // Hapus inline onclick bawaan html lama agar tidak memicu error ganda
    cartBtn.removeAttribute("onclick");
    
    // Pasang event listener baru yang bersih
    cartBtn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation(); // Mencegah bentrok dengan script menu hamburger
      toggleCart();
    });
  } else {
    // Jika belum ketemu (karena index.html masih loading), coba cari lagi 1 detik kemudian
    setTimeout(bindNavbarCartButton, 1000);
  }
}

// 3. Buka / Tutup Sidebar
function toggleCart() {
  document.getElementById("cartOverlay").classList.toggle("active");
  document.getElementById("cartSidebar").classList.toggle("active");
}

// 4. Membantu Koreksi Path Jalur Gambar Sesuai Tingkat Folder Halaman
function dapatkanFixPath(imagePath) {
  const lokasiSekarang = window.location.pathname;
  
  // Jika user di halaman Utama (index.html), potong awalan '../../' menjadi langsung 'assets/'
  if (!lokasiSekarang.includes("/pages/")) {
    return imagePath.replace("../../", "");
  }
  // Jika user di halaman Kategori (pages/kategori-ht.html), ubah '../../' menjadi '../'
  if (lokasiSekarang.includes("/pages/") && !lokasiSekarang.includes("/products/")) {
    return imagePath.replace("../../", "../");
  }
  // Jika di halaman detail dalam (/pages/products/), biarkan tetap '../../'
  return imagePath;
}

// 5. Tambah Produk Ke Keranjang
function addToCart(productName, productImg) {
  let cart = JSON.parse(localStorage.getItem("sabil_cart")) || [];
  let existingProduct = cart.find(item => item.name === productName);

  if (existingProduct) {
    existingProduct.quantity += 1;
  } else {
    // Selalu simpan path dasar terdalam ('../../assets/...') ke dalam database local
    cart.push({ name: productName, image: productImg, quantity: 1 });
  }

  localStorage.setItem("sabil_cart", JSON.stringify(cart));
  updateCartBadge();
  renderCartItems();
  
  // Otomatis geser buka sidebar kanan
  document.getElementById("cartOverlay").classList.add("active");
  document.getElementById("cartSidebar").classList.add("add", "active");
}

// 6. Ubah Kuantitas (+ / -)
function changeQuantity(productName, amount) {
  let cart = JSON.parse(localStorage.getItem("sabil_cart")) || [];
  let product = cart.find(item => item.name === productName);

  if (product) {
    product.quantity += amount;
    if (product.quantity <= 0) {
      cart = cart.filter(item => item.name !== productName);
    }
    localStorage.setItem("sabil_cart", JSON.stringify(cart));
    updateCartBadge();
    renderCartItems();
  }
}

// 7. Hapus Item
function removeFromCart(productName) {
  let cart = JSON.parse(localStorage.getItem("sabil_cart")) || [];
  cart = cart.filter(item => item.name !== productName);
  localStorage.setItem("sabil_cart", JSON.stringify(cart));
  updateCartBadge();
  renderCartItems();
}

// 8. Sinkronisasi Angka Badge Navbar
function updateCartBadge() {
  const badgeElement = document.getElementById("cartBadge") || document.querySelector(".cart-badge");
  if (!badgeElement) return;
  let cart = JSON.parse(localStorage.getItem("sabil_cart")) || [];
  let totalItems = cart.reduce((total, item) => total + item.quantity, 0);
  badgeElement.textContent = totalItems;
}

// 9. Render Item List ke Sidebar Kanan & Menentukan Path Gambar yang Benar
function renderCartItems() {
  const cartBody = document.getElementById("cartBodyList");
  const checkoutBtn = document.getElementById("cartWaCheckout");
  let cart = JSON.parse(localStorage.getItem("sabil_cart")) || [];

  if (!cartBody) return;

  if (cart.length === 0) {
    cartBody.innerHTML = `<p class="empty-cart-text">Keranjang Anda masih kosong.</p>`;
    if (checkoutBtn) checkoutBtn.style.display = "none";
    return;
  }

  if (checkoutBtn) checkoutBtn.style.display = "flex";
  cartBody.innerHTML = "";

  let waMessageText = "Halo Admin SABIL COM, saya ingin menanyakan stok dan harga terbaru untuk daftar perangkat berikut:\n\n";

  cart.forEach(item => {
    // Koreksi otomatis url gambar produk agar tidak pecah/blank saat pindah halaman
    const pathGambarBenar = dapatkanFixPath(item.image);

    cartBody.innerHTML += `
      <div class="cart-item">
        <img src="${pathGambarBenar}" alt="${item.name}">
        <div class="item-details">
          <div class="item-name">${item.name}</div>
          <div class="qty-controls">
            <button class="qty-btn" onclick="changeQuantity('${item.name}', -1)">-</button>
            <span class="item-qty">${item.quantity} Unit</span>
            <button class="qty-btn" onclick="changeQuantity('${item.name}', 1)">+</button>
          </div>
        </div>
        <button class="remove-item-btn" onclick="removeFromCart('${item.name}')">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
          </svg>
        </button>
      </div>
    `;
    
    waMessageText += `- *${item.name}* (Jumlah: ${item.quantity} unit)\n`;
  });

  waMessageText += "\nApakah unit di atas tersedia? Mohon informasinya, terima kasih.";
  if (checkoutBtn) {
    checkoutBtn.href = `https://api.whatsapp.com/send?phone=6281234567890&text=${encodeURIComponent(waMessageText)}`;
  }
}