const OWNER_WHATSAPP = "628563047962";
const API_URL = "https://fakestoreapi.com/products";

let products = [];
let cart = JSON.parse(localStorage.getItem('cart')) || [];
let favorites = JSON.parse(localStorage.getItem('favorites')) || [];
let currentDetail = null;

// ===== INISIALISASI =====
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

function initializeApp() {
    // Cek apakah kita di halaman utama atau about
    const isAboutPage = window.location.pathname.includes('about.html') || 
                        document.querySelector('.about-main') !== null;
    
    if (!isAboutPage) {
        fetchProducts();
        setupEventListeners();
    } else {
        setupAboutPage();
    }
    
    updateCart();
    updateFavorites();
}

function setupAboutPage() {
    console.log('About page loaded');
}

function setupEventListeners() {
    // Search functionality
    const searchInput = document.getElementById("searchInput");
    const searchBtn = document.getElementById("searchBtn");
    
    if (searchInput && searchBtn) {
        searchInput.addEventListener("input", e => {
            filterProducts(e.target.value);
        });
        
        searchBtn.addEventListener("click", () => {
            const keyword = searchInput.value;
            filterProducts(keyword);
        });
    }
    
    // Category filter
    const categoryFilter = document.getElementById("categoryFilter");
    if (categoryFilter) {
        categoryFilter.addEventListener("change", e => {
            filterProducts("", e.target.value);
        });
    }
    
    // Cart functionality
    const cartIcon = document.getElementById("cartIcon");
    const closeCart = document.getElementById("closeCart");
    
    if (cartIcon && closeCart) {
        cartIcon.addEventListener("click", () => {
            document.getElementById("cartPanel").classList.add("active");
        });
        
        closeCart.addEventListener("click", () => {
            document.getElementById("cartPanel").classList.remove("active");
        });
    }
    
    // Favorites functionality
    const favoritesIcon = document.getElementById("favoritesIcon");
    const closeFavorites = document.getElementById("closeFavorites");
    
    if (favoritesIcon && closeFavorites) {
        favoritesIcon.addEventListener("click", () => {
            document.getElementById("favoritesPanel").classList.add("active");
        });
        
        closeFavorites.addEventListener("click", () => {
            document.getElementById("favoritesPanel").classList.remove("active");
        });
    }
    
    // Mini detail popup
    const miniCloseBtn = document.getElementById("miniCloseBtn");
    const closeMiniDetail = document.getElementById("closeMiniDetail");
    const miniAddToCart = document.getElementById("miniAddToCart");
    const miniAddToFavorites = document.getElementById("miniAddToFavorites");
    
    if (miniCloseBtn) {
        miniCloseBtn.addEventListener("click", closeMiniDetailFunction);
    }
    
    if (closeMiniDetail) {
        closeMiniDetail.addEventListener("click", closeMiniDetailFunction);
    }
    
    if (miniAddToCart) {
        miniAddToCart.addEventListener("click", () => {
            if (currentDetail) {
                addToCart(currentDetail.id);
                closeMiniDetailFunction();
                showNotification(`${currentDetail.title} ditambahkan ke keranjang!`);
            }
        });
    }
    
    if (miniAddToFavorites) {
        miniAddToFavorites.addEventListener("click", () => {
            if (currentDetail) {
                toggleFavorite(currentDetail.id);
                updateMiniFavoriteButton(currentDetail.id);
            }
        });
    }
    
    // Checkout form
    const checkoutForm = document.getElementById("checkoutForm");
    if (checkoutForm) {
        checkoutForm.addEventListener("submit", handleCheckout);
    }
    
    // Close panels when clicking outside
    document.addEventListener('click', (e) => {
        const cartPanel = document.getElementById('cartPanel');
        const cartIcon = document.getElementById('cartIcon');
        const favoritesPanel = document.getElementById('favoritesPanel');
        const favoritesIcon = document.getElementById('favoritesIcon');
        
        if (cartPanel && cartPanel.classList.contains('active') && 
            !cartPanel.contains(e.target) && 
            cartIcon && !cartIcon.contains(e.target)) {
            cartPanel.classList.remove('active');
        }
        
        if (favoritesPanel && favoritesPanel.classList.contains('active') && 
            !favoritesPanel.contains(e.target) && 
            favoritesIcon && !favoritesIcon.contains(e.target)) {
            favoritesPanel.classList.remove('active');
        }
    });
    
    // Close mini detail with Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeMiniDetailFunction();
        }
    });
}

// ===== FUNGSI TUTUP MINI DETAIL =====
function closeMiniDetailFunction() {
    const miniDetail = document.getElementById("miniDetail");
    if (miniDetail) {
        miniDetail.classList.remove("active");
        document.body.style.overflow = 'auto';
        currentDetail = null;
    }
}

// ===== AMBIL PRODUK =====
async function fetchProducts() {
    try {
        showLoading();
        const res = await fetch(API_URL);
        products = await res.json();
        renderProducts(products);
        hideLoading();
    } catch (error) {
        console.error('Error fetching products:', error);
        showError('Gagal memuat produk. Silakan refresh halaman.');
    }
}

// ===== TAMPILKAN PRODUK =====
function renderProducts(list) {
    const container = document.getElementById("productsContainer");
    if (!container) return;
    
    if (!list || list.length === 0) {
        container.innerHTML = `
            <div class="no-products">
                <i class="fas fa-search" style="font-size: 3rem; margin-bottom: 1rem; opacity: 0.5;"></i>
                <h3>Produk tidak ditemukan</h3>
                <p>Coba kata kunci lain atau kategori berbeda</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = "";
    list.forEach((p) => {
        const isFavorited = favorites.some(fav => fav.id === p.id);
        const card = document.createElement("div");
        card.className = "product-card";
        card.innerHTML = `
            <button class="product-favorite ${isFavorited ? 'active' : ''}" onclick="toggleFavorite(${p.id})">
                <i class="${isFavorited ? 'fas' : 'far'} fa-heart"></i>
            </button>
            <div class="product-image-container">
                <img src="${p.image}" alt="${p.title}" onclick="showMiniDetail(${p.id})">
            </div>
            <div class="product-info" onclick="showMiniDetail(${p.id})">
                <h4>${truncateText(p.title, 50)}</h4>
                <strong>Rp ${(p.price * 16000).toLocaleString("id-ID")}</strong>
            </div>
            <div class="product-actions">
                <button class="btn-cart-small" onclick="addToCart(${p.id})">
                    <i class="fas fa-cart-plus"></i> Keranjang
                </button>
            </div>
        `;
        container.appendChild(card);
    });
}

function truncateText(text, maxLength) {
    return text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
}

// ===== MINI POPUP DETAIL =====
function showMiniDetail(id) {
    const product = products.find(p => p.id === id);
    if (!product) return;
    
    currentDetail = product;

    document.getElementById("miniImage").src = product.image;
    document.getElementById("miniImage").style.display = "block";
    document.getElementById("miniTitle").textContent = product.title;
    document.getElementById("miniDesc").innerHTML = `
        <p>${product.description}</p>
        <div class="product-stats">
            <span class="rating"><i class="fas fa-star"></i> ${product.rating?.rate || 'N/A'}</span>
            <span class="sold"><i class="fas fa-shopping-bag"></i> ${product.rating?.count || '0'} terjual</span>
        </div>
    `;
    document.getElementById("miniPrice").textContent = "Rp " + (product.price * 16000).toLocaleString("id-ID");
    
    updateMiniFavoriteButton(id);
    
    const miniDetail = document.getElementById("miniDetail");
    if (miniDetail) {
        miniDetail.classList.add("active");
        document.body.style.overflow = 'hidden';
    }
}

function updateMiniFavoriteButton(productId) {
    const miniAddToFavorites = document.getElementById("miniAddToFavorites");
    const isFavorited = favorites.some(fav => fav.id === productId);
    
    if (miniAddToFavorites) {
        miniAddToFavorites.innerHTML = `<i class="${isFavorited ? 'fas' : 'far'} fa-heart"></i> ${isFavorited ? 'Favorited' : 'Favorit'}`;
        miniAddToFavorites.classList.toggle('active', isFavorited);
    }
}

// ===== FAVORITES FUNGSI =====
function toggleFavorite(id) {
    const product = products.find(p => p.id === id);
    if (!product) return;
    
    const existingIndex = favorites.findIndex(fav => fav.id === id);
    
    if (existingIndex > -1) {
        // Remove from favorites
        favorites.splice(existingIndex, 1);
        showNotification(`${product.title} dihapus dari favorit`);
    } else {
        // Add to favorites
        favorites.push(product);
        showNotification(`${product.title} ditambahkan ke favorit`);
    }
    
    updateFavorites();
    saveFavoritesToLocalStorage();
    
    // Update favorite buttons in product cards
    const favoriteButtons = document.querySelectorAll(`.product-favorite[onclick="toggleFavorite(${id})"]`);
    favoriteButtons.forEach(btn => {
        const isFavorited = favorites.some(fav => fav.id === id);
        btn.classList.toggle('active', isFavorited);
        btn.innerHTML = `<i class="${isFavorited ? 'fas' : 'far'} fa-heart"></i>`;
    });
}

function updateFavorites() {
    const favoritesItems = document.getElementById("favoritesItems");
    const favoritesCount = document.getElementById("favoritesCount");
    const favoritesEmpty = document.getElementById("favoritesEmpty");

    if (!favoritesItems || !favoritesCount || !favoritesEmpty) return;

    favoritesItems.innerHTML = "";
    favoritesCount.textContent = favorites.length;

    if (favorites.length === 0) {
        favoritesEmpty.style.display = 'block';
        favoritesItems.style.display = 'none';
    } else {
        favoritesEmpty.style.display = 'none';
        favoritesItems.style.display = 'block';
        
        favorites.forEach(item => {
            const div = document.createElement("div");
            div.className = "favorite-item";
            div.innerHTML = `
                <img src="${item.image}" alt="${item.title}">
                <div class="favorite-item-info">
                    <p class="favorite-item-title">${truncateText(item.title, 40)}</p>
                    <p class="favorite-item-price">Rp ${(item.price * 16000).toLocaleString("id-ID")}</p>
                    <div class="favorite-item-actions">
                        <button class="btn-cart-small" onclick="addToCart(${item.id})">
                            <i class="fas fa-cart-plus"></i> Keranjang
                        </button>
                        <button class="remove-btn" onclick="toggleFavorite(${item.id})">
                            Hapus
                        </button>
                    </div>
                </div>
            `;
            favoritesItems.appendChild(div);
        });
    }
}

function saveFavoritesToLocalStorage() {
    localStorage.setItem('favorites', JSON.stringify(favorites));
}

// ===== KERANJANG FUNGSI =====
function addToCart(id) {
    const p = products.find(pr => pr.id === id);
    const exist = cart.find(c => c.id === id);
    
    if (exist) {
        exist.qty++;
    } else {
        cart.push({ ...p, qty: 1 });
    }
    
    updateCart();
    saveCartToLocalStorage();
    showNotification(`${p.title} ditambahkan ke keranjang!`);
}

function updateCart() {
    const cartItems = document.getElementById("cartItems");
    const cartCount = document.getElementById("cartCount");
    const cartTotal = document.getElementById("cartTotal");

    if (!cartItems || !cartCount || !cartTotal) return;

    cartItems.innerHTML = "";
    let total = 0, count = 0;

    if (cart.length === 0) {
        cartItems.innerHTML = `
            <div class="empty-cart">
                <i class="fas fa-shopping-cart" style="font-size: 2rem; margin-bottom: 1rem; opacity: 0.5;"></i>
                <p>Keranjang belanja kosong</p>
            </div>
        `;
    } else {
        cart.forEach(item => {
            const subtotal = item.qty * item.price * 16000;
            total += subtotal;
            count += item.qty;

            const div = document.createElement("div");
            div.className = "cart-item";
            div.innerHTML = `
                <img src="${item.image}" alt="${item.title}">
                <div class="item-info">
                    <p class="item-title">${truncateText(item.title, 40)}</p>
                    <p class="item-price">Rp ${(item.price * 16000).toLocaleString("id-ID")}</p>
                    <div class="qty-control">
                        <button class="qty-btn" onclick="changeQty(${item.id}, -1)">−</button>
                        <span>${item.qty}</span>
                        <button class="qty-btn" onclick="changeQty(${item.id}, 1)">+</button>
                        <button class="remove-btn" onclick="removeItem(${item.id})">Hapus</button>
                    </div>
                </div>
            `;
            cartItems.appendChild(div);
        });
    }

    cartCount.textContent = count;
    cartTotal.textContent = "Rp " + total.toLocaleString("id-ID");
}

function changeQty(id, delta) {
    const item = cart.find(i => i.id === id);
    if (!item) return;
    
    item.qty += delta;
    
    if (item.qty <= 0) {
        cart = cart.filter(i => i.id !== id);
        showNotification('Produk dihapus dari keranjang');
    }
    
    updateCart();
    saveCartToLocalStorage();
}

function removeItem(id) {
    const item = cart.find(i => i.id === id);
    cart = cart.filter(i => i.id !== id);
    updateCart();
    saveCartToLocalStorage();
    
    if (item) {
        showNotification(`${item.title} dihapus dari keranjang`);
    }
}

function saveCartToLocalStorage() {
    localStorage.setItem('cart', JSON.stringify(cart));
}

// ===== FILTER PRODUK =====
function filterProducts(keyword = "", category = "") {
    let filtered = products;
    
    if (keyword) {
        filtered = filtered.filter(p => 
            p.title.toLowerCase().includes(keyword.toLowerCase()) ||
            p.description.toLowerCase().includes(keyword.toLowerCase())
        );
    }
    
    if (category) {
        filtered = filtered.filter(p => p.category === category);
    }
    
    renderProducts(filtered);
}

// ===== CHECKOUT FUNGSI =====
function handleCheckout(e) {
    e.preventDefault();
    
    if (!cart.length) {
        showNotification("Keranjang masih kosong!", 'error');
        return;
    }

    const name = document.getElementById("buyerName").value.trim();
    const address = document.getElementById("buyerAddress").value.trim();
    const city = document.getElementById("buyerCity").value.trim();
    const note = document.getElementById("buyerNote").value.trim();

    if (!name || !address || !city) {
        showNotification("Lengkapi semua data yang diperlukan!", 'error');
        return;
    }

    // Format pesan WhatsApp
    let msg = `*🛍️ PESANAN BARU - BAKULAN MARKETPLACE*%0A%0A`;
    msg += `*📋 DATA PEMBELI:*%0A`;
    msg += `👤 Nama: ${name}%0A`;
    msg += `🏠 Alamat: ${address}%0A`;
    msg += `🏙️ Kota: ${city}%0A`;
    
    if (note) {
        msg += `📝 Catatan: ${note}%0A`;
    }
    
    msg += `%0A*🛒 DETAIL PESANAN:*%0A`;
    
    let total = 0;
    cart.forEach((item, index) => {
        const sub = item.qty * item.price * 16000;
        total += sub;
        msg += `${index + 1}. ${item.title}%0A`;
        msg += `   └ ${item.qty} x Rp ${(item.price * 16000).toLocaleString("id-ID")} = Rp ${sub.toLocaleString("id-ID")}%0A`;
    });
    
    msg += `%0A*💰 TOTAL: Rp ${total.toLocaleString("id-ID")}*%0A%0A`;
    msg += `_Pesanan ini dikirim melalui website BAKULAN Marketplace_%0A`;
    msg += `Terima kasih 🙏`;

    const waUrl = `https://wa.me/${OWNER_WHATSAPP}?text=${msg}`;
    window.open(waUrl, "_blank");
    
    // Reset form dan keranjang setelah checkout
    document.getElementById("checkoutForm").reset();
    cart = [];
    updateCart();
    saveCartToLocalStorage();
    document.getElementById("cartPanel").classList.remove("active");
    
    showNotification('Pesanan berhasil dikirim! Silakan lanjutkan di WhatsApp.');
}

// ===== UTILITY FUNCTIONS =====
function showNotification(message, type = 'success') {
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
        existingNotification.remove();
    }
    
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check' : 'exclamation'}"></i>
        <span>${message}</span>
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.classList.add('show');
    }, 100);
    
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => {
            if (notification.parentNode) {
                notification.remove();
            }
        }, 300);
    }, 3000);
}

function showLoading() {
    const container = document.getElementById("productsContainer");
    if (!container) return;
    
    container.innerHTML = `
        <div class="loading">
            <i class="fas fa-spinner fa-spin" style="font-size: 2rem;"></i>
            <p>Memuat produk...</p>
        </div>
    `;
}

function hideLoading() {
    // Loading will be replaced when products are rendered
}

function showError(message) {
    const container = document.getElementById("productsContainer");
    if (!container) return;
    
    container.innerHTML = `
        <div class="error-message">
            <i class="fas fa-exclamation-triangle" style="font-size: 2rem; color: #b71c1c;"></i>
            <h3>Terjadi Kesalahan</h3>
            <p>${message}</p>
            <button onclick="fetchProducts()" class="btn-primary">
                <i class="fas fa-redo"></i> Coba Lagi
            </button>
        </div>
    `;
}

// ===== STYLE UNTUK NOTIFICATION =====
const style = document.createElement('style');
style.textContent = `
    .notification {
        position: fixed;
        top: 20px;
        right: 20px;
        background: #4caf50;
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 8px;
        box-shadow: 0 4px 10px rgba(0, 0, 0, 0.3);
        z-index: 3000;
        transform: translateX(400px);
        transition: transform 0.3s ease;
        display: flex;
        align-items: center;
        gap: 0.5rem;
        max-width: 300px;
    }
    
    .notification.show {
        transform: translateX(0);
    }
    
    .notification.error {
        background: #f44336;
    }
    
    .loading, .error-message, .no-products, .empty-cart {
        text-align: center;
        padding: 3rem 1rem;
        grid-column: 1 / -1;
    }
`;
document.head.appendChild(style);