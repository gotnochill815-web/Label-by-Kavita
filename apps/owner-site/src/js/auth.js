// auth.js
// Handles admin login page
document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("login-form");
  const errBox = document.getElementById("login-error");

  function showError(msg) {
    errBox.textContent = msg || "Login failed.";
    errBox.style.display = "block";
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    errBox.style.display = "none";

    const email = form.email.value.trim();
    const password = form.password.value;

    try {
      const data = await apiFetch("/admin/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });

      if (!data || !data.token) throw new Error("Invalid response from server.");

      localStorage.setItem("adminToken", data.token);
      window.location.href = "dashboard.html";
    } catch (err) {
      showError(err.message || "Login failed.");
    }
  });
});


