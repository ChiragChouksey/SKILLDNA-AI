// Frontend-only demo accounts stored in localStorage. Not real authentication.
export type DemoUser = {
  name: string;
  email: string;
  password: string;
  createdAt: string;
};

const USERS_KEY = "skilldna-users-v1";

export const DEMO_ACCOUNT = {
  name: "Alex Morgan",
  email: "alex.morgan@demo.skilldna.local",
  password: "VeteranDemo!2026",
};

export function getUsers(): DemoUser[] {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function findUser(email: string): DemoUser | undefined {
  const normalized = email.trim().toLowerCase();
  if (normalized === DEMO_ACCOUNT.email)
    return { ...DEMO_ACCOUNT, createdAt: "demo" };
  return getUsers().find((u) => u.email.toLowerCase() === normalized);
}

export function validateEmail(email: string): string | null {
  if (!email.trim()) return "Email is required.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))
    return "Enter a valid email address (e.g. name@example.com).";
  return null;
}

export function validatePassword(password: string): string | null {
  if (!password) return "Password is required.";
  if (password.length < 8) return "Password must be at least 8 characters.";
  if (!/[a-zA-Z]/.test(password)) return "Password must contain at least one letter.";
  if (!/[0-9]/.test(password)) return "Password must contain at least one number.";
  return null;
}

export function validateName(name: string): string | null {
  if (!name.trim()) return "Full name is required.";
  if (name.trim().length < 2) return "Name must be at least 2 characters.";
  return null;
}

export function createUser(name: string, email: string, password: string): string | null {
  const error =
    validateName(name) ||
    validateEmail(email) ||
    validatePassword(password) ||
    (findUser(email) ? "An account with this email already exists. Try logging in." : null);
  if (error) return error;
  const users = getUsers();
  users.push({
    name: name.trim(),
    email: email.trim().toLowerCase(),
    password,
    createdAt: new Date().toISOString(),
  });
  try {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  } catch {
    return "Your browser could not save the account. Please allow local storage.";
  }
  return null;
}
