// dashboard.js
// Handles dashboard UI (products, upload, orders)

document.addEventListener("DOMContentLoaded", async () => {
  // Redirect if not logged in
  if (!localStorage.getItem("adminToken")) {
    window.location.href = "login.html";
    return;
  }

  // Tabs
  const tabBtns = document.querySelectorAll("[data-tab]");
  const sections = document.querySelectorAll(".section");

  function activate(tab) {
    tabBtns.forEach((b) =>
      b.classList.toggle("active", b.dataset.tab === tab)
    );
    sections.forEach((s) => s.classList.toggle("active", s.id === tab));
  }

  tabBtns.forEach((b) => b.addEventListener("click", () => activate(b.dataset.tab)));
  activate("products"); // default

  // Elements
  const tbody = document.getElementById("products-tbody");
  const form = document.getElementById("product-form");
  const upBtn = document.getElementById("upload-btn");
  const upInput = document.getElementById("upload-file");
  const imgPreview = document.getElementById("img-preview");
  const imgUrl = document.getElementById("image");

  // Load products
  async function loadProducts() {
    tbody.innerHTML = '<tr><td colspan="6">Loading…</td></tr>';
    try {
      const list = await AdminAPI.listProducts();
      if (!Array.isArray(list) || !list.length) {
        tbody.innerHTML =
          '<tr><td colspan="6" class="help">No products yet.</td></tr>';
        return;
      }
      tbody.innerHTML = list
        .map(
          (p) => `
        <tr data-id="${p.id}">
          <td><img src="${p.image || ""}" alt=""></td>
          <td><strong>${p.name}</strong><br><span class="help">${p.category || ""}</span></td>
          <td>₹${Number(p.price || 0).toLocaleString("en-IN")}</td>
          <td class="help">${p.description || ""}</td>
          <td class="help">${p.model3D ? "Yes" : "—"}</td>
          <td><button class="btn btn-danger btn-del">Delete</button></td>
        </tr>`
        )
        .join("");
    } catch (e) {
      tbody.innerHTML = `<tr><td colspan="6" class="error">${e.message}</td></tr>`;
    }
  }

  // Delete product
  tbody.addEventListener("click", async (e) => {
    const btn = e.target.closest(".btn-del");
    if (!btn) return;
    const tr = btn.closest("tr");
    const id = tr?.dataset?.id;
    if (!id) return;
    if (!confirm("Delete this product?")) return;
    try {
      await AdminAPI.deleteProduct(id);
      tr.remove();
    } catch (err) {
      alert(err.message);
    }
  });

  // Upload image
  upBtn.addEventListener("click", () => upInput.click());
  upInput.addEventListener("change", async () => {
    const file = upInput.files && upInput.files[0];
    if (!file) return;
    upBtn.disabled = true;
    upBtn.textContent = "Uploading…";
    try {
      const res = await AdminAPI.uploadImage(file);
      if (!res || !res.url) throw new Error("Upload failed");
      imgUrl.value = res.url;
      imgPreview.src = res.url;
      imgPreview.style.display = "block";
    } catch (err) {
      alert(err.message);
    } finally {
      upBtn.disabled = false;
      upBtn.textContent = "Upload…";
    }
  });

  // Add product
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const payload = {
      name: form.name.value.trim(),
      category: form.category.value,
      price: Number(form.price.value || 0),
      image: form.image.value.trim(),
      model3D: form.model3D.value.trim(),
      description: form.description.value.trim(),
    };
    try {
      await AdminAPI.createProduct(payload);
      form.reset();
      imgPreview.style.display = "none";
      await loadProducts();
      alert("Product created.");
    } catch (err) {
      alert(err.message);
    }
  });

  // Load orders
  const ordersWrap = document.getElementById("orders-wrap");
  async function loadOrders() {
    ordersWrap.innerHTML = '<div class="help">Loading…</div>';
    try {
      const list = await AdminAPI.listOrders();
      if (!Array.isArray(list) || !list.length) {
        ordersWrap.innerHTML = '<div class="help">No orders yet.</div>';
        return;
      }
      ordersWrap.innerHTML = `
        <table class="table">
          <thead><tr><th>ID</th><th>Name</th><th>Phone</th><th>Items</th></tr></thead>
          <tbody>
            ${list
              .map(
                (o) => `
              <tr>
                <td>${o.id || ""}</td>
                <td>${o.name || ""}</td>
                <td>${o.phone || ""}</td>
                <td class="help">${
                  Array.isArray(o.items)
                    ? o.items.map((i) => i.name).join(", ")
                    : ""
                }</td>
              </tr>`
              )
              .join("")}
          </tbody>
        </table>`;
    } catch (err) {
      ordersWrap.innerHTML = `<div class="error">${err.message}</div>`;
    }
  }

  // Init
  await loadProducts();
  await loadOrders();

  // Logout
  document.getElementById("logout-btn").addEventListener("click", () => {
    localStorage.removeItem("adminToken");
    window.location.href = "login.html";
  });
});

