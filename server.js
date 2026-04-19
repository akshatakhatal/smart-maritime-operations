const express = require('express');
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = 5100;

/* ---------------- Middleware ---------------- */

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true })); // ✅ Needed for form POST

/* ---------------- Static Files ---------------- */
app.use(express.static(path.join(__dirname, 'public'), {
  index: false
}));

/* ---------------- Temporary User Storage ---------------- */
let users = [];

/* ---------------- API ROUTES ---------------- */

/* Register */
app.post('/api/register', (req, res) => {

  const { name, email, username, password, role } = req.body;

  if (!name || !email || !username || !password || !role) {
    return res.status(400).json({ message: "Fill all fields" });
  }

  if (users.find(u => u.username === username)) {
    return res.status(400).json({ message: "Username already exists" });
  }

  users.push({ name, email, username, password, role });

  console.log("Registered Users:", users);

  res.json({ message: "Registration Successful" });
});


/* User Login */
app.post('/api/login', (req, res) => {

  const { username, password, role } = req.body;

  const user = users.find(u =>
    u.username === username &&
    u.password === password &&
    u.role === role
  );

  if (!user) {
    return res.status(401).json({ message: "Invalid Credentials or Role" });
  }

  res.json({
    message: "Login Successful",
    role: user.role
  });
});


/* ---------------- ADMIN LOGIN ---------------- */

/* API Admin Login (For JS Fetch if used) */
app.post('/api/admin-login', (req, res) => {

  const { username, password } = req.body;

  if (username === "admin" && password === "admin123") {
    return res.json({ success: true });
  }

  res.status(401).json({ message: "Invalid Admin Credentials" });
});


/* ✅ FIXED: Form Admin Login (From secret_admin_login.html) */
app.post('/admin_dashboard', (req, res) => {

  const { username, password } = req.body;

  if (username === "admin" && password === "admin123") {
    return res.sendFile(path.join(__dirname, 'public', 'admin_dashboard.html'));
  }

  res.send(`
    <h2 style="color:red;text-align:center;margin-top:50px;">
      Invalid Admin Credentials
    </h2>
    <div style="text-align:center;">
      <a href="/secret_admin_login">Go Back</a>
    </div>
  `);
});


/* ---------------- PAGE ROUTES ---------------- */

/* Landing Page */
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'maritime_index.html'));
});

/* User Login Page */
app.get('/login', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

/* Register Page */
app.get('/register', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'register.html'));
});

/* Secret Admin Login Page */
app.get('/secret_admin_login', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'secret_admin_login.html'));
});

/* Admin Dashboard */
app.get('/admin-dashboard', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'admin_dashboard.html'));
});

/* Role Dashboards */
app.get('/owner', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'ship_owner_dashboard.html'));
});

app.get('/broker', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'broker_dashboard.html'));
});

app.get('/client', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'client_dashboard.html'));
});


/* ---------------- Server Test ---------------- */
app.get('/ping', (req, res) => {
  res.send("Server OK 🚀");
});


/* ---------------- 404 Handler ---------------- */
app.use((req, res) => {
  res.status(404).send("404 Page Not Found");
});


/* ---------------- Start Server ---------------- */
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
