// Simple local JSON user store for dev
import { promises as fs } from "fs";
import path from "path";
import bcrypt from "bcryptjs";

export type UserRec = { email: string; passHash: string; createdAt: number };

const DATA_DIR = path.join(process.cwd(), ".data");
const USERS_JSON = path.join(DATA_DIR, "users.json");

async function ensureStore() {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    try { await fs.access(USERS_JSON); }
    catch { await fs.writeFile(USERS_JSON, JSON.stringify([])); }
  } catch {}
}

async function readAll(): Promise<UserRec[]> {
  await ensureStore();
  const raw = await fs.readFile(USERS_JSON, "utf8");
  try { return JSON.parse(raw) as UserRec[]; } catch { return []; }
}

async function writeAll(users: UserRec[]) {
  await ensureStore();
  await fs.writeFile(USERS_JSON, JSON.stringify(users, null, 2));
}

export async function findUser(email: string) {
  const users = await readAll();
  return users.find(u => u.email.toLowerCase() === email.toLowerCase()) || null;
}

export async function createUser(email: string, password: string) {
  const exists = await findUser(email);
  if (exists) throw new Error("User already exists");
  const passHash = await bcrypt.hash(password, 10);
  const rec: UserRec = { email, passHash, createdAt: Date.now() };
  const users = await readAll();
  users.push(rec);
  await writeAll(users);
  return rec;
}

export async function verifyUser(email: string, password: string) {
  const u = await findUser(email);
  if (!u) return false;
  return bcrypt.compare(password, u.passHash);
}
