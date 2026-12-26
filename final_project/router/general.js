// Referencia didáctica: rutas públicas y ejemplos de Axios.
const express = require('express');
const axios = require('axios');
const books = require('./booksdb.js');
const { isValid, registerUser } = require('./auth_users.js');
const publicUsers = express.Router();

publicUsers.post('/register', (req, res) => {
  const { username, password } = req.body || {};
  if (!isValid(username) || typeof password !== 'string' || password.length < 8 || password.length > 128) {
    return res.status(400).json({ message: 'Invalid or previously registered username, or invalid password' });
  }
  registerUser(username, password);
  return res.status(201).json({ message: 'User successfully registered' });
});
publicUsers.get('/', (_req, res) => res.json(books));
publicUsers.get('/isbn/:isbn', (req, res) => {
  const { isbn } = req.params;
  return Object.hasOwn(books, isbn)
    ? res.json(books[isbn])
    : res.status(404).json({ message: 'Book not found' });
});
const search = (field, value) => Object.fromEntries(
  Object.entries(books).filter(([, book]) =>
    book[field].toLowerCase() === value.toLowerCase())
);
publicUsers.get('/author/:author', (req, res) => res.json(search('author', req.params.author)));
publicUsers.get('/title/:title', (req, res) => res.json(search('title', req.params.title)));
publicUsers.get('/review/:isbn', (req, res) => {
  const { isbn } = req.params;
  return Object.hasOwn(books, isbn)
    ? res.json(books[isbn].reviews)
    : res.status(404).json({ message: 'Book not found' });
});

// Estos clientes llaman al servidor, no acceden directamente al catálogo.
// Callback de estilo Node: primer argumento error, segundo resultado.
const api = axios.create({ baseURL: process.env.BOOK_API_URL || 'http://127.0.0.1:5000', timeout: 5000 });
function fetchAllBooks(callback) {
  api.get('/').then(response => callback(null, response.data), error => callback(error));
}
const fetchByISBN = isbn => api.get('/isbn/' + encodeURIComponent(isbn)).then(r => r.data);
async function fetchByAuthor(author) {
  const response = await api.get('/author/' + encodeURIComponent(author));
  return response.data;
}
async function fetchByTitle(title) {
  const response = await api.get('/title/' + encodeURIComponent(title));
  return response.data;
}
module.exports = { general: publicUsers, fetchAllBooks, fetchByISBN, fetchByAuthor, fetchByTitle };
