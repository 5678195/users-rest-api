const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'users.json');

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Helper Function 1: File se data parhna
function readUsers() {
    // Agar file abhi tak nahi bani, toh default data ke saath bana dein
    if (!fs.existsSync(DATA_FILE)) {
        const defaultData = [
            { id: 1, name: "Ali", city: "Islamabad" },
            { id: 2, name: "Sara", city: "Lahore" }
        ];
        fs.writeFileSync(DATA_FILE, JSON.stringify(defaultData, null, 2));
        return defaultData;
    }
    const rawData = fs.readFileSync(DATA_FILE, 'utf-8');
    return JSON.parse(rawData);
}

// Helper Function 2: File mein naya data save karna
function saveUsers(users) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(users, null, 2));
}

// 1. GET: File se tamam users lana
app.get('/users', (req, res) => {
    const users = readUsers();
    res.status(200).json(users);
});

// 2. POST: Naya user add kar ke file mein save karna
app.post('/users', (req, res) => {
    const { name, city } = req.body;

    if (!name || !city || name.trim() === "" || city.trim() === "") {
        return res.status(400).json({ error: "Name aur City dono likhna zaroori hai!" });
    }

    const users = readUsers();
    const newUser = {
        id: Date.now(), // Unique ID ke liye current time
        name: name.trim(),
        city: city.trim()
    };

    users.push(newUser);
    saveUsers(users); // File mein save ho gaya!

    res.status(201).json(newUser);
});

// 3. DELETE: User delete kar ke file update karna
// PUT: User update kar ke file mein save karna
app.put('/users/:id', (req, res) => {
    const userId = parseInt(req.params.id);
    const { name, city } = req.body;

    if (!name || !city || name.trim() === "" || city.trim() === "") {
        return res.status(400).json({ error: "Name aur City dono likhna zaroori hai!" });
    }

    let users = readUsers();
    const index = users.findIndex(u => u.id === userId);

    if (index === -1) return res.status(404).json({ error: "User nahi mila" });

    users[index].name = name.trim();
    users[index].city = city.trim();
    saveUsers(users);

    res.status(200).json(users[index]);
});


app.listen(PORT, () => {
    console.log(`Server chal raha hai: http://localhost:${PORT}`);
});
