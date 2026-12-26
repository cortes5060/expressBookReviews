// Referencia didáctica: usuarios de prueba en memoria (no producción).
const express = require('express');
const jwt = require('jsonwebtoken');
const { randomBytes, scryptSync, timingSafeEqual } = require('node:crypto');
const books = require('./booksdb.js');
const registered = express.Router();
const users = [];

const isValid = username => typeof username === 'string' &&
  /^[A-Za-z0-9_-]{3,40}$/.test(username) && !users.some(u => u.username === username);

function registerUser(username, password) {
  const salt = randomBytes(16).toString('hex');
  const hash = scryptSync(password, salt, 64).toString('hex');
  users.push({ username, salt, hash });
}

function authenticatedUser(username, password) {
  const user = users.find(u => u.username === username);
  if (!user || typeof password !== 'string' || password.length > 128) return false;
  return timingSafeEqual(Buffer.from(user.hash, 'hex'), scryptSync(password, user.salt, 64));
}

registered.post('/login', (req, res) => {
  const { username, password } = req.body || {};
  if (!authenticatedUser(username, password)) {
    return res.status(401).json({ message: 'Invalid username or password' });
  }
  req.session.regenerate(error => {
    if (error) return res.status(500).json({ message: 'Could not create session' });
    req.session.token = jwt.sign({}, req.app.locals.jwtSecret, { subject: username, expiresIn: '1h' });
    res.status(200).json({ message: 'Login successful' });
  });
});

registered.put('/auth/review/:isbn', (req, res) => {
  const { isbn } = req.params;
  const review = req.body?.review ?? req.query.review;
  if (!Object.hasOwn(books, isbn)) return res.status(404).json({ message: 'Book not found' });
  if (typeof review !== 'string' || !review.trim() || review.length > 2000) {
    return res.status(400).json({ message: 'A valid review is required' });
  }
  // Solo se modifica la reseña asociada al usuario autenticado.
  Object.defineProperty(books[isbn].reviews, req.user, {
    value: review.trim(), writable: true, enumerable: true, configurable: true
  });
  return res.status(200).json({ message: 'Review saved', reviews: books[isbn].reviews });
});

registered.delete('/auth/review/:isbn', (req, res) => {
  const { isbn } = req.params;
  if (!Object.hasOwn(books, isbn)) return res.status(404).json({ message: 'Book not found' });
  const reviews = books[isbn].reviews;
  if (!Object.hasOwn(reviews, req.user)) return res.status(404).json({ message: 'Your review was not found' });
  delete reviews[req.user];
  return res.status(200).json({ message: 'Review deleted', reviews });
});

module.exports = { authenticated: registered, isValid, users, registerUser };
