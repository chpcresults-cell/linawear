/**
 * linaPoshWear - Admin Panel JavaScript
 * Handles all admin CRUD operations and dashboard
 */

const ADMIN_CREDENTIALS = {
  username: 'admin',
  password: 'lina123'
};

document.addEventListener('DOMContentLoaded', () => {
  const isLoggedIn = !!localStorage.getItem('linaPoshWear_admin');
  const loginPage = document.getElementById('loginPage');
  const adminLayout = document.getElementById('adminLayout');

  if (isLoggedIn) {
    // Show admin, hide login
    if (loginPage) loginPage.style.display = 'none';
    if (adminLayout) adminLayout.style.display = 'flex';
    initAdminDashboard();
  } else {
    // Show login, hide admin
    if (loginPage) loginPage.style.display = 'flex';
    if (adminLayout) adminLayout.style.display = 'none';
  }

  // Login form
  const loginForm = document.getElementById('adminLoginForm');
  if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      handleLogin();
    });
  }
});

function handleLogin() {
  const username = document.getElementById('loginUsername').value.trim();
  const password = document.getElementById('loginPassword').value.trim();
  const errorEl = document.getElementById('loginError');

  if (username === ADMIN_CREDENTIALS.username && password === ADMIN_CREDENTIALS.password) {
    localStorage.setItem('linaPoshWear_admin', 'true');
    window.location.href = 'admin.html?panel=dashboard';
  } else {
    errorEl.textContent = 'Invalid username or password. Try admin / lina123';
    errorEl.classList.add('show');
  }
}

function logout() {
  localStorage.removeItem('linaPoshWear_admin');
  window.location.href = 'admin.html';
}

// ===== DASHBOARD =====
function initAdminDashboard() {
  initNavigation();
  initProductTable();
  initStats();
  initAddProductForm();
  initEditProductForm();    initAddProductFormModal();

  // Load initial panel from URL
  const params = new URLSearchParams(window.location.search);
  const panel = params.get('panel') || 'dashboard';
  navigateTo(panel);
}

function initNavigation() {
  const navItems = document.querySelectorAll('.admin-sidebar .nav-item');
  navItems.forEach(item => {
    item.addEventListener('click', () => {
      const panel = item.dataset.panel;
      navigateTo(panel);
    });
  });

  // Mobile sidebar toggle
  const overlay = document.querySelector('.mobile-menu-overlay');
  if (overlay) {
    overlay.addEventListener('click', () => {
      document.querySelector('.admin-sidebar')?.classList.remove('active');
      overlay.classList.remove('active');
    });
  }
}

function navigateTo(panel) {
  // Update URL
  const url = new URL(window.location);
  url.searchParams.set('panel', panel);
  window.history.pushState({}, '', url);

  // Update nav active state
  document.querySelectorAll('.admin-sidebar .nav-item').forEach(item => {
    item.classList.toggle('active', item.dataset.panel === panel);
  });

  // Show/hide panels
  document.querySelectorAll('.admin-panel').forEach(p => p.style.display = 'none');
  const target = document.getElementById(`panel-${panel}`);
  if (target) {
    target.style.display = 'block';
  }

  // Close mobile sidebar
  if (window.innerWidth <= 768) {
    document.querySelector('.admin-sidebar')?.classList.remove('active');
    document.querySelector('.mobile-menu-overlay')?.classList.remove('active');
  }

  // Initialize specific panel content
  if (panel === 'products') {
    initProductTable();
  } else if (panel === 'dashboard') {
    initStats();
  }
}

function initStats() {
  const products = getProducts();
  const totalRevenue = products.reduce((sum, p) => sum + p.price * p.reviews, 0);
  const inStock = products.filter(p => p.inStock).length;
  const saleItems = products.filter(p => p.isSale).length;

  document.getElementById('statTotalProducts').textContent = products.length;
  document.getElementById('statInStock').textContent = inStock;
  document.getElementById('statOnSale').textContent = saleItems;
  document.getElementById('statTotalRevenue').textContent = `₵${totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
}

// ===== PRODUCT TABLE =====
function initProductTable() {
  const tbody = document.querySelector('#productsTable tbody');
  if (!tbody) return;

  const products = getProducts();

  tbody.innerHTML = products.map(product => `
    <tr>
      <td><img class="product-thumb" src="${product.images[0]}" alt="${product.name}" loading="lazy"></td>
      <td class="product-name-cell">${product.name}</td>
      <td>${product.category.charAt(0).toUpperCase() + product.category.slice(1)}</td>
      <td class="price-cell">₵${product.price.toFixed(2)}</td>
      <td>
        <span class="status-badge ${product.inStock ? 'in-stock' : 'out-of-stock'}">
          ${product.inStock ? 'In Stock' : 'Out of Stock'}
        </span>
      </td>
      <td>
        <span class="status-badge" style="background:${product.featured ? '#fef3c7' : '#f0ebe5'};color:${product.featured ? '#d97706' : '#8a7f7a'}">
          ${product.featured ? 'Featured' : 'Standard'}
        </span>
      </td>
      <td class="actions-cell">
        <button class="admin-btn admin-btn-secondary admin-btn-sm" onclick="editProduct('${product.id}')">
          <i class="fas fa-edit"></i> Edit
        </button>
        <button class="admin-btn admin-btn-danger admin-btn-sm" onclick="confirmDelete('${product.id}')">
          <i class="fas fa-trash"></i>
        </button>
      </td>
    </tr>
  `).join('');
}

// ===== ADD PRODUCT =====
function initAddProductForm() {
  const form = document.getElementById('addProductForm');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const product = {
      name: document.getElementById('addName').value.trim(),
      price: parseFloat(document.getElementById('addPrice').value),
      originalPrice: parseFloat(document.getElementById('addOriginalPrice').value) || null,
      description: document.getElementById('addDescription').value.trim(),
      category: document.getElementById('addCategory').value,
      sizes: document.getElementById('addSizes').value.split(',').map(s => s.trim()).filter(Boolean),
      colors: document.getElementById('addColors').value.split(',').map(c => c.trim()).filter(Boolean),
      images: document.getElementById('addImages').value.split('\n').map(u => u.trim()).filter(Boolean),
      inStock: document.getElementById('addInStock').checked,
      featured: document.getElementById('addFeatured').checked,
      isNew: document.getElementById('addIsNew').checked,
      isSale: !!document.getElementById('addOriginalPrice').value && parseFloat(document.getElementById('addOriginalPrice').value) > 0
    };

    if (!product.name || !product.price || product.images.length === 0) {
      showAdminToast('Please fill in all required fields', 'error');
      return;
    }

    if (product.images.length === 0) {
      product.images = ['https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=600'];
    }

    addProduct(product);
    showAdminToast('Product added successfully!', 'success');
    form.reset();
    initProductTable();
    initStats();
    document.getElementById('addModal').classList.remove('active');
  });

  // Preview images
  document.getElementById('addImages')?.addEventListener('input', (e) => {
    const urls = e.target.value.split('\n').map(u => u.trim()).filter(Boolean);
    const container = document.getElementById('addImagePreview');
    if (!container) return;
    container.innerHTML = urls.slice(0, 4).map(url => `
      <div class="image-preview">
        <img src="${url}" alt="" onerror="this.style.display='none';this.parentElement.innerHTML+='<div style=padding:10px;text-align:center;font-size:0.7rem;color:#999>Bad URL</div>'">
      </div>
    `).join('');
  });
}

function openAddModal() {
  document.getElementById('addModal').classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeAddModal() {
  document.getElementById('addModal').classList.remove('active');
  document.body.style.overflow = '';
}

// ===== EDIT PRODUCT =====
function initEditProductForm() {
  const form = document.getElementById('editProductForm');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const id = document.getElementById('editId').value;
    const updates = {
      name: document.getElementById('editName').value.trim(),
      price: parseFloat(document.getElementById('editPrice').value),
      originalPrice: parseFloat(document.getElementById('editOriginalPrice').value) || null,
      description: document.getElementById('editDescription').value.trim(),
      category: document.getElementById('editCategory').value,
      sizes: document.getElementById('editSizes').value.split(',').map(s => s.trim()).filter(Boolean),
      colors: document.getElementById('editColors').value.split(',').map(c => c.trim()).filter(Boolean),
      images: document.getElementById('editImages').value.split('\n').map(u => u.trim()).filter(Boolean),
      inStock: document.getElementById('editInStock').checked,
      featured: document.getElementById('editFeatured').checked,
      isNew: document.getElementById('editIsNew').checked,
      isSale: !!document.getElementById('editOriginalPrice').value
    };

    if (!updates.name || !updates.price) {
      showAdminToast('Please fill in all required fields', 'error');
      return;
    }

    updateProduct(id, updates);
    showAdminToast('Product updated successfully!', 'success');
    initProductTable();
    initStats();
    document.getElementById('editModal').classList.remove('active');
  });

  // Preview images for edit
  document.getElementById('editImages')?.addEventListener('input', (e) => {
    const urls = e.target.value.split('\n').map(u => u.trim()).filter(Boolean);
    const container = document.getElementById('editImagePreview');
    if (!container) return;
    container.innerHTML = urls.slice(0, 4).map(url => `
      <div class="image-preview">
        <img src="${url}" alt="" onerror="this.style.display='none';this.parentElement.innerHTML+='<div style=padding:10px;text-align:center;font-size:0.7rem;color:#999>Bad URL</div>'">
      </div>
    `).join('');
  });
}

function editProduct(id) {
  const product = getProduct(id);
  if (!product) return;

  document.getElementById('editId').value = product.id;
  document.getElementById('editName').value = product.name;
  document.getElementById('editPrice').value = product.price;
  document.getElementById('editOriginalPrice').value = product.originalPrice || '';
  document.getElementById('editDescription').value = product.description;
  document.getElementById('editCategory').value = product.category;
  document.getElementById('editSizes').value = product.sizes.join(', ');
  document.getElementById('editColors').value = product.colors.join(', ');
  document.getElementById('editImages').value = product.images.join('\n');
  document.getElementById('editInStock').checked = product.inStock;
  document.getElementById('editFeatured').checked = product.featured;
  document.getElementById('editIsNew').checked = product.isNew;

  // Preview images
  const container = document.getElementById('editImagePreview');
  if (container) {
    container.innerHTML = product.images.slice(0, 4).map(url => `
      <div class="image-preview">
        <img src="${url}" alt="">
      </div>
    `).join('');
  }

  document.getElementById('editModal').classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeEditModal() {
  document.getElementById('editModal').classList.remove('active');
  document.body.style.overflow = '';
}

function confirmDelete(id) {
  if (confirm('Are you sure you want to delete this product? This action cannot be undone.')) {
    const product = getProduct(id);
    deleteProduct(id);
    showAdminToast(`"${product.name}" has been deleted`, 'error');
    initProductTable();
    initStats();
  }
}

// ===== EXPORT =====
function exportProducts() {
  const products = getProducts();
  const csv = [
    ['ID', 'Name', 'Price', 'Original Price', 'Category', 'Sizes', 'Colors', 'In Stock', 'Featured', 'New', 'Sale'],
    ...products.map(p => [
      p.id,
      p.name,
      p.price,
      p.originalPrice || '',
      p.category,
      p.sizes.join('; '),
      p.colors.join('; '),
      p.inStock ? 'Yes' : 'No',
      p.featured ? 'Yes' : 'No',
      p.isNew ? 'Yes' : 'No',
      p.isSale ? 'Yes' : 'No'
    ])
  ].map(row => row.map(cell => `"${cell}"`).join(',')).join('\n');

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `linaPoshWear_products_${new Date().toISOString().split('T')[0]}.csv`;
  link.click();
  URL.revokeObjectURL(link.href);
  
  showAdminToast('Products exported successfully!', 'success');
}

// ===== ADMIN TOAST =====
function showAdminToast(message, type = 'success') {
  const container = document.querySelector('.toast-container-admin');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast-admin ${type === 'error' ? 'error' : 'success'}`;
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

// ===== ADD PRODUCT MODAL FORM =====
function initAddProductFormModal() {
  const form = document.getElementById('addProductFormModal');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const product = {
      name: document.getElementById('addNameModal').value.trim(),
      price: parseFloat(document.getElementById('addPriceModal').value),
      originalPrice: parseFloat(document.getElementById('addOriginalPriceModal').value) || null,
      description: document.getElementById('addDescriptionModal').value.trim(),
      category: document.getElementById('addCategoryModal').value,
      sizes: document.getElementById('addSizesModal').value.split(',').map(s => s.trim()).filter(Boolean),
      colors: document.getElementById('addColorsModal').value.split(',').map(c => c.trim()).filter(Boolean),
      images: document.getElementById('addImagesModal').value.split('\n').map(u => u.trim()).filter(Boolean),
      inStock: document.getElementById('addInStockModal').checked,
      featured: document.getElementById('addFeaturedModal').checked,
      isNew: document.getElementById('addIsNewModal').checked,
      isSale: !!document.getElementById('addOriginalPriceModal').value && parseFloat(document.getElementById('addOriginalPriceModal').value) > 0
    };

    if (!product.name || !product.price || product.images.length === 0) {
      showAdminToast('Please fill in all required fields', 'error');
      return;
    }

    if (product.images.length === 0) {
      product.images = ['https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=600'];
    }

    addProduct(product);
    showAdminToast('Product added successfully!', 'success');
    form.reset();
    initProductTable();
    initStats();
    closeAddModal();
  });
}

// Close modals on overlay click
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.admin-modal-overlay').forEach(overlay => {
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) {
        overlay.classList.remove('active');
        document.body.style.overflow = '';
      }
    });
  });
});
