const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');
const { findUserByEmail, createUser, updateUser } = require('../models/User');

function createToken(userId) {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
}

async function signup(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({ success: false, errors: errors.array() });
    }

    const { name, email, password, avatar, firebaseToken } = req.body;
    const existing = await findUserByEmail(email);
    if (existing) {
      return res.status(409).json({ success: false, message: 'Email already registered' });
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const user = await createUser({
      name,
      email,
      password: hashedPassword,
      avatar,
      firebaseTokens: firebaseToken ? [firebaseToken] : [],
    });
    const token = createToken(user.id);

    res.status(201).json({ success: true, data: { user: { id: user.id, name: user.name, email: user.email, avatar: user.avatar, status: user.status }, token } });
  } catch (error) {
    console.error('Signup error:', error);
    const status = error.code === 8 ? 503 : 500;
    next({ status, message: error.message || 'Signup failed' });
  }
}

async function login(req, res, next) {
  try {
    const { email, password, firebaseToken } = req.body;
    const user = await findUserByEmail(email);
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    if (firebaseToken) {
      const firebaseTokens = Array.from(new Set([...(user.firebaseTokens || []), firebaseToken]));
      await updateUser(user.id, { firebaseTokens });
      user.firebaseTokens = firebaseTokens;
    }

    const token = createToken(user.id);
    res.json({ success: true, data: { user: { id: user.id, name: user.name, email: user.email, avatar: user.avatar, status: user.status, online: user.online }, token } });
  } catch (error) {
    console.error('Login error:', error);
    const status = error.code === 8 ? 503 : 500;
    next({ status, message: error.message || 'Login failed' });
  }
}

async function getProfile(req, res) {
  const user = req.user;
  res.json({ success: true, data: user });
}

module.exports = { signup, login, getProfile };
