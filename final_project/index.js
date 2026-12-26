// Referencia didáctica desarrollada con asistencia de IA.
const express = require('express');
const session = require('express-session');
const jwt = require('jsonwebtoken');
const { randomBytes } = require('node:crypto');
const customerRoutes = require('./router/auth_users.js').authenticated;
const generalRoutes = require('./router/general.js').general;

const app = express();
const secret = process.env.JWT_SECRET || randomBytes(32).toString('hex');
app.locals.jwtSecret = secret;
app.use(express.json());
app.use('/customer', session({
  secret: process.env.SESSION_SECRET || randomBytes(32).toString('hex'),
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: 'lax', maxAge: 3600000 }
}));

// El token se verifica en el servidor antes de permitir modificar reseñas.
app.use('/customer/auth', (req, res, next) => {
  const token = req.session?.token;
  if (!token) return res.status(401).json({ message: 'Login required' });
  try {
    req.user = jwt.verify(token, secret).sub;
    return next();
  } catch {
    return res.status(401).json({ message: 'Invalid or expired session' });
  }
});

app.use('/customer', customerRoutes);
app.use('/', generalRoutes);
const port = Number(process.env.PORT || 5000);
if (require.main === module) {
  app.listen(port, '127.0.0.1', () => console.log('Server is running on port ' + port));
}
module.exports = app;
