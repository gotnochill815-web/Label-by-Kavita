/* ---------- Section targets ---------- */
const grids = {
  "Indian Wear":  document.getElementById('grid-indian'),
  "Indo-Western": document.getElementById('grid-indo'),
  "Western Wear": document.getElementById('grid-western')
};

/* ---------- Fallback products (used if API is down) ---------- */
const FALLBACK = [
  {
    id: "green-saree",
    name: "Emerald Green Saree",
    category: "Indian Wear",
    price: 5999,
    image: "/images/products/indian-2.jpg",
    model3D: "",
    description: "Flowy chiffon saree paired with a modern blouse."
  },
  {
    id: "indian-orange",
    name: "Festive Orange Set",
    category: "Indian Wear",
    price: 6299,
    image: "/images/products/indian-orange.jpg",
    model3D: "",
    description: "Vibrant festive look with elegant detailing."
  },
  {
    id: "embroidered-gown",
    name: "Powder Blue Embroidered Gown",
    category: "Indo-Western",
    price: 6499,
    image: "/images/products/indo-cream.png",
    model3D: "",
    description: "Intricately embroidered gown with matching vest."
  },
  {
    id: "fusion-4-indo",
    name: "Fusion Draped Set",
    category: "Indo-Western",
    price: 6299,
    image: "/images/products/fusion-4.jpg",
    model3D: "",
    description: "A playful Indo-Western take on draping."
  },
  {
    id: "blue-dress",
    name: "Royal Blue Evening Dress",
    category: "Western Wear",
    price: 4999,
    image: "/images/products/western-3.jpg",
    model3D: "",
    description: "Elegant A-line satin dress with a graceful flow."
  },
  {
    id: "blush-day",
    name: "Blush Day Dress",
    category: "Western Wear",
    price: 4699,
    image: "/images/products/western-pink.jpg",
    model3D: "",
    description: "Playful day dress with a modern silhouette."
  }
];

/* ---------- Card template ---------- */
function card(p){
  return `
  <div class="card">
    <img class="card-img" src="${p.image}" alt="${p.name}">
    <div class="card-body">
      <h3>${p.name}</h3>
      <p>${p.description}</p>
      <p class="price">₹${Number(p.price).toLocaleString('en-IN')}</p>
      <div class="row-actions">
        <a class="btn" href="product.html?name=${encodeURIComponent(p.name)}&price=${encodeURIComponent(p.price)}&category=${encodeURIComponent(p.category)}&image=${encodeURIComponent(p.image)}">View</a>
        <button class="btn btn-outline tryon-btn" data-image="${p.image}" data-name="${p.name}">Try On</button>
        <button class="btn addcart-btn" data-id="${p.id}" data-name="${p.name}" data-price="${p.price}" data-image="${p.image}">Add to Cart</button>
      </div>
    </div>
  </div>`;
}

/* ---------- Render & wire ---------- */
function render(products){
  Object.values(grids).forEach(g=>g.innerHTML="");
  products.forEach(p=>grids[p.category]?.insertAdjacentHTML('beforeend',card(p)));

  // Try-On handlers
  document.querySelectorAll('.tryon-btn').forEach(b=>{
    b.addEventListener('click',()=>openTryon(b.dataset.image,b.dataset.name));
  });

  // Add to Cart handlers
  document.querySelectorAll('.addcart-btn').forEach(b=>{
    b.addEventListener('click',()=>{
      const cart = JSON.parse(localStorage.getItem("cart") || "[]");
      const existing = cart.find(i=>i.id===b.dataset.id);
      if(existing){ existing.qty += 1; }
      else{
        cart.push({
          id:b.dataset.id,
          name:b.dataset.name,
          price:Number(b.dataset.price),
          image:b.dataset.image,
          qty:1
        });
      }
      localStorage.setItem("cart", JSON.stringify(cart));
      alert(`${b.dataset.name} added to cart!`);
    });
  });

  // Empty states
  Object.entries(grids).forEach(([cat,el])=>{
    if(!el.children.length){
      el.innerHTML = `<p>No products in ${cat} yet.</p>`;
    }
  });
}

/* ---------- Load products from API with graceful fallback ---------- */
async function loadProducts(){
  try{
    const res = await fetch(`${window.API_BASE}/products`, { mode: 'cors' });
    if(!res.ok) throw new Error('API not ok');
    const data = await res.json();
    const list = (data && Array.isArray(data.products) && data.products.length) ? data.products : FALLBACK;

    // Normalize image to /images/... so server static works
    list.forEach(p=>{
      if (p.image && !p.image.startsWith('/')) {
        p.image = p.image.includes('/images/')
          ? p.image
          : `/images/products/${p.image}`;
      }
    });

    render(list);
  }catch(err){
    console.warn('Using fallback products (API not reachable).', err);
    render(FALLBACK);
  }
}

/* ---------- Category chips ---------- */
const sections = {
  indian:  document.getElementById('sec-indian'),
  indo:    document.getElementById('sec-indo'),
  western: document.getElementById('sec-western')
};
function showOnly(key){
  if (key==='all'){
    Object.values(sections).forEach(s => s.classList.remove('hidden'));
    return;
  }
  Object.entries(sections).forEach(([k,sec])=>{
    sec.classList.toggle('hidden', k!==key);
  });
  sections[key].scrollIntoView({behavior:'smooth', block:'start'});
}
document.querySelectorAll('.chip').forEach(c=>{
  c.addEventListener('click', ()=>{
    document.querySelectorAll('.chip').forEach(x => x.classList.remove('active'));
    c.classList.add('active');
    showOnly(c.dataset.show);
  });
});

/* ---------- Try-On Modal Logic (calls API /tryon) ---------- */
const modal       = document.getElementById('tryonModal');
const closeBtn    = document.getElementById('closeTryon');
const fileInput   = document.getElementById('fileInput');
const userPreview = document.getElementById('userPreview');
const resultBox   = document.getElementById('tryonResult');
const runBtn      = document.getElementById('runTryon');

let currentName  = "";
let chosenGarment = "";

function openTryon(garmentImage, name){
  currentName = name || "Garment";
  chosenGarment = garmentImage || "";
  const titleEl = document.getElementById('tryonTitle');
  if (titleEl) titleEl.textContent = `Try On — ${currentName}`;
  resultBox.textContent = "Your try-on preview will appear here.";
  fileInput.value = "";
  userPreview.style.display = 'none';
  userPreview.removeAttribute('src');
  modal.classList.add('active');
}
function closeTryon(){ modal.classList.remove('active'); }
closeBtn?.addEventListener('click', closeTryon);
modal?.addEventListener('click', (e)=>{ if(e.target===modal) closeTryon(); });

fileInput?.addEventListener('change', (e)=>{
  const f = e.target.files[0];
  if(!f) return;
  userPreview.src = URL.createObjectURL(f);
  userPreview.style.display = 'block';
});

runBtn?.addEventListener('click', async ()=>{
  const f = fileInput.files && fileInput.files[0];
  if(!f){ alert('Upload a photo first.'); return; }

  const fd = new FormData();
  fd.append('photo', f);
  fd.append('garment', chosenGarment);

  resultBox.innerHTML = 'Processing…';

  try{
    const res = await fetch(`${window.API_BASE}/tryon`, {
      method: 'POST',
      body: fd
    });
    if(!res.ok) throw new Error('Try-on failed');
    const data = await res.json();
    if(!data.ok || !data.preview) throw new Error('Preview not returned');

    resultBox.innerHTML = `
      <div style="text-align:center">
        <div style="font-weight:800;margin-bottom:6px;">${currentName} — Preview</div>
        <img src="${data.preview}" style="max-width:100%;border-radius:10px;opacity:.96">
        <div style="margin-top:8px;font-size:12px;color:#5b7b6a">
          (Demo) This returns your uploaded photo. Replace API logic to blend garment & photo.
        </div>
      </div>`;
  }catch(err){
    console.error(err);
    resultBox.textContent = 'Try-on failed. Please try again.';
  }
});

/* ---------- Go ---------- */
loadProducts();
