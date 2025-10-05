/* apps/customer-site/src/js/products.js
   Myntra-like listing with search, filters, sort, wishlist & cart.
   Uses window.API_BASE (set in api.js). Falls back to placeholder images if needed.
*/

/* ---------- Section targets ---------- */
const grids = {
  "Indian Wear":  document.getElementById('grid-indian'),
  "Indo-Western": document.getElementById('grid-indo'),
  "Western Wear": document.getElementById('grid-western')
};

/* ---------- Local state ---------- */
let ALL = [];             // full list from API
let viewCategory = 'all'; // chip selection
let searchText = '';      // header search
let priceBand = '';       // "0-3999" | "4000-5999" | "6000-9999" | ""
let sortKey = '';         // "priceAsc" | "priceDesc" | "nameAsc" | ""

/* ---------- Helpers ---------- */
const INR = n => `₹${Number(n).toLocaleString('en-IN')}`;

// Video mapping based on your file structure
const PRODUCT_VIDEOS = {
  "green-saree": "../../public/videos/products/WhatsApp Video 2025-09-27 at 14.55.14_6afce1b0.mp4",
  "indian-orange": "../../public/videos/products/WhatsApp Video 2025-09-27 at 14.55.30_58162307.mp4",
  "embroidered-gown": "../../public/videos/products/WhatsApp Video 2025-09-27 at 14.55.47_a71d5393.mp4",
  "fusion-4-indo": "../../public/videos/products/WhatsApp Video 2025-09-27 at 14.55.47_e01c95bb.mp4"
};

function card(p){
  const safeImg = (p.image || '').trim() || '../../public/images/products/fusion-4.jpg';
  const hasVideo = PRODUCT_VIDEOS[p.id];
  
  return `
  <article class="p-card">
    <div class="thumb">
      <img src="${safeImg}" alt="${p.name}" loading="lazy" onerror="this.src='../../public/images/products/fusion-4.jpg'">
      ${hasVideo ? `<button class="video-play" data-video="${PRODUCT_VIDEOS[p.id]}" title="Play Video">▶️</button>` : ''}
      <button class="wish" data-id="${p.id}" title="Add to wishlist">🤍</button>
    </div>
    <div class="meta">
      <h3 class="p-name">${p.name}</h3>
      <p class="p-desc">${p.description || ''}</p>
      <div class="row price">${INR(p.price)}</div>
      <div class="row actions">
        <a class="btn btn-outline"
           href="product.html?name=${encodeURIComponent(p.name)}&price=${encodeURIComponent(p.price)}&category=${encodeURIComponent(p.category)}&image=${encodeURIComponent(p.image||'')}&model=${encodeURIComponent(p.model3D||'')}&video=${encodeURIComponent(PRODUCT_VIDEOS[p.id]||'')}">View</a>
        <button class="btn btn-outline tryon-btn" data-image="${safeImg}" data-name="${p.name}">Try On</button>
        <button class="btn addcart-btn"
          data-id="${p.id}"
          data-name="${p.name}"
          data-price="${p.price}"
          data-image="${safeImg}">Add to Cart</button>
      </div>
    </div>
  </article>`;
}

function render(list){
  // clear grids
  Object.values(grids).forEach(g=>g.innerHTML="");

  // apply filters
  let out = list.slice();

  // category chip
  if(viewCategory !== 'all'){
    const map = {indian: 'Indian Wear', indo:'Indo-Western', western: 'Western Wear'};
    out = out.filter(p => p.category === map[viewCategory]);
  }

  // search text
  if(searchText){
    const q = searchText.toLowerCase();
    out = out.filter(p =>
      p.name.toLowerCase().includes(q) ||
      (p.description||'').toLowerCase().includes(q)
    );
  }

  // price band
  if(priceBand){
    const [min,max] = priceBand.split('-').map(Number);
    out = out.filter(p => {
      if(!max) return p.price >= min;
      return p.price >= min && p.price <= max;
    });
  }

  // sort
  if(sortKey==='priceAsc') out.sort((a,b)=>a.price-b.price);
  if(sortKey==='priceDesc') out.sort((a,b)=>b.price-a.price);
  if(sortKey==='nameAsc') out.sort((a,b)=>a.name.localeCompare(b.name));

  // paint
  out.forEach(p => grids[p.category]?.insertAdjacentHTML('beforeend', card(p)));

  // empty states
  Object.entries(grids).forEach(([cat,el])=>{
    if(!el.children.length){
      el.innerHTML = `<div class="empty">No products yet.</div>`;
    }
  });

  wireButtons();
  updateBadges();
}

function wireButtons(){
  // try-on
  document.querySelectorAll('.tryon-btn').forEach(b=>{
    b.addEventListener('click',()=>openTryon(b.dataset.image,b.dataset.name));
  });

  // video play buttons
  document.querySelectorAll('.video-play').forEach(b=>{
    b.addEventListener('click',()=>{
      const videoUrl = b.dataset.video;
      openVideoModal(videoUrl);
    });
  });

  // add to cart
  document.querySelectorAll('.addcart-btn').forEach(b=>{
    b.addEventListener('click',()=>{
      const cart = JSON.parse(localStorage.getItem('cart')||'[]');
      const id = b.dataset.id;
      const existing = cart.find(i=>i.id===id);
      if(existing) existing.qty += 1;
      else cart.push({
        id,
        name:b.dataset.name,
        price:Number(b.dataset.price),
        image:b.dataset.image,
        qty:1
      });
      localStorage.setItem('cart', JSON.stringify(cart));
      updateBadges();
      b.textContent = 'Added ✓';
      setTimeout(()=>b.textContent='Add to Cart',900);
    });
  });

  // wishlist
  document.querySelectorAll('.wish').forEach(w=>{
    w.addEventListener('click',()=>{
      const wishes = JSON.parse(localStorage.getItem('wishlist')||'[]');
      const id = w.dataset.id;
      if(!wishes.includes(id)) wishes.push(id);
      localStorage.setItem('wishlist', JSON.stringify(wishes));
      updateBadges();
      w.textContent = '❤';
    });
  });
}

function updateBadges(){
  const cart = JSON.parse(localStorage.getItem('cart')||'[]');
  const wishes = JSON.parse(localStorage.getItem('wishlist')||'[]');
  const cartCount = cart.reduce((n,i)=>n+i.qty,0);
  document.getElementById('cartCount').textContent = cartCount;
  document.getElementById('wishCount').textContent = wishes.length;
}

// Video modal function
function openVideoModal(videoUrl) {
  const modal = document.createElement('div');
  modal.className = 'modal video-modal';
  modal.innerHTML = `
    <div class="modal-box video-modal-box">
      <button class="modal-close video-close">✕</button>
      <video controls autoplay style="width:100%; max-width:600px; border-radius:8px;">
        <source src="${videoUrl}" type="video/mp4">
        Your browser does not support the video tag.
      </video>
    </div>
  `;
  
  document.body.appendChild(modal);
  modal.style.display = 'flex';
  
  // Close modal handlers
  const closeModal = () => {
    modal.remove();
  };
  
  modal.querySelector('.video-close').addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });
}

/* ---------- Load from API + Fallback ---------- */
const FALLBACK = [
  {
    id: "green-saree",
    name: "Emerald Green Saree",
    category: "Indian Wear",
    price: 5999,
    image: "../../public/images/products/indian-2.jpg",
    description: "Flowy chiffon saree paired with a modern blouse."
  },
  {
    id: "indian-orange",
    name: "Festive Orange Set",
    category: "Indian Wear",
    price: 6299,
    image: "../../public/images/products/indian-orange.jpg",
    description: "Vibrant festive look with elegant detailing."
  },
  {
    id: "embroidered-gown",
    name: "Powder Blue Embroidered Gown",
    category: "Indo-Western",
    price: 6499,
    image: "../../public/images/products/indo-1.jpg",
    description: "Intricately embroidered gown with matching vest."
  },
  {
    id: "fusion-4-indo",
    name: "Fusion Draped Set",
    category: "Indo-Western",
    price: 6299,
    image: "../../public/images/products/fusion-4.jpg",
    description: "A playful Indo-Western take on draping."
  },
  {
    id: "blue-dress",
    name: "Royal Blue Evening Dress",
    category: "Western Wear",
    price: 4999,
    image: "../../public/images/products/western-3.jpg",
    description: "Elegant A-line satin dress with graceful flow."
  },
  {
    id: "blush-day",
    name: "Blush Day Dress",
    category: "Western Wear",
    price: 4699,
    image: "../../public/images/products/western-pink.jpg",
    description: "Playful day dress with a modern silhouette."
  }
];

async function load(){
  try{
    const res = await fetch(`${window.API_BASE}/products`, { mode:'cors' });
    if(!res.ok) throw new Error('API not ok');
    const data = await res.json();
    ALL = (data.products && data.products.length) ? data.products : FALLBACK;
  }catch(e){
    console.warn('Using fallback products:', e);
    ALL = FALLBACK;
  }
  render(ALL);
}

/* ---------- Chips / Filters / Search ---------- */
document.querySelectorAll('.chip').forEach(c=>{
  c.addEventListener('click', ()=>{
    document.querySelectorAll('.chip').forEach(x=>x.classList.remove('active'));
    c.classList.add('active');
    viewCategory = c.dataset.show; // all | indian | indo | western
    // Scroll to section if not "all"
    if(viewCategory!=='all'){
      const id = viewCategory==='indian'?'sec-indian':(viewCategory==='indo'?'sec-indo':'sec-western');
      document.getElementById(id)?.scrollIntoView({behavior:'smooth',block:'start'});
    }
    render(ALL);
  });
});

document.getElementById('searchInput')?.addEventListener('input', (e)=>{
  searchText = e.target.value.trim();
  render(ALL);
});

document.querySelectorAll('input[name="price"]').forEach(r=>{
  r.addEventListener('change', ()=>{
    priceBand = r.value;
    render(ALL);
  });
});

// Sort functionality
document.getElementById('sortSelect')?.addEventListener('change', (e)=>{
  sortKey = e.target.value;
  render(ALL);
});

// Clear filters
document.getElementById('clearFilters')?.addEventListener('click', ()=>{
  document.querySelectorAll('.chip').forEach(x=>x.classList.remove('active'));
  document.querySelector('.chip[data-show="all"]').classList.add('active');
  viewCategory = 'all';
  searchText = '';
  document.getElementById('searchInput').value = '';
  priceBand = '';
  document.querySelectorAll('input[name="price"]').forEach(r=>r.checked = r.value === '');
  sortKey = '';
  document.getElementById('sortSelect').value = '';
  render(ALL);
});