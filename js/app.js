const PRODUCTS = [
  //featured products
  { id: 1, name: "Okazu Lover set", category: "okazu", type: "multi", price: 45.99, rating: 5, image: "assets/images/12set.png" },
  { id: 2, name: "Okazu Chilli Miso", category: "okazu", type: "single", price: 9.99, rating: 5, image: "assets/images/img2.png" },
  { id: 3, name: "Miso soup Set", category: "miso", type: "multi", price: 11.99, rating: 4, image: "assets/images/img12.png" },
  //shop by category
  { id: 4, name: "Chili Soup", category: "miso", type: "single", price: 9.99, rating: 4, image: "assets/images/img13.png" },
  { id: 5, name: "Original", category: "miso", type: "single", price: 8.99, rating: 5, image: "assets/images/img14.png" },
  { id: 6, name: "Black Pepper", category: "miso", type: "single", price: 9.99, rating: 3, image: "assets/images/img15.png" },
  { id: 7, name: "Abo Matcha Premium Tin", category: "matcha", type: "single", price: 24.99, rating: 4, image: "assets/images/image.png" },
  { id: 8, name: "Matcha Green Set", category: "matcha", type: "multi", price: 39.99, rating: 5, image: "assets/images/image2.png" },
  { id: 9, name: "OKAZU Chili Miso Single", category: "okazu", type: "single", price: 13.99, rating: 5, image: "assets/images/img4.png" },
  { id: 10, name: "OKAZU Curry Miso", category: "okazu", type: "single", price: 12.99, rating: 4, image: "assets/images/img3.png" }
];

const Cart = {
  get: () => parseInt(localStorage.getItem('cartCount') || '0', 10),
  add: (qty = 1) => {
    const newCount = Cart.get() + qty;
    localStorage.setItem('cartCount', newCount);
    Cart.updateUI();
  },
  reset: () => {
    localStorage.setItem('cartCount', '0');
    Cart.updateUI();
  },
  updateUI: () => {
    const el = document.getElementById('cart-badge');
    if (el) el.textContent = Cart.get();
  }
};

const renderStars = (rating) => '★'.repeat(rating) + '☆'.repeat(5 - rating);

function initHomePage() {
  const grid = document.getElementById('featured-grid');
  if (!grid) return;

  const featured = PRODUCTS.slice(0, 3);
  grid.innerHTML = featured.map(p => `
    <a href="product-detail.html?id=${p.id}" class="product-card">
      <img src="${p.image}" alt="${p.name}">
      <h3>${p.name}</h3>
      <div class="stars">${renderStars(p.rating)}</div>
      <p class="price">$${p.price.toFixed(2)}</p>
    </a>
  `).join('');
}

function initProductListing() {
  const grid = document.getElementById('product-grid');
  if (!grid) return;

  const urlCategory = new URLSearchParams(window.location.search).get('category');

  function render(data) {
    if (data.length === 0) {
      grid.innerHTML = '<p style="grid-column:1/-1;text-align:center;color:var(--gray);padding:40px 0;">No products found.</p>';
      return;
    }
    grid.innerHTML = data.map(p => `
      <a href="product-detail.html?id=${p.id}" class="product-card">
        <img src="${p.image}" alt="${p.name}">
        <h3>${p.name}</h3>
        <div class="stars">${renderStars(p.rating)}</div>
        <p class="price">$${p.price.toFixed(2)}</p>
      </a>
    `).join('');
  }

  function filterAndSort() {
    let filtered = [...PRODUCTS];

    if (urlCategory) {
      filtered = filtered.filter(p => p.category === urlCategory);
    }

    const selectedTypes = Array.from(document.querySelectorAll('.filter-type:checked')).map(cb => cb.value);
    if (selectedTypes.length > 0) {
      filtered = filtered.filter(p => selectedTypes.includes(p.type));
    }

    const selectedRating = document.querySelector('.filter-rating:checked')?.value;
    if (selectedRating) {
      filtered = filtered.filter(p => p.rating >= parseInt(selectedRating, 10));
    }

    const sortSelect = document.getElementById('sort-select');
    if (sortSelect) {
      const sortBy = sortSelect.value;
      if (sortBy === 'price-asc') filtered.sort((a, b) => a.price - b.price);
      if (sortBy === 'price-desc') filtered.sort((a, b) => b.price - a.price);
      if (sortBy === 'rating') filtered.sort((a, b) => b.rating - a.rating);
    }

    render(filtered);
  }

  document.querySelectorAll('.filter-type, .filter-rating').forEach(el => el.addEventListener('change', filterAndSort));

  const sortSelect = document.getElementById('sort-select');
  if (sortSelect) sortSelect.addEventListener('change', filterAndSort);

  const toggleFilterBtn = document.getElementById('toggle-filter-btn');
  const filterPanel = document.getElementById('filter-panel');
  if (toggleFilterBtn && filterPanel) {
    toggleFilterBtn.addEventListener('click', () => {
      filterPanel.classList.toggle('active');
    });
  }

  filterAndSort();
}

function initProductDetail() {
  const params = new URLSearchParams(window.location.search);
  const id = parseInt(params.get('id') || '1', 10);
  const product = PRODUCTS.find(p => p.id === id) || PRODUCTS[0];

  const mainImg = document.getElementById('detail-main-img');
  if (!mainImg) return;

  mainImg.src = product.image;

  const titleEl = document.getElementById('detail-title');
  if (titleEl) titleEl.textContent = product.name;

  const priceEl = document.getElementById('detail-price');
  if (priceEl) priceEl.textContent = `$${product.price.toFixed(2)}`;

  const starsEl = document.getElementById('detail-stars');
  if (starsEl) starsEl.textContent = renderStars(product.rating);

  const thumbs = [product.image];
  const thumbsContainer = document.getElementById('detail-thumbs');

  if (thumbsContainer) {
    thumbsContainer.innerHTML = thumbs.map(img => `<img src="${img}" class="thumb" alt="Thumbnail view">`).join('');
    thumbsContainer.addEventListener('click', (e) => {
      if (e.target.classList.contains('thumb')) {
        mainImg.src = e.target.src;
      }
    });
  }

  const addToCartBtn = document.getElementById('add-to-cart-btn');
  if (addToCartBtn) {
    addToCartBtn.addEventListener('click', () => {
      Cart.add(1);
      const originalText = addToCartBtn.textContent;
      addToCartBtn.textContent = '✓ Added to Cart!';
      addToCartBtn.disabled = true;
      setTimeout(() => {
        addToCartBtn.textContent = originalText;
        addToCartBtn.disabled = false;
      }, 1500);
    });
  }

  const buyNowBtn = document.getElementById('buy-now-btn');
  if (buyNowBtn) {
    buyNowBtn.addEventListener('click', () => {
      Cart.add(1);
      window.location.href = 'order-placed.html';
    });
  }

  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn, .tab-pane').forEach(el => el.classList.remove('active'));
      btn.classList.add('active');
      const pane = document.getElementById(btn.dataset.tab);
      if (pane) pane.classList.add('active');
    });
  });
}

document.addEventListener('DOMContentLoaded', () => {
  Cart.updateUI();
  initHomePage();
  initProductListing();
  initProductDetail();

  if (document.querySelector('.confirmation-container')) {
    Cart.reset();
  }
});