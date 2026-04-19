const username = sessionStorage.getItem("username");
const role = sessionStorage.getItem("role");

if (!username || !role) {
  window.location.href = "/index.html";
}

document.getElementById("welcome").innerText = `Welcome, ${username}`;
document.getElementById("roleTitle").innerText =
  role.charAt(0).toUpperCase() + role.slice(1) + " Dashboard";

const menu = document.getElementById("menu");
const contentBox = document.getElementById("contentBox");

function loadMenu(items) {
  menu.innerHTML = "";
  items.forEach(item => {
    const li = document.createElement("li");
    li.innerText = item;
    li.onclick = () => contentBox.innerHTML = `<h3>${item}</h3>`;
    menu.appendChild(li);
  });
}

/* ROLE FEATURES */
if (role === "admin") {
  loadMenu([
    "Manage Users",
    "Add / Update Ship Details",
    "Manage Port Details",
    "View Cargo Records",
    "Generate Reports"
  ]);
}

if (role === "owner") {
  loadMenu([
    "Register Ships",
    "Update Ship Availability",
    "View Voyage & Earnings"
  ]);
}

if (role === "client") {
  loadMenu([
    "Track Ship Status",
    "Track Cargo Progress",
    "View Reports",
    "Request Cargo Transport"
  ]);
}

if (role === "broker") {
  loadMenu([
    "Match Ship with Cargo",
    "Calculate Brokerage",
    "Confirm Contract",
    "Update Records"
  ]);
}

function logout() {
  sessionStorage.clear();
  window.location.href = "/index.html";
}
