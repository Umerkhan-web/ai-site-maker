// src/lib/projects.ts
import { get, set, del, keys } from "idb-keyval";
import { getOwner } from "./owner";

// ---------- v1 (single page) ----------
const keyV1 = (name: string) => `u:${getOwner()}:proj:${name}`;

export async function saveProject(name: string, html: string) {
  if (!name.trim()) throw new Error("Project name required");
  await set(keyV1(name.trim()), html);
}

export async function loadProject(name: string) {
  const html = await get<string>(keyV1(name.trim()));
  return html || "";
}

export async function listProjects() {
  const ns = `u:${getOwner()}:proj:`;
  const ks = await keys();
  return ks
    .filter(k => typeof k === "string" && (k as string).startsWith(ns))
    .map(k => (k as string).slice(ns.length));
}

export async function deleteProject(name: string) {
  await del(keyV1(name.trim()));
}

// ---------- v2 (multi-page projects) ----------
export type ProjectV2 = {
  name: string;
  pages: Record<string, string>;
  owner?: string;        // filled automatically on save
  createdAt?: number;
  updatedAt?: number;
};

const keyV2 = (name: string) => `u:${getOwner()}:projv2:${name}`;

export async function saveProjectV2(p: ProjectV2) {
  const now = Date.now();
  const payload: ProjectV2 = {
    ...p,
    owner: getOwner(),
    createdAt: p.createdAt || now,
    updatedAt: now,
  };
  await set(keyV2(p.name.trim()), payload);
}

export async function loadProjectV2(name: string) {
  const pr = await get<ProjectV2>(keyV2(name.trim()));
  return pr || null;
}

export async function listProjectsV2() {
  const ns = `u:${getOwner()}:projv2:`;
  const ks = await keys();
  return ks
    .filter(k => typeof k === "string" && (k as string).startsWith(ns))
    .map(k => (k as string).slice(ns.length));
}

export async function deleteProjectV2(name: string) {
  await del(keyV2(name.trim()));
}

// Optional helper to migrate single-page -> project
export function singleToProject(name: string, html: string): ProjectV2 {
  return { name, pages: { Home: html }, owner: getOwner(), createdAt: Date.now(), updatedAt: Date.now() };
}
