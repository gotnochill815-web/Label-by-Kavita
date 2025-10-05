// Ensure same API base logic on admin
window.API_BASE = window.API_BASE || (() => {
  const host = window.location.host;
  if (host.includes("127.0.0.1") || host.includes("localhost")) return "http://localhost:8080";
  return "/api";
})();

export async function login(email, password) {
  const r = await fetch(`${window.API_BASE}/auth/login`, {
    method: "POST",
    headers: {"Content-Type":"application/json"},
    body: JSON.stringify({ email, password })
  });
  if (!r.ok) throw new Error("Login failed");
  return r.json(); // { token }
}

export async function getProducts() {
  const r = await fetch(`${window.API_BASE}/products`);
  if (!r.ok) throw new Error("Products fetch failed");
  return r.json();
}

export async function createProduct(product, token) {
  const r = await fetch(`${window.API_BASE}/products`, {
    method: "POST",
    headers: { "Content-Type":"application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify(product)
  });
  if (!r.ok) throw new Error("Create failed");
  return r.json();
}
