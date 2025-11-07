"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { saveProject, loadProject, listProjects } from "@/lib/projects";
import {
  saveProjectV2,
  loadProjectV2,
  listProjectsV2,
} from "@/lib/projects";

import { setOwner } from "@/lib/owner";
import Modal from "@/components/modal";

type StylePreset = "minimal" | "gradient" | "glass" | "neumorph";
type Theme = "dark" | "light";

const DEFAULT_HTML =
  "<div class='p-8 text-gray-500'>Generated HTML will appear here.</div>";

export default function Home() {
  const router = useRouter();

  // Controls
  const [prompt, setPrompt] = useState(
    "Elegant landing page for an AI SaaS startup."
  );
  const [theme, setTheme] = useState<Theme>("dark");
  const [preset, setPreset] = useState<StylePreset>("gradient");
  const [projectName, setProjectName] = useState("My Project");

  // Multi-page state
  const [pages, setPages] = useState<Record<string, string>>({
    Home: DEFAULT_HTML,
  });
  const [current, setCurrent] = useState<string>("Home");

  const html = pages[current] ?? DEFAULT_HTML;
  const [loading, setLoading] = useState(false);

  // Load modal
  const [loadOpen, setLoadOpen] = useState(false);

  // Sync owner namespace from cookie session on mount
  useEffect(() => {
    (async () => {
      try {
        const r = await fetch("/api/auth/me");
        const d = await r.json();
        setOwner(d?.user?.email || null);
      } catch {
        setOwner(null);
      }
    })();
  }, []);

  // ---- Page tab helpers ----
  function addPage() {
    const name = window.prompt("New page name (e.g., About, Pricing):");
    if (!name) return;
    const clean = name.trim();
    if (!clean) return;
    if (pages[clean]) {
      alert("A page with that name already exists.");
      return;
    }
    setPages((prev) => ({ ...prev, [clean]: DEFAULT_HTML }));
    setCurrent(clean);
  }

  function renamePage(oldName: string) {
    const name = window.prompt(`Rename "${oldName}" to:`, oldName);
    if (!name) return;
    const clean = name.trim();
    if (!clean) return;
    if (pages[clean] && clean !== oldName) {
      alert("A page with that name already exists.");
      return;
    }
    setPages((prev) => {
      const copy = { ...prev };
      const val = copy[oldName];
      delete copy[oldName];
      copy[clean] = val ?? DEFAULT_HTML;
      return copy;
    });
    if (current === oldName) setCurrent(clean);
  }

  function deletePage(name: string) {
    if (Object.keys(pages).length === 1)
      return alert("Keep at least one page.");
    if (!confirm(`Delete page "${name}"?`)) return;
    setPages((prev) => {
      const copy = { ...prev };
      delete copy[name];
      return copy;
    });
    if (current === name) {
      const first = Object.keys(pages).find((p) => p !== name) || "Home";
      setCurrent(first);
    }
  }

  // ---- Legacy single-page load into current tab (still used via modal) ----
  async function loadExisting() {
    const names = await listProjects();
    if (names.length === 0)
      return alert("No saved single-page projects yet.");
    const name = window.prompt(
      `Type a project name to load into CURRENT page:\n${names.join(", ")}`
    );
    if (!name) return;
    const h = await loadProject(name);
    if (!h) return alert("Not found.");
    setPages((prev) => ({ ...prev, [current]: h }));
    localStorage.setItem("generated_html", h);
  }

  // ---- Generate for CURRENT page ----
  async function handleGenerate(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, theme, preset }),
      });
      const data = await res.json();
      if (data.ok) {
        setPages((prev) => ({ ...prev, [current]: data.html }));
        localStorage.setItem("generated_html", data.html);
      } else {
        alert(data.error || "Failed");
      }
    } catch (err: any) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  }

  // ---- Save/Load full multi-page project (v2) ----
  async function saveAllPages() {
    const name = window.prompt("Project name:", projectName) || projectName;
    setProjectName(name);
    await saveProjectV2({
      name,
      pages,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });
    alert("Project saved (all pages)!");
  }

  async function loadWholeProject() {
    const names = await listProjectsV2();
    if (names.length === 0)
      return alert("No multi-page projects yet.");
    const name = window.prompt(`Load which project?\n${names.join(", ")}`);
    if (!name) return;
    const proj = await loadProjectV2(name);
    if (!proj) return alert("Not found.");
    setProjectName(proj.name);
    setPages(
      proj.pages && Object.keys(proj.pages).length
        ? proj.pages
        : { Home: DEFAULT_HTML }
    );
    setCurrent(Object.keys(proj.pages)[0] || "Home");
    alert(`Loaded "${proj.name}"`);
  }

  function goToEditor() {
    localStorage.setItem("generated_html", html);
    router.push("/editor");
  }

  return (
    <main className="min-h-screen text-gray-100 flex flex-col items-center py-10 px-4">
      <div className="max-w-5xl w-full">
        <h1 className="text-3xl font-bold mb-6 text-center text-white">
          AI Landing Page Generator
        </h1>

        {/* Page Tabs */}
        <div className="mb-4 bg-gray-800/90 border border-gray-700 rounded-xl p-2">
          <div className="flex flex-wrap items-center gap-2">
            {Object.keys(pages).map((name) => {
              const active = name === current;
              return (
                <div
                  key={name}
                  className={
                    "flex items-center gap-1 rounded-full px-3 py-1 text-sm border " +
                    (active
                      ? "text-white border-transparent shadow " +
                        "bg-gradient-to-r from-violet-500 via-violet-600 to-violet-800"
                      : "bg-gray-900 text-gray-200 border-gray-700")
                  }
                >
                  <button onClick={() => setCurrent(name)} className="font-semibold">
                    {name}
                  </button>
                  <button
                    onClick={() => renamePage(name)}
                    className="opacity-80 hover:opacity-100"
                    title="Rename"
                  >
                    ✏️
                  </button>
                  <button
                    onClick={() => deletePage(name)}
                    className="opacity-80 hover:opacity-100"
                    title="Delete"
                  >
                    ✖
                  </button>
                </div>
              );
            })}
            <button onClick={addPage} className="ml-auto btn btn-sm" title="Add page">
              + Add Page
            </button>
          </div>
        </div>

        {/* Controls */}
        <form
          onSubmit={handleGenerate}
          className="flex flex-col gap-4 mb-8 bg-gray-800/90 border border-gray-700 p-6 rounded-xl shadow-md"
        >
          <label className="text-sm font-medium text-gray-300">
            Describe your business / style
          </label>
          <textarea
            className="border border-gray-700 bg-gray-900 rounded p-3 text-gray-100 min-h-[120px]"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="e.g., Fintech analytics, premium, conversion-focused"
          />

          <div className="flex flex-wrap items-center gap-3">
            {/* Theme */}
            <div className="flex items-center gap-2 bg-gray-900 border border-gray-700 rounded px-3 py-2">
              <span className="text-sm text-gray-300">Theme:</span>
              <button
                type="button"
                onClick={() => setTheme("light")}
                className={`btn-sm ${theme === "light" ? "btn" : "btn-secondary"}`}
              >
                Light
              </button>
              <button
                type="button"
                onClick={() => setTheme("dark")}
                className={`btn-sm ${theme === "dark" ? "btn" : "btn-secondary"}`}
              >
                Dark
              </button>
            </div>

            {/* Style preset */}
            <div className="flex items-center gap-2 bg-gray-900 border border-gray-700 rounded px-3 py-2">
              <label className="text-sm text-gray-300" htmlFor="preset">
                Style:
              </label>
              <select
                id="preset"
                value={preset}
                onChange={(e) => setPreset(e.target.value as StylePreset)}
                className="bg-gray-800 border border-gray-700 rounded px-2 py-1 text-sm text-gray-200"
              >
                <option value="minimal">Minimal</option>
                <option value="gradient">Gradient</option>
                <option value="glass">Glassmorphism</option>
                <option value="neumorph">Neumorphism</option>
              </select>
            </div>

            {/* Minimal top actions */}
            <button type="submit" className="ml-auto btn" disabled={loading}>
              {loading ? "Generating..." : `Generate → ${current}`}
            </button>

            <button
              type="button"
              onClick={() => setLoadOpen(true)}
              className="btn btn-secondary"
              title="Load a project"
            >
              Load…
            </button>
          </div>
        </form>

        <div className="grid md:grid-cols-2 gap-6">
          {/* RAW HTML */}
          <div>
            <h2 className="font-semibold mb-2 text-lg text-white">Raw HTML — {current}</h2>
            <pre className="bg-gray-800/90 border border-gray-700 rounded p-3 overflow-auto whitespace-pre-wrap text-gray-200 max-h-[560px]">
              {html}
            </pre>
          </div>

          {/* PREVIEW with EDIT BUTTON */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <h2 className="font-semibold text-lg text-white">Preview — {current}</h2>
              <button
                type="button"
                onClick={goToEditor}
                className="btn btn-sm"
                title="Edit this page in the visual builder"
              >
                Edit this page →
              </button>
            </div>

            {/* Save all pages moved under preview */}
            <div className="mt-2">
              <button
                type="button"
                onClick={saveAllPages}
                className="btn btn-sm"
                title="Save ALL pages as one project"
              >
                Save Project (all pages)
              </button>
            </div>

            <iframe
              className="w-full h-[560px] bg-white border rounded shadow-lg mt-3"
              srcDoc={`<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="${
                theme === "dark"
                  ? "bg-gray-950 text-gray-100"
                  : "bg-white text-gray-900"
              }">
${html}
</body>
</html>`}
              sandbox="allow-scripts allow-same-origin"
            />
          </div>
        </div>
      </div>

      {/* Load modal */}
      <Modal open={loadOpen} onClose={() => setLoadOpen(false)} title="Load project">
        <div className="flex flex-col gap-3">
          <button
            onClick={async () => {
              setLoadOpen(false);
              await loadWholeProject();
            }}
            className="w-full btn"
          >
            Load project (all pages)
          </button>

          <button
            onClick={async () => {
              setLoadOpen(false);
              await loadExisting();
            }}
            className="w-full btn btn-secondary"
          >
            Load into current page
          </button>
        </div>
      </Modal>
    </main>
  );
}
