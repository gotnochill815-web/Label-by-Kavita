// admin-api.js
// Wrapper functions for admin API calls

window.AdminAPI = {
  // Products
  listProducts: () => apiFetch("/products"),
  createProduct: (payload) =>
    apiFetch("/admin/products", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  updateProduct: (id, payload) =>
    apiFetch("/admin/products/" + encodeURIComponent(id), {
      method: "PUT",
      body: JSON.stringify(payload),
    }),
  deleteProduct: (id) =>
    apiFetch("/admin/products/" + encodeURIComponent(id), {
      method: "DELETE",
    }),

  // Image upload
  uploadImage: (file) => {
    const fd = new FormData();
    fd.append("file", file);
    return apiFetch("/admin/upload", { method: "POST", body: fd });
  },

  // Orders
  listOrders: () => apiFetch("/orders"),
};

