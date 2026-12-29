import { randomUUID } from 'node:crypto';
import { Router } from 'express';
import { requireUser } from '../auth.js';
import { hasText, stop } from '../check.js';

// Passwords are plain text because every account here is made up. A real server must hash them.

const cleanEmail = (email) => String(email).trim().toLowerCase();

// What the app may see: everything except the password.
const publicUser = ({ password, ...user }) => user;

function checkPassword(password) {
  if (!hasText(password) || password.length < 8) stop(422, 'Use at least 8 characters for the password');
}

export function authRoutes(store) {
  const router = Router();
  const findByEmail = (email) => store.data.users.find((u) => u.email === cleanEmail(email));

  // GUESS: field names of the real login call
  router.post('/login', (req, res) => {
    const { email, password } = req.body ?? {};
    const user = findByEmail(email);
    if (!user || user.password !== password) stop(401, 'Wrong email or password');

    const token = randomUUID();
    store.data.tokens[token] = user.id;
    store.save();
    res.json({ token, user: publicUser(user) });
  });

  router.get('/user', requireUser(store), (req, res) => res.json(publicUser(req.user)));

  // GUESS: the next three paths are invented.
  router.post('/sign-up', (req, res) => {
    const { company, name, email, mobile, password } = req.body ?? {};
    if (![company, name, mobile].every(hasText)) stop(422, 'Fill in every field');
    if (!/^\S+@\S+\.\S+$/.test(cleanEmail(email))) stop(422, 'Enter a valid email');
    checkPassword(password);
    if (findByEmail(email)) stop(422, 'This email already has an account');

    const { users } = store.data;
    const id = Math.max(...users.map((u) => u.id)) + 1;
    users.push({ id, company, name, email: cleanEmail(email), mobile, password, roles: ['customer'] });
    store.save();
    res.json({ message: 'Account created' });
  });

  // No email is really sent. The answer is the same for unknown emails, so nobody can test which exist.
  router.post('/forgot-password', (req, res) => {
    res.json({ message: 'If this email has an account, we sent a reset link.' });
  });

  router.post('/change-password', requireUser(store), (req, res) => {
    const { current_password, new_password } = req.body ?? {};
    if (current_password !== req.user.password) stop(422, 'Your current password is wrong');
    checkPassword(new_password);
    req.user.password = new_password;
    store.save();
    res.json({ message: 'Password changed' });
  });

  return router;
}
