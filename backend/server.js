const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Set up fallback mechanism for MERN
let isDbConnected = false;
mongoose.connect('mongodb://127.0.0.1:27017/dailymood', {
    useNewUrlParser: true,
    useUnifiedTopology: true,
}).then(() => {
    console.log('Connected to MongoDB');
    isDbConnected = true;
}).catch((err) => {
    console.log('MongoDB connection failed. Running with in-memory stores.');
});

// Models and In-Memory Stores
const inMemoryUsers = new Set();
const UserSchema = new mongoose.Schema({
    username: { type: String, unique: true }
});

let User;
try {
    User = mongoose.model('User');
} catch {
    User = mongoose.model('User', UserSchema);
}

// Seed data
const quotes = {
    happy: [
        "Keep radiating that beautiful energy!",
        "Your joy is contagious. Share it with the world!",
        "Today is a great day to have a great day."
    ],
    sad: [
        "It's okay to not be okay. Take your time.",
        "Tough times never last, but tough people do.",
        "Breathe. You have survived 100% of your bad days."
    ],
    tired: [
        "Rest is not a reward, it's a necessity.",
        "Take a deep breath. You're doing enough.",
        "Give yourself permission to pause."
    ],
    anxious: [
        "You are safe. This feeling will pass.",
        "Focus on what you can control, let go of the rest.",
        "One step at a time. That's all you need to do."
    ]
};

// Check username endpoint (returns available: true if NO user exists)
app.get('/api/check-username', async (req, res) => {
    const { username } = req.query;
    if (!username) return res.json({ available: false });

    const formattedUsername = username.trim().toLowerCase();

    if (isDbConnected) {
        try {
            const user = await User.findOne({ username: formattedUsername });
            return res.json({ available: !user });
        } catch {
            return res.json({ available: false });
        }
    } else {
        return res.json({ available: !inMemoryUsers.has(formattedUsername) });
    }
});

// Register endpoint
app.post('/api/register', async (req, res) => {
    const { username } = req.body;
    if (!username) return res.status(400).json({ error: 'Username required' });

    const formattedUsername = username.trim().toLowerCase();

    if (isDbConnected) {
        try {
            let user = await User.findOne({ username: formattedUsername });
            if (user) return res.status(400).json({ error: 'Username taken' });

            user = new User({ username: formattedUsername });
            await user.save();
            return res.json({ success: true, username: user.username });
        } catch (err) {
            return res.status(500).json({ error: 'Database Error' });
        }
    } else {
        if (inMemoryUsers.has(formattedUsername)) {
            return res.status(400).json({ error: 'Username taken' });
        }
        inMemoryUsers.add(formattedUsername);
        return res.json({ success: true, username: formattedUsername });
    }
});

// Login endpoint
app.post('/api/login', async (req, res) => {
    const { username } = req.body;
    if (!username) return res.status(400).json({ error: 'Username required' });

    const formattedUsername = username.trim().toLowerCase();

    if (isDbConnected) {
        try {
            let user = await User.findOne({ username: formattedUsername });
            if (!user) return res.status(404).json({ error: 'Username not found' });
            return res.json({ success: true, username: user.username });
        } catch (err) {
            return res.status(500).json({ error: 'Database Error' });
        }
    } else {
        if (!inMemoryUsers.has(formattedUsername)) {
            return res.status(404).json({ error: 'Username not found' });
        }
        return res.json({ success: true, username: formattedUsername });
    }
});

// Message endpoint
app.get('/api/message', (req, res) => {
    const { mood } = req.query;
    if (!mood || !quotes[mood]) {
        return res.status(400).json({ error: 'Valid mood is required.' });
    }

    const moodQuotes = quotes[mood];
    const randomMsg = moodQuotes[Math.floor(Math.random() * moodQuotes.length)];

    res.json({ message: randomMsg, mood });
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
