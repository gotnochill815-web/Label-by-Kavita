/* cart.js – render cart, compute totals, and place order */

(function () {
  const listEl = document.getElementById('cart-list');
  const emptyEl = document.getElementById('cart-empty');
  const errorEl = document.getElementById('cart-error');
  const successEl = document.getElementById('cart-success');
  const summaryEl = document.getElementById('cart-summary');
  const sumCountEl = document.getElementById('sum-count');
  const sumSubtotalEl = document.getElementById('sum-subtotal');
  const sumTotalEl = document.getElementById('sum-total');

  const nameEl = document.getElementById('order-name');
  const phoneEl = document.getElementById('order-phone');
  const formEl = document.getElementById('order-form');

  const currency = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;

  function getCart() {
    try {
      return JSON.parse(localStorage.getItem('kavita_cart') || '[]');
    } catch {
      return [];
    }
  }

  function setCart(items) {
    localStorage.setItem('kavita_cart', JSON.stringify(items));
  }

  function removeItem(id) {
    const items = getCart().filter(i => i.id !== id);
    setCart(items);
    render();
  }

  function changeQty(id, delta) {
    const items = getCart().map(i => {
      if (i.id === id) {
        const q = Math.max(1, (i.qty || 1) + delta);
        return { ...i, qty: q };
      }
      return i;
    });
    setCart(items);
    render();
  }

  function computeTotals(items) {
    const subtotal = items.reduce((s, i) => s + (i.price || 0) * (i.qty || 1), 0);
    return { count: items.length, subtotal, total: subtotal };
  }

  function itemRow(item) {
    const { id, name, price, image, qty = 1 } = item;

    const row = document.createElement('div');
    row.className = 'cart-row';

    row.innerHTML = `
      <div class="c-left">
        <img class="thumb" src="${image || '../../public/images/products/placeholder.jpg'}" alt="${name}"/>
        <div class="meta">
          <div class="title">${name}</div>
          <div class="price">${currency(price)}</div>
        </div>
      </div>

      <div class="c-right">
        <div class="qty">
          <button class="qbtn" data-act="dec">–</button>
          <span class="q">${qty}</span>
          <button class="qbtn" data-act="inc">+</button>
        </div>
        <div class="line">${currency((price || 0) * qty)}</div>
        <button class="remove" title="Remove">×</button>
      </div>
    `;

    // events
    row.querySelector('.qbtn[data-act="dec"]').addEventListener('click', () => changeQty(id, -1));
    row.querySelector('.qbtn[data-act="inc"]').addEventListener('click', () => changeQty(id, +1));
    row.querySelector('.remove').addEventListener('click', () => removeItem(id));

    return row;
  }

  function render() {
    errorEl.style.display = 'none';
    successEl.style.display = 'none';

    const items = getCart();

    listEl.innerHTML = '';
    if (!items.length) {
      emptyEl.style.display = '';
      summaryEl.style.display = 'none';
      return;
    }

    emptyEl.style.display = 'none';
    summaryEl.style.display = '';

    items.forEach(i => listEl.appendChild(itemRow(i)));

    const sums = computeTotals(items);
    sumCountEl.textContent = sums.count;
    sumSubtotalEl.textContent = currency(sums.subtotal);
    sumTotalEl.textContent = currency(sums.total);
  }

  async function apiFetch(url, options = {}) {
    const res = await fetch(url, {
      headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
      ...options
    });
    if (!res.ok) {
      let msg = '';
      try { msg = (await res.json()).message || ''; } catch {}
      msg = msg || `${res.status} ${res.statusText}`;
      throw new Error(msg);
    }
    try { return await res.json(); } catch { return {}; }
  }

  formEl.addEventListener('submit', async (e) => {
    e.preventDefault();
    errorEl.style.display = 'none';
    successEl.style.display = 'none';

    const items = getCart();
    if (!items.length) {
      errorEl.textContent = 'Your cart is empty.';
      errorEl.style.display = '';
      return;
    }

    const name = (nameEl.value || '').trim();
    const phone = (phoneEl.value || '').trim();
    if (!name || !phone) {
      errorEl.textContent = 'Please enter your name and phone.';
      errorEl.style.display = '';
      return;
    }

    const order = {
      name, phone,
      items: items.map(i => ({ id: i.id, name: i.name, price: i.price, qty: i.qty || 1 })),
      total: items.reduce((s, i) => s + (i.price || 0) * (i.qty || 1), 0),
      createdAt: new Date().toISOString()
    };

    const btn = document.getElementById('place-order');
    btn.disabled = true; btn.textContent = 'Placing…';

    try {
      const base = window.API_BASE || '/api';
      await apiFetch(`${base}/orders`, { method: 'POST', body: JSON.stringify(order) });
      localStorage.removeItem('kavita_cart');
      render();
      successEl.textContent = 'Order placed! We will contact you shortly.';
      successEl.style.display = '';
      nameEl.value = '';
      phoneEl.value = '';
    } catch (err) {
      errorEl.textContent = err.message || 'Failed to place order.';
      errorEl.style.display = '';
    } finally {
      btn.disabled = false; btn.textContent = 'Place Order';
    }
  });

  render();
})();



