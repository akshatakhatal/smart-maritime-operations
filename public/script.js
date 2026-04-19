function showRole(role) {
  let title = document.getElementById("roleTitle");
  let list = document.getElementById("features");
  list.innerHTML = "";

  if(role === "admin") {
    title.innerText = "Admin Dashboard";
    addItems([
      "Manage Users",
      "Add / Update Ship Details",
      "Manage Port Details",
      "View Cargo Records",
      "Generate Reports"
    ]);
  }
  else if(role === "owner") {
    title.innerText = "Ship Owner Dashboard";
    addItems([
      "Register Ships",
      "Update Ship Availability",
      "View Voyage & Earnings"
    ]);
  }
  else if(role === "charterer") {
    title.innerText = "Charterer Dashboard";
    addItems([
      "Select Ship",
      "Choose Ports",
      "Request Cargo Transport"
    ]);
  }
  else if(role === "client") {
    title.innerText = "Client Dashboard";
    addItems([
      "Track Ship Status",
      "Track Cargo Progress",
      "View Reports"
    ]);
  }
  else if(role === "broker") {
    title.innerText = "Broker Dashboard";
    addItems([
      "Match Ship with Cargo",
      "Calculate Brokerage",
      "Confirm Contract",
      "Update Records"
    ]);
  }
}

function addItems(items) {
  let list = document.getElementById("features");
  items.forEach(item => {
    let li = document.createElement("li");
    li.innerText = item;
    list.appendChild(li);
  });
}

function logout() {
  sessionStorage.clear();
  window.location.href = "/login";
}
