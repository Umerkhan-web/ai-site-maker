// src/app/api/generate/route.ts
import { NextResponse } from "next/server";

// ---------- Helpers ----------
async function researchTopSites(niche: string) {
  const q = [
    `best ${niche} website homepages`,
    `${niche} ecommerce UI examples`,
    `top ${niche} landing page design`,
  ].join(" OR ");

  try {
    const res = await fetch("https://api.tavily.com/search", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        api_key: process.env.TAVILY_API_KEY,
        query: q,
        search_depth: "basic",
        max_results: 5,
        include_answer: true,
      }),
    });

    const data = await res.json().catch(() => ({}));
    // We only need a tight summary of cues
    const answer = data?.answer || "";
    const sources: { title?: string; url?: string }[] = data?.results || [];
    const topLinks = sources
      .slice(0, 5)
      .map((s: any) => `- ${s.title || "Example"}: ${s.url || ""}`)
      .join("\n");

    return `Design notes from quick web scan:
${answer}

Reference links:
${topLinks}`;
  } catch {
    return "No research available (fallback to design best-practices).";
  }
}

async function findStockImages(niche: string, count = 6) {
  const url = new URL("https://api.unsplash.com/search/photos");
  url.searchParams.set("query", niche);
  url.searchParams.set("per_page", String(count));
  url.searchParams.set("orientation", "landscape");

  try {
    const res = await fetch(url, {
      headers: { Authorization: `Client-ID ${process.env.UNSPLASH_ACCESS_KEY}` },
      cache: "no-store",
    });
    const data = await res.json().catch(() => ({}));
    const urls: string[] =
      data?.results?.map((r: any) => r.urls?.regular).filter(Boolean) || [];
    return urls.slice(0, count);
  } catch {
    return [];
  }
}

// ---------- Route ----------
export async function POST(req: Request) {
  try {
    const { prompt, theme, preset } = await req.json();

    const niche = String(prompt || "generic product").slice(0, 140);
    const researchNotes = await researchTopSites(niche);
    const imageUrls = await findStockImages(niche, 8);

    // ---- Build the model prompt ----
    const system = `
You are a senior product designer + front-end engineer.
You will receive:
- a NICHE (what the site is about),
- RESEARCH NOTES distilled from top-ranked real websites for that niche,
- IMAGE URLS (royalty-free Unsplash) that must be used as demo content.

GOAL:
Return a COMPLETE responsive landing page HTML fragment (no <html> or <head>), styled with TailwindCSS classes only, that:
1) Reflects the *layout patterns* seen in the research (navigation style, hero arrangement, CTA placement, product/portfolio grid, trust elements).
2) Feels unique (do not copy markup/content verbatim); synthesize patterns into a fresh layout.
3) Uses the provided IMAGE URLS in hero, cards, testimonials, or galleries (pick the best spots).
4) Tailors copywriting (headlines, subcopy, features, CTAs) to the niche; avoid placeholders like “Lorem ipsum”.
5) Includes modern sections, chosen as relevant: 
   - Sticky/transparent nav with logo and CTA; 
   - Hero (headline, value prop, primary + secondary CTA); 
   - Social proof or badges; 
   - Feature grid or portfolio grid; 
   - Big visual band; 
   - Testimonials with real-looking names, roles, star ratings; 
   - Pricing or “How it works” if appropriate; 
   - FAQ; 
   - Footer.
6) Prefer descriptive alt text on images. 
7) Add light motion utility classes (e.g., hover:scale-105, transition) tastefully.
8) Respect theme=${theme} and stylePreset=${preset}:
   - theme=dark → dark surfaces with high-contrast text
   - theme=light → light surfaces with clear separation
   - preset:
       * minimal: clean spacing, thin rules, neutral palette
       * gradient: strong brand gradient bands
       * glass: subtle glassmorphism cards (use bg-white/5, backdrop-blur)
       * neumorph: soft shadowed cards (shadow-inner + rounded-2xl)
Return ONLY the HTML fragment.
`;

    const user = `
NICHE: ${niche}

RESEARCH NOTES:
${researchNotes}

IMAGE URLS (use at least 3 thoughtfully):
${imageUrls.map((u) => `- ${u}`).join("\n")}
`;

    // ---- Call OpenAI ----
    const openaiRes = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini", // fast/cheap; you can swap to a bigger model if you like
        temperature: 0.8,
        messages: [
          { role: "system", content: system.trim() },
          { role: "user", content: user.trim() },
        ],
      }),
    });

    const json = await openaiRes.json();
    const html = json?.choices?.[0]?.message?.content || "";

    return NextResponse.json({ ok: true, html });
  } catch (err: any) {
    return NextResponse.json(
      { ok: false, error: err?.message || "Failed" },
      { status: 500 }
    );
  }
}
