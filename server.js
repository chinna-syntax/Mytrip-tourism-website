const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

// Helpers
const readJsonFile = (filename) => {
    try {
        const data = fs.readFileSync(path.join(__dirname, 'data', filename), 'utf8');
        return JSON.parse(data);
    } catch (e) {
        return [];
    }
};

const writeJsonFile = (filename, content) => {
    fs.writeFileSync(path.join(__dirname, 'data', filename), JSON.stringify(content, null, 2), 'utf8');
};

// --- AUTH ROUTES ---
app.post('/api/signup', (req, res) => {
    const { name, email, password } = req.body;
    if (!name || !email || !password) return res.status(400).json({ error: 'All fields required' });

    let users = readJsonFile('users.json');
    if (users.find(u => u.email === email)) {
        return res.status(400).json({ error: 'Email already exists' });
    }

    const newUser = { id: Date.now(), name, email, password };
    users.push(newUser);
    writeJsonFile('users.json', users);

    res.json({ message: 'User created successfully' });
});

app.post('/api/login', (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'All fields required' });

    let users = readJsonFile('users.json');
    const user = users.find(u => u.email === email && u.password === password);

    if (user) {
        res.json({ message: 'Login successful', user: { name: user.name, email: user.email } });
    } else {
        res.status(401).json({ error: 'Invalid credentials' });
    }
});

// --- SEARCH ROUTES ---
app.get('/api/search', (req, res) => {
    const { from, to } = req.query;
    if (!from || !to) return res.status(400).json({ error: 'from and to are required' });

    const transport = readJsonFile('transport.json');
    const hotels = readJsonFile('hotels.json');

    // Case insensitive match
    const matchingTransports = transport.filter(f => f.from.toLowerCase() === from.trim().toLowerCase() && f.to.toLowerCase() === to.trim().toLowerCase());
    const matchingHotels = hotels.filter(h => h.city.toLowerCase() === to.trim().toLowerCase());

    res.json({
        transports: matchingTransports,
        hotels: matchingHotels
    });
});

app.get('/api/hotels', (req, res) => {
    res.json(readJsonFile('hotels.json'));
});

app.get('/api/transport', (req, res) => {
    res.json(readJsonFile('transport.json'));
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
