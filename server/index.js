// SkillDNA AI — demo backend API
// Express + SQLite (node:sqlite) + JWT httpOnly cookie auth.
// Demo-grade security: hashed passwords, input validation, rate limiting.
// NOT production-hardened — do not expose real user data.
import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import cookieParser from "cookie-parser";
import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = process.env.API_PORT || 3001;
const JWT_SECRET = process.env.JWT_SECRET || "skilldna-demo-secret-change-in-production";
const COOKIE_SECURE = process.env.COOKIE_SECURE === "true";
const DB_PATH = process.env.DB_PATH || path.join(__dirname, "data", "skilldna.db");

mkdirSync(path.dirname(DB_PATH), { recursive: true });
const db = new DatabaseSync(DB_PATH);
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    pass_hash TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS states (
    user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    data TEXT NOT NULL,
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
`);

// Seed the built-in demo account so the documented credentials keep working.
const DEMO_EMAIL = "alex.morgan@demo.skilldna.local";
const DEMO_PASSWORD = "VeteranDemo!2026";
const demoExists = db.prepare("SELECT id FROM users WHERE email = ?").get(DEMO_EMAIL);
if (!demoExists) {
  db.prepare("INSERT INTO users (name, email, pass_hash) VALUES (?, ?, ?)").run(
    "Alex Morgan",
    DEMO_EMAIL,
    bcrypt.hashSync(DEMO_PASSWORD, 10),
  );
}

const app = express();
app.disable("x-powered-by");
app.use(express.json({ limit: "256kb" }));
app.use(cookieParser());

// Minimal security headers
app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "same-origin");
  next();
});

// Simple in-memory rate limiter for auth endpoints
const hits = new Map();
function rateLimit(max, windowMs) {
  return (req, res, next) => {
    const key = req.ip + req.path;
    const now = Date.now();
    const arr = (hits.get(key) || []).filter((t) => now - t < windowMs);
    if (arr.length >= max) {
      res.status(429).json({ error: "Too many attempts. Please wait a moment and try again." });
      return;
    }
    arr.push(now);
    hits.set(key, arr);
    next();
  };
}
setInterval(() => {
  const now = Date.now();
  for (const [k, arr] of hits) {
    const kept = arr.filter((t) => now - t < 15 * 60 * 1000);
    if (kept.length) hits.set(k, kept);
    else hits.delete(k);
  }
}, 5 * 60 * 1000).unref();

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const validEmail = (e) => typeof e === "string" && EMAIL_RE.test(e.trim());
const validPassword = (p) =>
  typeof p === "string" && p.length >= 8 && /[a-zA-Z]/.test(p) && /[0-9]/.test(p);
const validName = (n) => typeof n === "string" && n.trim().length >= 2 && n.trim().length <= 80;

function signToken(userId) {
  return jwt.sign({ sub: userId }, JWT_SECRET, { expiresIn: "7d" });
}
function setAuthCookie(res, userId) {
  res.cookie("skilldna_token", signToken(userId), {
    httpOnly: true,
    sameSite: "lax",
    secure: COOKIE_SECURE,
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: "/",
  });
}
function publicUser(row) {
  return { id: row.id, name: row.name, email: row.email, createdAt: row.created_at };
}
function requireAuth(req, res, next) {
  try {
    const payload = jwt.verify(req.cookies?.skilldna_token || "", JWT_SECRET);
    const user = db.prepare("SELECT * FROM users WHERE id = ?").get(payload.sub);
    if (!user) throw new Error("no user");
    req.user = user;
    next();
  } catch {
    res.status(401).json({ error: "Please log in to continue." });
  }
}

app.post("/api/auth/register", rateLimit(10, 15 * 60 * 1000), (req, res) => {
  const { name, email, password } = req.body || {};
  if (!validName(name)) return res.status(400).json({ error: "Enter a valid name (2–80 characters)." });
  if (!validEmail(email)) return res.status(400).json({ error: "Enter a valid email address." });
  if (!validPassword(password))
    return res.status(400).json({ error: "Password must be at least 8 characters with a letter and a number." });
  const normalized = email.trim().toLowerCase();
  const exists = db.prepare("SELECT id FROM users WHERE email = ?").get(normalized);
  if (exists) return res.status(409).json({ error: "An account with this email already exists. Try logging in." });
  const info = db
    .prepare("INSERT INTO users (name, email, pass_hash) VALUES (?, ?, ?)")
    .run(name.trim(), normalized, bcrypt.hashSync(password, 10));
  const user = db.prepare("SELECT * FROM users WHERE id = ?").get(info.lastInsertRowid);
  setAuthCookie(res, user.id);
  res.status(201).json({ user: publicUser(user) });
});

app.post("/api/auth/login", rateLimit(10, 15 * 60 * 1000), (req, res) => {
  const { email, password } = req.body || {};
  if (!validEmail(email) || typeof password !== "string" || !password)
    return res.status(400).json({ error: "Enter your email and password." });
  const user = db.prepare("SELECT * FROM users WHERE email = ?").get(email.trim().toLowerCase());
  if (!user || !bcrypt.compareSync(password, user.pass_hash))
    return res.status(401).json({ error: "Incorrect email or password." });
  setAuthCookie(res, user.id);
  res.json({ user: publicUser(user) });
});

app.post("/api/auth/logout", (req, res) => {
  res.clearCookie("skilldna_token", { path: "/" });
  res.json({ ok: true });
});

app.get("/api/auth/me", requireAuth, (req, res) => {
  res.json({ user: publicUser(req.user) });
});

app.get("/api/state", requireAuth, (req, res) => {
  const row = db.prepare("SELECT data FROM states WHERE user_id = ?").get(req.user.id);
  res.json({ data: row ? JSON.parse(row.data) : null });
});

app.put("/api/state", requireAuth, (req, res) => {
  const { data } = req.body || {};
  if (!data || typeof data !== "object" || Array.isArray(data))
    return res.status(400).json({ error: "Invalid state payload." });
  const serialized = JSON.stringify(data);
  if (serialized.length > 900_000) return res.status(413).json({ error: "State payload too large." });
  db.prepare(
    `INSERT INTO states (user_id, data, updated_at) VALUES (?, ?, datetime('now'))
     ON CONFLICT(user_id) DO UPDATE SET data = excluded.data, updated_at = datetime('now')`,
  ).run(req.user.id, serialized);
  res.json({ ok: true });
});

app.get("/api/health", (req, res) => res.json({ ok: true, service: "skilldna-api" }));

app.use((req, res) => res.status(404).json({ error: "Not found." }));
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: "Something went wrong on the server." });
});

app.listen(PORT, () => {
  console.log(`SkillDNA API listening on http://localhost:${PORT}`);
});
