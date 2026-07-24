/**
 * linaPoshWear - Storefront Main JavaScript
 * Handles all frontend interactions
 */

document.addEventListener('DOMContentLoaded', () => {
  initAnnouncementBar();
  initHeaderScroll();
  initMobileMenu();
  initSearch();
  initHeroSlider();
  initProductGrid();
  initCategoryGrid();
  initCart();
  initNewsletterForm();
  initBackToTop();
  initOfferPopup();
  initCountdownTimer();
  initSmoothScroll();
  updateCartBadge();
});

// ===== ANNOUNCEMENT BAR =====
function initAnnouncementBar() {
  const closeBtn = document.querySelector('.announcement-close');
  if (!closeBtn) return;
  
  closeBtn.addEventListener('click', () => {
    const bar = closeBtn.parentElement;
    bar.style.maxHeight = bar.offsetHeight + 'px';
    bar.style.overflow = 'hidden';
    requestAnimationFrame(() => {
      bar.style.maxHeight = '0';
      bar.style.padding = '0';
      bar.style.opacity = '0';
      setTimeout(() => bar.remove(), 300);
    });
  });
}

// ===== HEADER SCROLL =====
function initHeaderScroll() {
  const header = document.querySelector('.header');
  if (!header) return;

  let lastScroll = 0;
  
  window.addEventListener('scroll', () => {
    const currentScroll = window.pageYOffset;
    
    if (currentScroll > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
    
    lastScroll = currentScroll;
  });
}

// ===== MOBILE MENU =====
function initMobileMenu() {
  const menuBtn = document.querySelector('.mobile-menu-btn');
  const mobileNav = document.querySelector('.mobile-nav');
  const mobileOverlay = document.querySelector('.mobile-nav-overlay');
  const closeBtn = document.querySelector('.mobile-nav-close');
  
  if (!menuBtn || !mobileNav) return;

  function openMenu() {
    menuBtn.classList.add('active');
    mobileNav.classList.add('active');
    if (mobileOverlay) mobileOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function closeMenu() {
    menuBtn.classList.remove('active');
    mobileNav.classList.remove('active');
    if (mobileOverlay) mobileOverlay.classList.remove('active');
    document.body.style.overflow = '';
  }

  menuBtn.addEventListener('click', openMenu);
  if (closeBtn) closeBtn.addEventListener('click', closeMenu);
  if (mobileOverlay) mobileOverlay.addEventListener('click', closeMenu);

  // Close menu on link click
  mobileNav.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', closeMenu);
  });
}

// ===== SEARCH =====
function initSearch() {
  const searchBtns = document.querySelectorAll('.search-btn');
  const searchOverlay = document.querySelector('.search-overlay');
  const searchClose = document.querySelector('.search-close');
  const searchInput = document.querySelector('.search-overlay input');
  const searchResults = document.querySelector('.search-results');
  
  if (!searchOverlay) return;

  function openSearch() {
    searchOverlay.classList.add('active');
    setTimeout(() => {
      if (searchInput) searchInput.focus();
    }, 100);
    document.body.style.overflow = 'hidden';
  }

  function closeSearch() {
    searchOverlay.classList.remove('active');
    document.body.style.overflow = '';
    if (searchResults) searchResults.innerHTML = '';
    if (searchInput) searchInput.value = '';
  }

  searchBtns.forEach(btn => btn.addEventListener('click', openSearch));
  if (searchClose) searchClose.addEventListener('click', closeSearch);
  
  searchOverlay.addEventListener('click', (e) => {
    if (e.target === searchOverlay) closeSearch();
  });

  // Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (searchOverlay.classList.contains('active')) closeSearch();
    }
  });

  // Live search
  if (searchInput && searchResults) {
    let debounceTimer;
    searchInput.addEventListener('input', () => {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        const query = searchInput.value.trim();
        if (query.length < 2) {
          searchResults.innerHTML = '';
          return;
        }
        const results = searchProducts(query);
        renderSearchResults(results);
      }, 300);
    });
  }
}

function renderSearchResults(results) {
  const container = document.querySelector('.search-results');
  if (!container) return;

  if (results.length === 0) {
    container.innerHTML = '<div class="search-result-item" style="justify-content:center;padding:30px;color:rgba(255,255,255,0.5)">No products found</div>';
    return;
  }

  container.innerHTML = results.slice(0, 8).map(product => `
    <div class="search-result-item" onclick="openProductDetail('${product.id}')">
      <img src="${product.images[0]}" alt="${product.name}" loading="lazy">
      <div class="info">
        <h4>${product.name}</h4>
        <div class="price">₵${product.price.toFixed(2)}</div>
      </div>
    </div>
  `).join('');
}

// ===== HERO SLIDER =====
function initHeroSlider() {
  const slides = document.querySelectorAll('.hero-slide');
  const indicators = document.querySelectorAll('.hero-indicators span');
  if (!slides.length) return;

  let currentSlide = 0;
  let slideInterval;

  function goToSlide(index) {
    slides.forEach(s => s.classList.remove('active'));
    indicators.forEach(i => i.classList.remove('active'));
    slides[index].classList.add('active');
    indicators[index].classList.add('active');
    currentSlide = index;
  }

  function nextSlide() {
    goToSlide((currentSlide + 1) % slides.length);
  }

  function startSlider() {
    slideInterval = setInterval(nextSlide, 5000);
  }

  function stopSlider() {
    clearInterval(slideInterval);
  }

  indicators.forEach((indicator, index) => {
    indicator.addEventListener('click', () => {
      stopSlider();
      goToSlide(index);
      startSlider();
    });
  });

  // Touch support
  let touchStartX = 0;
  const hero = document.querySelector('.hero');
  
  hero.addEventListener('touchstart', (e) => {
    touchStartX = e.touches[0].clientX;
    stopSlider();
  });

  hero.addEventListener('touchend', (e) => {
    const touchEndX = e.changedTouches[0].clientX;
    const diff = touchStartX - touchEndX;
    
    if (Math.abs(diff) > 50) {
      if (diff > 0) {
        goToSlide((currentSlide + 1) % slides.length);
      } else {
        goToSlide((currentSlide - 1 + slides.length) % slides.length);
      }
    }
    startSlider();
  });

  // Pause on hover
  hero.addEventListener('mouseenter', stopSlider);
  hero.addEventListener('mouseleave', startSlider);

  startSlider();
}

// ===== PRODUCT GRID =====
function initProductGrid(filter = 'all', sort = 'featured') {
  const grid = document.querySelector('.product-grid');
  const sectionHeader = document.querySelector('.section-header .section-title');
  const productCount = document.querySelector('.product-count');
  if (!grid) return;

  let products = filter === 'all' ? getProducts() : getProductsByCategory(filter);

  // Sorting
  switch (sort) {
    case 'price-low':
      products.sort((a, b) => a.price - b.price);
      break;
    case 'price-high':
      products.sort((a, b) => b.price - a.price);
      break;
    case 'name':
      products.sort((a, b) => a.name.localeCompare(b.name));
      break;
    case 'newest':
      products.sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0));
      break;
    case 'rating':
      products.sort((a, b) => b.rating - a.rating);
      break;
    default: // featured
      products.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
  }

  if (productCount) {
    productCount.textContent = `${products.length} product${products.length !== 1 ? 's' : ''}`;
  }

  grid.innerHTML = products.map(product => `
    <div class="product-card" data-id="${product.id}" onclick="openProductDetail('${product.id}')">
      <div class="card-image">
        <img src="${product.images[0]}" alt="${product.name}" loading="lazy">
        ${product.images[1] ? `<img src="${product.images[1]}" alt="${product.name}" class="hover-image" loading="lazy">` : ''}
        <div class="card-badges">
          ${product.isNew ? '<span class="badge badge-new">New</span>' : ''}
          ${product.isSale ? `<span class="badge badge-sale">Sale</span>` : ''}
          ${!product.inStock ? '<span class="badge badge-soldout">Sold Out</span>' : ''}
        </div>
        <div class="card-actions">
          <button class="card-action-btn" onclick="event.stopPropagation(); addToCartQuick('${product.id}')" title="Quick Add">
            <i class="fas fa-shopping-bag"></i>
          </button>
          <button class="card-action-btn" onclick="event.stopPropagation(); openProductDetail('${product.id}')" title="Quick View">
            <i class="fas fa-eye"></i>
          </button>
        </div>
      </div>
      <div class="card-info">
        <div class="product-category">${product.category}</div>
        <h3>${product.name}</h3>
        <div class="price-row">
          <span class="price">₵${product.price.toFixed(2)}</span>
          ${product.originalPrice ? `<span class="original-price">₵${product.originalPrice.toFixed(2)}</span>` : ''}
        </div>
        <div class="rating">
          ${renderStars(product.rating)}
          <span>(${product.reviews})</span>
        </div>
      </div>
      ${product.inStock ? `<button class="quick-add-btn" onclick="event.stopPropagation(); addToCartQuick('${product.id}')">Quick Add</button>` : ''}
    </div>
  `).join('');
}

function renderStars(rating) {
  const full = Math.floor(rating);
  const half = rating % 1 >= 0.5 ? 1 : 0;
  const empty = 5 - full - half;
  return '★'.repeat(full) + (half ? '½' : '') + '☆'.repeat(empty);
}

// ===== CATEGORY GRID =====
function initCategoryGrid() {
  const grid = document.querySelector('.category-grid');
  if (!grid) return;

  const categoryData = {
    dresses: { name: 'Dresses', image: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=600', count: 2 },
    tops: { name: 'Tops & Blouses', image: 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=600', count: 2 },
    outerwear: { name: 'Outerwear', image: 'https://images.unsplash.com/photo-1539533113208-f6df8cc8b543?w=600', count: 3 },
    bottoms: { name: 'Bottoms', image: 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=600', count: 3 },
    blazers: { name: 'Blazers', image: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=600', count: 1 },
    lingerie: { name: 'Lingerie', image: 'https://images.unsplash.com/photo-1562654501-a0ccc0f3d0e5?w=600', count: 1 }
  };

  grid.innerHTML = Object.entries(categoryData).map(([key, cat]) => `
    <div class="category-card" onclick="scrollToProducts('${key}')">
      <img src="${cat.image}" alt="${cat.name}" loading="lazy">
      <div class="category-overlay"></div>
      <div class="category-info">
        <h3>${cat.name}</h3>
        <span>${cat.count} Products</span>
      </div>
    </div>
  `).join('');
}

function scrollToProducts(category) {
  const featuredSection = document.querySelector('.featured-section');
  if (featuredSection) {
    // Switch to showing that category
    const categoryLinks = document.querySelectorAll('.nav-list a[data-category]');
    categoryLinks.forEach(link => {
      if (link.dataset.category === category) {
        link.click();
      }
    });
    featuredSection.scrollIntoView({ behavior: 'smooth' });
  }
}

// ===== PRODUCT DETAIL MODAL =====
function openProductDetail(productId) {
  const product = getProduct(productId);
  if (!product) return;

  const overlay = document.getElementById('productModal');
  if (!overlay) return;

  const container = overlay.querySelector('.product-detail');
  if (!container) return;

  container.innerHTML = `
    <div class="product-detail-images">
      <div class="main-image">
        <img src="${product.images[0]}" alt="${product.name}" id="detailMainImage">
      </div>
      <div class="thumbnails">
        ${product.images.map((img, i) => `
          <img src="${img}" alt="${product.name}" class="${i === 0 ? 'active' : ''}" 
               onclick="document.getElementById('detailMainImage').src='${img}'; this.parentElement.querySelectorAll('img').forEach(t => t.classList.remove('active')); this.classList.add('active');">
        `).join('')}
      </div>
    </div>
    <div class="product-detail-info">
      <div class="product-category">${product.category}</div>
      <h2>${product.name}</h2>
      <div class="price-row">
        <span class="price">₵${product.price.toFixed(2)}</span>
        ${product.originalPrice ? `<span class="original-price">₵${product.originalPrice.toFixed(2)}</span>` : ''}
      </div>
      <div class="rating-row">
        <span class="stars">${renderStars(product.rating)}</span>
        <span>${product.rating} (${product.reviews} reviews)</span>
      </div>
      <p class="description">${product.description}</p>
      
      <div style="margin-bottom:15px">
        <div class="option-label">Size <span id="selectedSize">-</span></div>
        <div class="size-options" id="sizeOptions">
          ${product.sizes.map(size => `
            <button class="size-option" onclick="selectSize(this, '${size}')">${size}</button>
          `).join('')}
        </div>
      </div>
      
      <div style="margin-bottom:15px">
        <div class="option-label">Color <span id="selectedColor">-</span></div>
        <div class="color-options" id="colorOptions">
          ${product.colors.map(color => `
            <button class="color-option" style="background:${getColorHex(color)}" 
                    onclick="selectColor(this, '${color}')" title="${color}"></button>
          `).join('')}
        </div>
      </div>
      
      ${product.inStock 
        ? `<button class="add-to-cart-btn" onclick="addFromDetail('${product.id}')">
            <i class="fas fa-shopping-bag"></i> Add to Bag - ₵${product.price.toFixed(2)}
          </button>`
        : `<button class="add-to-cart-btn" style="background:var(--medium-grey);cursor:not-allowed" disabled>
            Sold Out
          </button>`
      }
    </div>
  `;

  overlay.classList.add('active');
  document.body.style.overflow = 'hidden';

  // Store product ID for the add function
  overlay.dataset.productId = productId;
}

function selectSize(el, size) {
  document.querySelectorAll('.size-option').forEach(s => s.classList.remove('active'));
  el.classList.add('active');
  document.getElementById('selectedSize').textContent = size;
}

function selectColor(el, color) {
  document.querySelectorAll('.color-option').forEach(c => c.classList.remove('active'));
  el.classList.add('active');
  document.getElementById('selectedColor').textContent = color;
}

function getColorHex(color) {
  const map = {
    'Black': '#1a1a1a',
    'White': '#ffffff',
    'Navy': '#1B2A4A',
    'Taupe': '#8B7D72',
    'Deep Burgundy': '#7B2D3E',
    'Midnight Navy': '#1B1B4B',
    'Forest Green': '#1B4B3A',
    'Champagne': '#E8D5B7',
    'Rose Gold': '#B76E79',
    'Camel': '#C19A6B',
    'Charcoal': '#36454F',
    'Ivory': '#FFFFF0',
    'Blush Pink': '#D4A5A5',
    'Sky Blue': '#87CEEB',
    'Brown': '#6B4226',
    'Burgundy': '#800020',
    'Gold': '#D4AF37',
    'Silver': '#C0C0C0',
    'Cream': '#FFFDD0',
    'Heather Grey': '#B0B0B0',
    'Forest': '#228B22',
    'Blush': '#DEA5A4',
    'Mint': '#98FF98',
    'Lavender': '#E6E6FA',
    'Light Wash': '#A8C8E8',
    'Medium Wash': '#6A8DB8',
    'Ruby Red': '#9B111E',
    'Khaki': '#C3B091'
  };
  return map[color] || '#D4A0A0';
}

function addFromDetail(productId) {
  const size = document.getElementById('selectedSize').textContent;
  const color = document.getElementById('selectedColor').textContent;
  
  if (size === '-') {
    showToast('Please select a size', 'error');
    return;
  }
  if (color === '-') {
    showToast('Please select a color', 'error');
    return;
  }

  addToCart(productId, size, color);
  showToast('Added to bag!', 'success');
  
  // Close modal - but keep commenting in to keep it open so they can see
  // Actually, let's close it
  document.getElementById('productModal').classList.remove('active');
  document.body.style.overflow = '';
}

function addToCartQuick(productId) {
  const product = getProduct(productId);
  if (!product) return;
  
  // Use the first size and color
  const size = product.sizes[0];
  const color = product.colors[0];
  
  addToCart(productId, size, color);
  showToast(`${product.name} added to bag!`, 'success');
}

// Close modal
document.addEventListener('DOMContentLoaded', () => {
  const modalOverlay = document.getElementById('productModal');
  if (!modalOverlay) return;

  modalOverlay.addEventListener('click', (e) => {
    if (e.target === modalOverlay) {
      modalOverlay.classList.remove('active');
      document.body.style.overflow = '';
    }
  });

  const closeBtn = modalOverlay.querySelector('.modal-close');
  if (closeBtn) {
    closeBtn.addEventListener('click', () => {
      modalOverlay.classList.remove('active');
      document.body.style.overflow = '';
    });
  }

  // Escape key for modal
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modalOverlay.classList.contains('active')) {
      modalOverlay.classList.remove('active');
      document.body.style.overflow = '';
    }
  });
});

// ===== CART =====
function initCart() {
  const cartBtns = document.querySelectorAll('.cart-btn');
  const cartSidebar = document.querySelector('.cart-sidebar');
  const cartClose = document.querySelector('.cart-close');
  const cartOverlay = document.querySelector('.cart-overlay');
  
  if (!cartSidebar) return;

  function openCart() {
    cartSidebar.classList.add('active');
    if (cartOverlay) cartOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';
    renderCart();
  }

  function closeCart() {
    cartSidebar.classList.remove('active');
    if (cartOverlay) cartOverlay.classList.remove('active');
    document.body.style.overflow = '';
  }

  cartBtns.forEach(btn => btn.addEventListener('click', openCart));
  if (cartClose) cartClose.addEventListener('click', closeCart);
  if (cartOverlay) cartOverlay.addEventListener('click', closeCart);

  // Expose functions globally
  window.openCart = openCart;
  window.closeCart = closeCart;
}

function renderCart() {
  const cartItems = document.querySelector('.cart-items-list');
  const cartTotalEl = document.querySelector('.total-price');
  const cartFooter = document.querySelector('.cart-sidebar-footer');
  if (!cartItems) return;

  const cart = getCart();
  const products = getProducts();

  if (cart.length === 0) {
    cartItems.innerHTML = `
      <div class="cart-empty">
        <i class="fas fa-shopping-bag"></i>
        <h4>Your bag is empty</h4>
        <p>Discover the latest styles and add your favorites!</p>
        <button class="btn btn-primary btn-sm" onclick="closeCart()">Continue Shopping</button>
      </div>
    `;
    if (cartFooter) cartFooter.style.display = 'none';
    return;
  }

  if (cartFooter) cartFooter.style.display = 'block';

  cartItems.innerHTML = cart.map((item, index) => {
    const product = products.find(p => p.id === item.productId);
    if (!product) return '';
    const itemTotal = product.price * item.quantity;

    return `
      <div class="cart-item">
        <img src="${product.images[0]}" alt="${product.name}">
        <div class="cart-item-info">
          <h4>${product.name}</h4>
          <div class="item-options">Size: ${item.size} | Color: ${item.color}</div>
          <div class="item-price">₵${itemTotal.toFixed(2)}</div>
        </div>
        <div class="cart-item-actions">
          <div class="qty-control">
            <button onclick="decreaseCartQty(${index})">−</button>
            <span>${item.quantity}</span>
            <button onclick="increaseCartQty(${index})">+</button>
          </div>
          <button class="remove-btn" onclick="removeCartItem(${index})">Remove</button>
        </div>
      </div>
    `;
  }).join('');

  const total = getCartTotal();
  if (cartTotalEl) cartTotalEl.textContent = `$${total.toFixed(2)}`;
}

function increaseCartQty(index) {
  const cart = getCart();
  cart[index].quantity += 1;
  saveCart(cart);
  renderCart();
  updateCartBadge();
}

function decreaseCartQty(index) {
  const cart = getCart();
  if (cart[index].quantity <= 1) {
    removeCartItem(index);
    return;
  }
  cart[index].quantity -= 1;
  saveCart(cart);
  renderCart();
  updateCartBadge();
}

function removeCartItem(index) {
  removeFromCart(index);
  renderCart();
  updateCartBadge();
  showToast('Item removed from bag', 'error');
}

// ===== NEWSLETTER =====
function initNewsletterForm() {
  const form = document.querySelector('.newsletter-form');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const input = form.querySelector('input');
    if (input && input.value.trim()) {
      showToast('Welcome! Check your email for a special offer.', 'success');
      input.value = '';
    }
  });
}

// ===== BACK TO TOP =====
function initBackToTop() {
  const btn = document.querySelector('.back-to-top');
  if (!btn) return;

  window.addEventListener('scroll', () => {
    if (window.pageYOffset > 500) {
      btn.classList.add('visible');
    } else {
      btn.classList.remove('visible');
    }
  });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

// ===== OFFER POPUP =====
function initOfferPopup() {
  const popup = document.querySelector('.offer-popup');
  const closeBtn = document.querySelector('.offer-popup .offer-close');
  if (!popup) return;

  // Show popup after 5 seconds
  setTimeout(() => {
    if (!localStorage.getItem('linaPoshWear_offerShown')) {
      popup.classList.add('show');
      localStorage.setItem('linaPoshWear_offerShown', 'true');
    }
  }, 5000);

  if (closeBtn) {
    closeBtn.addEventListener('click', () => {
      popup.classList.remove('show');
    });
  }
}

// ===== COUNTDOWN TIMER =====
function initCountdownTimer() {
  const countdownEl = document.querySelector('.countdown-section');
  if (!countdownEl) return;

  // Set countdown to 3 days from now
  const endDate = new Date();
  endDate.setDate(endDate.getDate() + 3);
  endDate.setHours(23, 59, 59, 0);

  function updateCountdown() {
    const now = new Date();
    const diff = endDate - now;

    if (diff <= 0) {
      document.querySelectorAll('.countdown-number').forEach(el => el.textContent = '00');
      return;
    }

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);

    document.getElementById('countdownDays').textContent = String(days).padStart(2, '0');
    document.getElementById('countdownHours').textContent = String(hours).padStart(2, '0');
    document.getElementById('countdownMinutes').textContent = String(minutes).padStart(2, '0');
    document.getElementById('countdownSeconds').textContent = String(seconds).padStart(2, '0');
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);
}

// ===== SMOOTH SCROLL =====
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (targetId === '#') return;
      const target = document.querySelector(targetId);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });
}

// ===== TOAST NOTIFICATIONS =====
function showToast(message, type = 'success') {
  const container = document.querySelector('.toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast ${type === 'error' ? 'error' : 'success'}`;
  toast.innerHTML = `
    <i class="fas ${type === 'error' ? 'fa-exclamation-circle' : 'fa-check-circle'}"></i>
    <span>${message}</span>
  `;

  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(40px)';
    toast.style.transition = 'all 0.3s ease';
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

// Expose functions globally for inline onclick handlers
window.openProductDetail = openProductDetail;
window.addToCartQuick = addToCartQuick;
window.addFromDetail = addFromDetail;
window.selectSize = selectSize;
window.selectColor = selectColor;
window.renderCart = renderCart;
window.increaseCartQty = increaseCartQty;
window.decreaseCartQty = decreaseCartQty;
window.removeCartItem = removeCartItem;
window.scrollToProducts = scrollToProducts;
window.closeCart = () => {
  document.querySelector('.cart-sidebar')?.classList.remove('active');
  document.querySelector('.cart-overlay')?.classList.remove('active');
  document.body.style.overflow = '';
};
window.showToast = showToast;
