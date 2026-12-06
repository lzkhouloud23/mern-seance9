import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { randomUUID } from 'node:crypto';
import { JWT_SECRET } from '../middleware/authMiddleware.js';

const router = express.Router();
const users = [{
  id: 'u1',
  name: 'Khouloud',
  email: 'khouloud@polytecsousse.tn',
  passwordHash: bcrypt.hashSync('mern2026', 10),
  role: 'author'
}];

function publicUser(user) {
  return { id: user.id, name: user.name, email: user.email, role: user.role };
}

function issueToken(user) {
  return jwt.sign({ id: user.id, name: user.name, role: user.role }, JWT_SECRET, { expiresIn: '2h' });
}

router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const user = users.find((item) => item.email === email);
  if (!user || !(await bcrypt.compare(password || '', user.passwordHash))) {
    return res.status(401).json({ message: 'Invalid email or password.' });
  }
  return res.status(200).json({ token: issueToken(user), user: publicUser(user) });
});

router.post('/register', async (req, res) => {
  const { name, email, password } = req.body;
  if (!name?.trim() || !email?.trim() || !password || password.length < 6) {
    return res.status(400).json({ message: 'Name, email, and a password of at least 6 characters are required.' });
  }
  if (users.some((item) => item.email === email.trim().toLowerCase())) {
    return res.status(409).json({ message: 'An account with this email already exists.' });
  }
  const user = {
    id: randomUUID(),
    name: name.trim(),
    email: email.trim().toLowerCase(),
    passwordHash: await bcrypt.hash(password, 10),
    role: 'author'
  };
  users.push(user);
  return res.status(201).json({ token: issueToken(user), user: publicUser(user) });
});

export default router;
