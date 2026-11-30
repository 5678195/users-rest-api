const express = require('express');
const fs = require('fs');
const path = require('path');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'users.json');
const JWT_SECRET = "mera_super_secret_key_123"; // Token banane ki key

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Admin account (Login ke liye)
const ADMIN_USER = {
    username: "admin",
    passwordHash: bcrypt.hashSync("admin123", 10) // Password: admin123
};

// Helper Functions (File Database)
function readUsers() {
    if (!fs.existsSync(DATA_FILE)) {
        const defaultData = [
            { id: 1, name: "Ali", city: "Islamabad" },
            { id: 2, name: "Sara", city: "Lahore" }
        ];
        fs.writeFileSync(DATA_FILE, JSON.stringify(defaultData, null, 2));
        return defaultData;
    }
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
}

function saveUsers(users) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(users, null, 2));
}

// Middleware: Check karega ke user ne valid Login Token bheja hai ya nahi
function verifyToken(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // "Bearer TOKEN"

    if (!token) return res.status(401).json({ error: "Login zaroori hai!" });

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) return res.status(403).json({ error: "Token expire ya galat hai!" });
        req.user = user;
        next();
    });
}

// 1. LOGIN ROUTE (POST /login)
app.post('/login', (req, res) => {
    const { username, password } = req.body;

    if (username !== ADMIN_USER.username || !bcrypt.compareSync(password, ADMIN_USER.passwordHash)) {
        return res.status(401).json({ error: "Username ya Password galat hai!" });
    }

    // 1 ghantay ke liye JWT Token banayein
    const token = jwt.sign({ username }, JWT_SECRET, { expiresIn: '1h' });
    res.json({ message: "Login kamyab!", token });
});

// 2. GET USERS + SEARCH (Public - bina login ke bhi dekh sakte hain)
app.get('/users', (req, res) => {
    let users = readUsers();
    const search = req.query.search; // URL se ?search=ali pakarna

    if (search) {
        const q = search.toLowerCase();
        users = users.filter(u => 
            u.name.toLowerCase().includes(q) || 
            u.city.toLowerCase().includes(q)
        );
    }
    res.json(users);
});

// 3. POST USER (Protected - sirf login user add kar sakta hai)
app.post('/users', verifyToken, (req, res) => {
    const { name, city } = req.body;
    if (!name || !city || !name.trim() || !city.trim()) {
        return res.status(400).json({ error: "Name aur City dono likhna zaroori hai!" });
    }

    const users = readUsers();
    const newUser = { id: Date.now(), name: name.trim(), city: city.trim() };
    users.push(newUser);
    saveUsers(users);

    res.status(201).json(newUser);
});

// 4. PUT USER (Protected)
app.put('/users/:id', verifyToken, (req, res) => {
    const userId = parseInt(req.params.id);
    const { name, city } = req.body;
    let users = readUsers();
    const index = users.findIndex(u => u.id === userId);

    if (index === -1) return res.status(404).json({ error: "User nahi mila" });

    users[index].name = name.trim();
    users[index].city = city.trim();
    saveUsers(users);
    res.json(users[index]);
});

// 5. DELETE USER (Protected)
app.delete('/users/:id', verifyToken, (req, res) => {
    const userId = parseInt(req.params.id);
    const updatedUsers = readUsers().filter(u => u.id !== userId);
    saveUsers(updatedUsers);
    res.json({ message: "User delete ho gaya" });
});

app.listen(PORT, () => {
    console.log(`Server chal raha hai: http://localhost:${PORT}`);
});
