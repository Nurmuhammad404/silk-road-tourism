import { AppError } from './app-error.js';
import { readJson, writeJson, removeKey } from './storage.js';

const USERS_KEY = 'tb.users';
const SESSION_KEY = 'tb.session';

const USERNAME_RE = /^[\w.-]{3,20}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^\+?\d[\d\s()-]{8,16}\d$/;

export const isValidUsername = (value) => USERNAME_RE.test(String(value ?? '').trim());
export const isValidEmail = (value) => EMAIL_RE.test(String(value ?? '').trim());
export const isValidPhone = (value) => PHONE_RE.test(String(value ?? '').trim());
export const isValidPassword = (value) => /^(?=.*[A-Za-z])(?=.*\d).{6,}$/.test(String(value ?? ''));

/**
 * Salted 53-bit string hash (cyrb53). DEMO ONLY: real apps must hash on a server
 * with bcrypt/argon2 – a front-end-only project cannot store secrets safely.
 */
export function hashPassword(password, salt) {
  let h1 = 0xdeadbeef ^ salt.length;
  let h2 = 0x41c6ce57 ^ salt.length;
  const input = `${salt}:${password}`;
  for (let i = 0; i < input.length; i += 1) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16);
}

export function createSalt() {
  return Math.random().toString(36).slice(2, 10);
}

/** Returns {field: translationKey} – empty object means valid. */
export function validateRegistration({ username, email, phone, password }) {
  const errors = {};
  if (!isValidUsername(username)) errors.username = 'v.username';
  if (!isValidEmail(email)) errors.email = 'v.email';
  if (!isValidPhone(phone)) errors.phone = 'v.phone';
  if (!isValidPassword(password)) errors.password = 'v.password';
  return errors;
}

export function validateLogin({ identifier, password }) {
  const errors = {};
  if (!String(identifier ?? '').trim()) errors.identifier = 'v.required';
  if (!password) errors.password = 'v.required';
  return errors;
}

export const getUsers = () => readJson(USERS_KEY, []);

export function toPublicUser(user) {
  const { id, username, email, phone } = user;
  return { id, username, email, phone };
}

export function getCurrentUser() {
  const id = readJson(SESSION_KEY);
  const user = getUsers().find((item) => item.id === id);
  return user ? toPublicUser(user) : null;
}

export function registerUser(data) {
  const errors = validateRegistration(data);
  if (Object.keys(errors).length) throw new AppError('Invalid registration data', { code: 'validation', details: errors });
  const username = data.username.trim();
  const email = data.email.trim().toLowerCase();
  const users = getUsers();
  if (users.some((u) => u.username.toLowerCase() === username.toLowerCase() || u.email === email)) {
    throw new AppError('User exists', { code: 'exists', details: { username: 'v.exists' } });
  }
  const salt = createSalt();
  const user = {
    id: `u${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
    username,
    email,
    phone: data.phone.trim(),
    salt,
    hash: hashPassword(data.password, salt),
  };
  writeJson(USERS_KEY, [...users, user]);
  writeJson(SESSION_KEY, user.id);
  return toPublicUser(user);
}

export function loginUser({ identifier, password }) {
  const errors = validateLogin({ identifier, password });
  if (Object.keys(errors).length) throw new AppError('Invalid login data', { code: 'validation', details: errors });
  const key = identifier.trim().toLowerCase();
  const user = getUsers().find((u) => u.username.toLowerCase() === key || u.email === key);
  if (!user || user.hash !== hashPassword(password, user.salt)) {
    throw new AppError('Wrong credentials', { code: 'invalidLogin', details: { password: 'v.invalidLogin' } });
  }
  writeJson(SESSION_KEY, user.id);
  return toPublicUser(user);
}

export function logout() {
  removeKey(SESSION_KEY);
}
