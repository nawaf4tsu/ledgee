const express = require('express');
const bcrypt = require('bcrypt');
const router = express.Router();
const User = require('../models/User');

// POST /api/auth/signup
router.post('/signup', async (req, res) => {
  try {
    const { username, password, openingBalance } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password are required' });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }
    let startingBalance = 0;
    if (openingBalance !== undefined && openingBalance !== '') {
      startingBalance = Number(openingBalance);
      if (Number.isNaN(startingBalance)) {
        return res.status(400).json({ error: 'Opening balance must be a number' });
      }
    }

    const existing = await User.findOne({ username: username.toLowerCase().trim() });
    if (existing) {
      return res.status(409).json({ error: 'That username is already taken' });
    }

    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({ username: username.trim(), password: hashed, openingBalance: startingBalance });

    req.session.userId = user._id.toString();
    req.session.username = user.username;

    res.status(201).json({ username: user.username, openingBalance: user.openingBalance });
  } catch (err) {
    res.status(500).json({ error: 'Sign up failed', details: err.message });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password are required' });
    }

    const user = await User.findOne({ username: username.toLowerCase().trim() });
    if (!user) {
      return res.status(401).json({ error: 'Invalid username or password' });
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.status(401).json({ error: 'Invalid username or password' });
    }

    req.session.userId = user._id.toString();
    req.session.username = user.username;

    res.json({ username: user.username, openingBalance: user.openingBalance });
  } catch (err) {
    res.status(500).json({ error: 'Sign in failed', details: err.message });
  }
});

// POST /api/auth/logout
router.post('/logout', (req, res) => {
  req.session.destroy(() => {
    res.clearCookie('connect.sid');
    res.json({ ok: true });
  });
});

// GET /api/auth/me
router.get('/me', async (req, res) => {
  if (!req.session.userId) return res.json({ loggedIn: false });
  const user = await User.findById(req.session.userId);
  if (!user) return res.json({ loggedIn: false });
  res.json({ loggedIn: true, username: user.username, openingBalance: user.openingBalance });
});

module.exports = router;
