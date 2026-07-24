/**
 * linaPoshWear - Data Management Layer
 * Handles all CRUD operations using localStorage
 */

const DB_KEY = 'linaPoshWear_data';
const CART_KEY = 'linaPoshWear_cart';

// Default seed data
const DEFAULT_PRODUCTS = [
  {
    id: 'prod_1',
    name: 'Luxe Velvet Blazer',
    price: 189.99,
    originalPrice: 249.99,
    description: 'Sumptuous velvet blazer with a tailored fit. Features a notched lapel, double-breasted front, and padded shoulders for a sophisticated silhouette. Perfect for evening events or elevating your office wear.',
    category: 'blazers',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    colors: ['Deep Burgundy', 'Midnight Navy', 'Forest Green'],
    images: ['https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=600', 'https://images.unsplash.com/photo-1593030761757-71fae45fa0e7?w=600'],
    rating: 4.8,
    reviews: 124,
    isNew: false,
    isSale: true,
    featured: true,
    inStock: true
  },
  {
    id: 'prod_2',
    name: 'Silk Evening Gown',
    price: 299.99,
    originalPrice: null,
    description: 'Elegant floor-length silk gown with a cowl neckline and open back. Crafted from the finest mulberry silk for a luminous drape that moves with you. Invisible zipper closure.',
    category: 'dresses',
    sizes: ['XS', 'S', 'M', 'L'],
    colors: ['Champagne', 'Rose Gold', 'Black'],
    images: ['https://images.unsplash.com/photo-1566174053879-31528523f8ae?w=600', 'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=600'],
    rating: 4.9,
    reviews: 87,
    isNew: true,
    isSale: false,
    featured: true,
    inStock: true
  },
  {
    id: 'prod_3',
    name: 'Cashmere Wrap Coat',
    price: 395.00,
    originalPrice: 495.00,
    description: 'Luxurious cashmere blend wrap coat with an oversized fit and belt closure. Double-faced cashmere for warmth without the weight. Dropped shoulders and patch pockets.',
    category: 'outerwear',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['Camel', 'Charcoal', 'Ivory'],
    images: ['https://images.unsplash.com/photo-1539533113208-f6df8cc8b543?w=600', 'https://images.unsplash.com/photo-1544022613-e87ca75a784a?w=600'],
    rating: 4.7,
    reviews: 203,
    isNew: false,
    isSale: true,
    featured: true,
    inStock: true
  },
  {
    id: 'prod_4',
    name: 'Tailored Trousers',
    price: 145.00,
    originalPrice: null,
    description: 'High-waisted tailored trousers in a lightweight wool blend. Features a crepe front, side pockets, and a straight leg cut. The perfect foundation for any sophisticated ensemble.',
    category: 'bottoms',
    sizes: ['0', '2', '4', '6', '8', '10', '12'],
    colors: ['Black', 'Navy', 'Taupe'],
    images: ['https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=600', 'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=600'],
    rating: 4.6,
    reviews: 156,
    isNew: false,
    isSale: false,
    featured: true,
    inStock: true
  },
  {
    id: 'prod_5',
    name: 'Embroidered Blouse',
    price: 98.00,
    originalPrice: 128.00,
    description: 'Delicate embroidered blouse crafted from lightweight cotton voile. Features intricate floral embroidery at the neckline, puff sleeves with elastic cuffs, and a keyhole back.',
    category: 'tops',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    colors: ['White', 'Blush Pink', 'Sky Blue'],
    images: ['https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=600', 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=600'],
    rating: 4.5,
    reviews: 198,
    isNew: true,
    isSale: true,
    featured: false,
    inStock: true
  },
  {
    id: 'prod_6',
    name: 'Leather Mini Skirt',
    price: 175.00,
    originalPrice: null,
    description: 'Buttery soft genuine leather mini skirt with a high-waisted fit and gold-tone hardware. Features a center front zipper, belt loops, and side pockets. An edgy essential.',
    category: 'bottoms',
    sizes: ['XS', 'S', 'M', 'L'],
    colors: ['Black', 'Brown', 'Burgundy'],
    images: ['https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?w=600', 'https://images.unsplash.com/photo-1594631252845-29fc4cc8cde9?w=600'],
    rating: 4.4,
    reviews: 89,
    isNew: false,
    isSale: false,
    featured: false,
    inStock: true
  },
  {
    id: 'prod_7',
    name: 'Sequin Midi Dress',
    price: 225.00,
    originalPrice: 285.00,
    description: 'Dazzling sequin-embellished midi dress with a V-neckline and sleeveless design. Fully lined with a hidden back zipper. The ultimate party piece that catches every light.',
    category: 'dresses',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    colors: ['Gold', 'Silver', 'Rose Gold'],
    images: ['https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=600', 'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=600'],
    rating: 4.8,
    reviews: 234,
    isNew: true,
    isSale: true,
    featured: true,
    inStock: true
  },
  {
    id: 'prod_8',
    name: 'Wool Knit Sweater',
    price: 135.00,
    originalPrice: null,
    description: 'Chunky wool knit sweater with a relaxed fit and ribbed detailing at the cuffs and hem. Features a mock neck and dropped shoulders for an effortlessly chic look.',
    category: 'tops',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['Cream', 'Heather Grey', 'Burgundy', 'Forest'],
    images: ['https://images.unsplash.com/photo-1576871337632-b9aef4c17ab9?w=600', 'https://images.unsplash.com/photo-1434389677669-e08b4cda3a6d?w=600'],
    rating: 4.6,
    reviews: 312,
    isNew: false,
    isSale: false,
    featured: false,
    inStock: true
  },
  {
    id: 'prod_9',
    name: 'Pleated Midi Skirt',
    price: 118.00,
    originalPrice: 148.00,
    description: 'Fluid pleated midi skirt in a luxurious satin finish. Elasticated waistband for comfort with a side zip. The pleats create beautiful movement with every step.',
    category: 'bottoms',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    colors: ['Blush', 'Mint', 'Lavender', 'Black'],
    images: ['https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?w=600', 'https://images.unsplash.com/photo-1594631252845-29fc4cc8cde9?w=600'],
    rating: 4.3,
    reviews: 67,
    isNew: true,
    isSale: true,
    featured: false,
    inStock: true
  },
  {
    id: 'prod_10',
    name: 'Cropped Denim Jacket',
    price: 98.00,
    originalPrice: null,
    description: 'Classic cropped denim jacket with a slightly oversized fit. Features gold-tone buttons, chest pockets, and adjustable button cuffs. A timeless layering piece.',
    category: 'outerwear',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    colors: ['Light Wash', 'Medium Wash', 'Black'],
    images: ['https://images.unsplash.com/photo-1576995853123-5a10305d93c0?w=600', 'https://images.unsplash.com/photo-1523206489230-c012c64b2b48?w=600'],
    rating: 4.5,
    reviews: 178,
    isNew: false,
    isSale: false,
    featured: false,
    inStock: true
  },
  {
    id: 'prod_11',
    name: 'Satin Pajama Set',
    price: 155.00,
    originalPrice: 195.00,
    description: 'Luxurious satin pajama set featuring a button-down top with a notched collar and matching pants with an elastic waist. 100% modal satin for the silkiest feel against your skin.',
    category: 'lingerie',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    colors: ['Champagne', 'Black', 'Ruby Red'],
    images: ['https://images.unsplash.com/photo-1562654501-a0ccc0f3d0e5?w=600', 'https://images.unsplash.com/photo-1583241800698-e8ab01830a07?w=600'],
    rating: 4.7,
    reviews: 145,
    isNew: true,
    isSale: true,
    featured: false,
    inStock: true
  },
  {
    id: 'prod_12',
    name: 'Belted Trench Coat',
    price: 265.00,
    originalPrice: null,
    description: 'Classic double-breasted trench coat with a removable belt and epaulettes. Water-resistant cotton gabardine with a satin lining. Features side pockets and a storm flap.',
    category: 'outerwear',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    colors: ['Khaki', 'Black', 'Camel'],
    images: ['https://images.unsplash.com/photo-1603050327432-1c3a199d17be?w=600', 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=600'],
    rating: 4.9,
    reviews: 267,
    isNew: false,
    isSale: false,
    featured: true,
    inStock: true
  }
];

const CATEGORIES = [
  { id: 'all', name: 'All', icon: 'grid' },
  { id: 'dresses', name: 'Dresses', icon: 'dress' },
  { id: 'tops', name: 'Tops', icon: 'shirt' },
  { id: 'bottoms', name: 'Bottoms', icon: 'pants' },
  { id: 'outerwear', name: 'Outerwear', icon: 'coat' },
  { id: 'blazers', name: 'Blazers', icon: 'blazer' },
  { id: 'lingerie', name: 'Lingerie', icon: 'heart' }
];

/**
 * Get all data or initialize with defaults
 */
function getData() {
  const stored = localStorage.getItem(DB_KEY);
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch (e) {
      console.error('Error parsing stored data, reinitializing:', e);
    }
  }
  // Initialize with default products
  const data = { products: DEFAULT_PRODUCTS };
  localStorage.setItem(DB_KEY, JSON.stringify(data));
  return data;
}

/**
 * Save data to localStorage
 */
function saveData(data) {
  localStorage.setItem(DB_KEY, JSON.stringify(data));
}

/**
 * Get all products
 */
function getProducts() {
  const data = getData();
  return data.products || [];
}

/**
 * Get a single product by ID
 */
function getProduct(id) {
  const products = getProducts();
  return products.find(p => p.id === id) || null;
}

/**
 * Add a new product
 */
function addProduct(product) {
  const data = getData();
  const newProduct = {
    ...product,
    id: 'prod_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5),
    rating: product.rating || 0,
    reviews: product.reviews || 0,
    featured: product.featured || false,
    isNew: product.isNew || false,
    isSale: product.isSale || false,
    inStock: product.inStock !== false
  };
  data.products.push(newProduct);
  saveData(data);
  return newProduct;
}

/**
 * Update an existing product
 */
function updateProduct(id, updates) {
  const data = getData();
  const index = data.products.findIndex(p => p.id === id);
  if (index === -1) return null;
  data.products[index] = { ...data.products[index], ...updates };
  saveData(data);
  return data.products[index];
}

/**
 * Delete a product
 */
function deleteProduct(id) {
  const data = getData();
  data.products = data.products.filter(p => p.id !== id);
  saveData(data);
  return true;
}

/**
 * Get products by category
 */
function getProductsByCategory(categoryId) {
  const products = getProducts();
  if (categoryId === 'all') return products;
  return products.filter(p => p.category === categoryId);
}

/**
 * Search products
 */
function searchProducts(query) {
  const products = getProducts();
  const q = query.toLowerCase();
  return products.filter(p =>
    p.name.toLowerCase().includes(q) ||
    p.description.toLowerCase().includes(q) ||
    p.category.toLowerCase().includes(q) ||
    p.colors.some(c => c.toLowerCase().includes(q))
  );
}

/**
 * Get featured products
 */
function getFeaturedProducts() {
  const products = getProducts();
  return products.filter(p => p.featured);
}

/**
 * Get new arrivals
 */
function getNewArrivals() {
  const products = getProducts();
  return products.filter(p => p.isNew);
}

/**
 * Get sale products
 */
function getSaleProducts() {
  const products = getProducts();
  return products.filter(p => p.isSale);
}

// ==================== CART FUNCTIONS ====================

function getCart() {
  const stored = localStorage.getItem(CART_KEY);
  return stored ? JSON.parse(stored) : [];
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

function addToCart(productId, size, color, quantity = 1) {
  const cart = getCart();
  const existingIndex = cart.findIndex(item =>
    item.productId === productId && item.size === size && item.color === color
  );

  if (existingIndex > -1) {
    cart[existingIndex].quantity += quantity;
  } else {
    cart.push({ productId, size, color, quantity });
  }

  saveCart(cart);
  updateCartBadge();
  return cart;
}

function removeFromCart(index) {
  const cart = getCart();
  cart.splice(index, 1);
  saveCart(cart);
  updateCartBadge();
  return cart;
}

function updateCartQuantity(index, quantity) {
  const cart = getCart();
  if (quantity <= 0) {
    cart.splice(index, 1);
  } else {
    cart[index].quantity = quantity;
  }
  saveCart(cart);
  updateCartBadge();
  return cart;
}

function clearCart() {
  saveCart([]);
  updateCartBadge();
}

function getCartTotal() {
  const cart = getCart();
  const products = getProducts();
  return cart.reduce((total, item) => {
    const product = products.find(p => p.id === item.productId);
    return total + (product ? product.price * item.quantity : 0);
  }, 0);
}

function getCartCount() {
  const cart = getCart();
  return cart.reduce((count, item) => count + item.quantity, 0);
}

function updateCartBadge() {
  const count = getCartCount();
  const badges = document.querySelectorAll('.cart-badge');
  badges.forEach(badge => {
    badge.textContent = count;
    badge.style.display = count > 0 ? 'flex' : 'none';
  });
}
