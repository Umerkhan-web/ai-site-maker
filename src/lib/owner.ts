// src/lib/owner.ts  (client-side only)
const KEY = "owner_email";

export function setOwner(email: string | null) {
  if (email) localStorage.setItem(KEY, email.toLowerCase());
  else localStorage.removeItem(KEY);
}

export function getOwner(): string {
  // default namespace for guests
  return (typeof window !== "undefined" && localStorage.getItem(KEY)) || "anon";
}

export function clearOwner() {
  localStorage.removeItem(KEY);
}
