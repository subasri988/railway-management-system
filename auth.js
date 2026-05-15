// ========================= auth.js =========================

function simpleHash(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) - hash) + str.charCodeAt(i);
    hash |= 0;
  }
  return hash.toString();
}

function login() {
  const username = document.getElementById("username").value.trim();
  const password = document.getElementById("password").value.trim();

  if (!username || !password) {
    alert("Please enter both username and password.");
    return;
  }

  const users = JSON.parse(localStorage.getItem("users")) || {};

  if (users[username] && users[username].password === simpleHash(password)) {
    localStorage.setItem("user", username);
    window.location.href = "dashboard.html";
  } else if (users[username]) {
    alert("Incorrect password!");
  } else {
    alert("User not found. Please register.");
    showRegisterPage();
  }
}

function registerUser() {
  const newUsername = document.getElementById("newUsername").value.trim();
  const newPassword = document.getElementById("newPassword").value.trim();

  if (!newUsername || !newPassword) {
    alert("Please fill in both fields.");
    return;
  }

  if (newPassword.length < 8) {
    alert("Password must be at least 8 characters.");
    return;
  }

  const users = JSON.parse(localStorage.getItem("users")) || {};
  if (users[newUsername]) {
    alert("Username already taken.");
    return;
  }

  users[newUsername] = { password: simpleHash(newPassword) };
  localStorage.setItem("users", JSON.stringify(users));
  localStorage.setItem("user", newUsername);
  window.location.href = "dashboard.html";
}

function showLoginPage() {
  document.getElementById("registerPage").classList.add("hidden");
  document.getElementById("loginPage").classList.remove("hidden");
}

function showRegisterPage() {
  document.getElementById("loginPage").classList.add("hidden");
  document.getElementById("registerPage").classList.remove("hidden");
}
