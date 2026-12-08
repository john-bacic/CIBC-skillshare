(() => {
  const SEED = [
    {
      slug: "figma-to-copy",
      name: "figma-to-copy",
      description:
        "Turn Figma frames and annotations into on-brand UI and campaign copy. Use when writing from a Figma file, design screenshot, or frame link.",
      authorName: "Maya Chen",
      tags: ["figma", "content", "design"],
      updatedAt: "2026-12-06",
      content: `---
name: figma-to-copy
description: Turn Figma frames and annotations into on-brand UI and campaign copy. Use when writing from a Figma file, design screenshot, or frame link.
---

# Figma → copy

## Process
1. Identify frame purpose (hero, module, email, modal)
2. Pull visible labels, CTAs, and helper text
3. Rewrite for CIBC tone — clear, confident, plain language
4. Flag missing legal / rate / disclaimer slots as TBD

## Rules
- Never invent product rates or offers
- Match hierarchy in the design (H1 / sub / CTA)
- Prefer short lines that fit the layout
`,
    },
    {
      slug: "figma-design-critique",
      name: "figma-design-critique",
      description:
        "Review Figma layouts for hierarchy, spacing, accessibility, and brand fit. Use when critiquing a file, frame, or prototype.",
      authorName: "Alex Rivera",
      tags: ["figma", "design", "review"],
      updatedAt: "2026-12-05",
      content: `---
name: figma-design-critique
description: Review Figma layouts for hierarchy, spacing, accessibility, and brand fit. Use when critiquing a file, frame, or prototype.
---

# Figma design critique

## Checklist
1. Visual hierarchy and scan path
2. Spacing rhythm and alignment
3. Contrast / tap targets
4. Component consistency vs design system
5. Content fit (overflow, truncation)

## Tone
Specific and actionable. Separate blockers from polish.
`,
    },
    {
      slug: "campaign-headline",
      name: "campaign-headline",
      description:
        "Draft and variants of campaign headlines and subheads for Investor's Edge. Use when writing headlines, subject lines, or hero copy.",
      authorName: "Sam Ortiz",
      tags: ["content", "campaigns"],
      updatedAt: "2026-12-04",
      content: `---
name: campaign-headline
description: Draft and variants of campaign headlines and subheads for Investor's Edge. Use when writing headlines, subject lines, or hero copy.
---

# Campaign headlines

Offer 5–8 options: benefit-led, curiosity, plain-spoken.
Keep claims truthful; mark anything needing compliance as TBD.
Pair each headline with a matching subhead under ~90 characters.
`,
    },
    {
      slug: "newsletter-sections",
      name: "newsletter-sections",
      description:
        "Structure newsletter and email sections from briefs or Figma email comps. Use when drafting newsletter HTML copy or email modules.",
      authorName: "Priya Shah",
      tags: ["content", "email", "figma"],
      updatedAt: "2026-12-01",
      content: `---
name: newsletter-sections
description: Structure newsletter and email sections from briefs or Figma email comps. Use when drafting newsletter HTML copy or email modules.
---

# Newsletter sections

Map each Figma module to: eyebrow, headline, body, CTA.
Preserve brand voice. Ask for missing CTA destinations before inventing URLs.
`,
    },
    {
      slug: "design-spec-notes",
      name: "design-spec-notes",
      description:
        "Write handoff notes and content specs from Figma for eng and content partners. Use when documenting spacing, states, or copy slots.",
      authorName: "Jordan Lee",
      tags: ["figma", "design", "handoff"],
      updatedAt: "2026-11-28",
      content: `---
name: design-spec-notes
description: Write handoff notes and content specs from Figma for eng and content partners. Use when documenting spacing, states, or copy slots.
---

# Design spec notes

Capture: variants, empty/error states, responsive behavior, content character limits.
Reference frame names. Don't invent tokens that aren't in the file.
`,
    },
  ];

  const STORE_KEY = "skillshare-proto-skills";
  const $ = (sel, el = document) => el.querySelector(sel);
  const app = $("#app");
  const toastEl = $("#toast");

  function loadLocal() {
    try {
      return JSON.parse(sessionStorage.getItem(STORE_KEY) || "[]");
    } catch {
      return [];
    }
  }

  function saveLocal(list) {
    sessionStorage.setItem(STORE_KEY, JSON.stringify(list));
  }

  function allSkills() {
    return [...loadLocal(), ...SEED];
  }

  function getBySlug(slug) {
    return allSkills().find((s) => s.slug === slug);
  }

  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toast._t);
    toast._t = setTimeout(() => toastEl.classList.remove("show"), 1800);
  }

  function esc(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function parseFrontmatter(raw) {
    const m = String(raw).match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
    if (!m) return { error: "Missing YAML frontmatter (--- ... ---)." };
    const meta = {};
    for (const line of m[1].split(/\r?\n/)) {
      const i = line.indexOf(":");
      if (i === -1) continue;
      meta[line.slice(0, i).trim()] = line.slice(i + 1).trim();
    }
    const name = meta.name || "";
    const description = meta.description || "";
    const body = (m[2] || "").trim();
    if (!/^[a-z0-9-]{1,64}$/.test(name)) {
      return { error: "Frontmatter name must be lowercase letters, numbers, hyphens (max 64)." };
    }
    if (!description || description.length > 1024) {
      return { error: "Frontmatter description required (max 1024 chars)." };
    }
    if (!body) return { error: "Skill body is empty." };
    return { name, description, body, content: raw.trim() };
  }

  function bodyMarkdown(content) {
    const m = content.match(/^---\r?\n[\s\S]*?\r?\n---\r?\n?([\s\S]*)$/);
    return (m ? m[1] : content).trim();
  }

  function renderMd(md) {
    if (window.marked) return marked.parse(md);
    return `<pre>${esc(md)}</pre>`;
  }

  function route() {
    const hash = location.hash.replace(/^#/, "") || "/";
    const parts = hash.split("/").filter(Boolean);
    if (parts[0] === "s" && parts[1]) return renderDetail(parts[1]);
    if (parts[0] === "publish") return renderPublish();
    return renderHome();
  }

  function matchSkills(q) {
    const words = q
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean);
    return allSkills().filter((s) => {
      if (!words.length) return true;
      const hay = [s.name, s.description, s.authorName, ...(s.tags || [])].join(" ").toLowerCase();
      return words.every((w) => hay.includes(w));
    });
  }

  function skillCardsHtml(skills, q) {
    if (!skills.length) {
      return `<div class="empty">No skills match “${esc(q)}”.</div>`;
    }
    return skills
      .map(
        (s) => `
            <button class="card" type="button" data-slug="${esc(s.slug)}">
              <div class="chips">${(s.tags || []).map((t) => `<span class="chip">${esc(t)}</span>`).join("")}</div>
              <h3>${esc(s.name)}</h3>
              <p class="desc">${esc(s.description)}</p>
              <div class="card-meta"><span>${esc(s.authorName)}</span><span>${esc(s.updatedAt || "just now")}</span></div>
            </button>`
      )
      .join("");
  }

  function filterHomeGrid(q) {
    const grid = $("#grid");
    if (!grid) return;
    grid.innerHTML = skillCardsHtml(matchSkills(q), q);
  }

  function renderHome(q = "") {
    app.innerHTML = `
      <div class="view">
        <section class="hero">
          <h1>Share design & content skills<br /><b>built around Figma</b></h1>
          <p class="sub">Agent Skills (SKILL.md) for writers and designers in VS Code — critique frames, draft copy from comps, hand off specs. Install into ~/.copilot/skills/ or .github/skills/.</p>
        </section>
        <div class="toolbar">
          <label class="search-box">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>
            <input id="search" type="search" placeholder="Search Figma, copy, headlines…" value="${esc(q)}" autocomplete="off" spellcheck="false" />
          </label>
          <button class="btn primary" type="button" data-nav="publish">Publish a skill</button>
        </div>
        <div class="grid" id="grid">${skillCardsHtml(matchSkills(q), q)}</div>
        <p class="fineprint">Prototype: use fake data only. Don’t enter client names, account numbers, or confidential content. Nothing is saved to a server.</p>
      </div>`;

    const input = $("#search");
    input?.addEventListener("input", (e) => filterHomeGrid(e.target.value));
    // Keep focus while composing full words — never remount the input on each keystroke
    input?.focus();
    if (q && input) {
      const len = input.value.length;
      input.setSelectionRange(len, len);
    }

    $("#grid")?.addEventListener("click", (e) => {
      const card = e.target.closest("[data-slug]");
      if (card) location.hash = `#/s/${card.dataset.slug}`;
    });
  }

  function renderDetail(slug) {
    const s = getBySlug(slug);
    if (!s) {
      app.innerHTML = `<div class="view"><button class="back" data-nav="home">← Back</button><div class="empty">Skill not found.</div></div>`;
      return;
    }
    const body = bodyMarkdown(s.content);
    app.innerHTML = `
      <div class="view">
        <button class="back" type="button" data-nav="home">← Gallery</button>
        <div class="detail-head">
          <div>
            <div class="chips" style="margin-bottom:10px">${(s.tags || []).map((t) => `<span class="chip">${esc(t)}</span>`).join("")}</div>
            <h1>${esc(s.name)}</h1>
            <p class="muted" style="margin:10px 0 0;max-width:640px">${esc(s.description)}</p>
            <p class="muted" style="margin:8px 0 0;font-size:13px">${esc(s.authorName)} · ${esc(s.updatedAt || "local")}</p>
          </div>
          <div class="detail-actions">
            <button class="btn" type="button" id="copyBtn">Copy SKILL.md</button>
            <button class="btn primary" type="button" id="dlBtn">Download</button>
          </div>
        </div>
        <div class="tabs">
          <button class="tab active" type="button" data-tab="preview">Preview</button>
          <button class="tab" type="button" data-tab="raw">Raw</button>
        </div>
        <div class="panel md" id="panel">${renderMd(body)}</div>
        <div class="install-hint">Install for Copilot in VS Code: <code>~/.copilot/skills/${esc(s.name)}/SKILL.md</code> (personal) or <code>.github/skills/${esc(s.name)}/SKILL.md</code> (project). Folder name must match the skill <code>name</code>.</div>
      </div>`;

    let mode = "preview";
    const panel = $("#panel");
    app.querySelectorAll(".tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        mode = tab.dataset.tab;
        app.querySelectorAll(".tab").forEach((t) => t.classList.toggle("active", t === tab));
        if (mode === "raw") {
          panel.className = "panel raw";
          panel.textContent = s.content;
        } else {
          panel.className = "panel md";
          panel.innerHTML = renderMd(body);
        }
      });
    });

    $("#copyBtn").addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(s.content);
        toast("Copied SKILL.md");
      } catch {
        toast("Copy failed — use Raw tab");
      }
    });
    $("#dlBtn").addEventListener("click", () => {
      const blob = new Blob([s.content], { type: "text/markdown;charset=utf-8" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "SKILL.md";
      a.click();
      URL.revokeObjectURL(a.href);
      toast("Download started");
    });
  }

  function renderPublish() {
    const sample = `---
name: my-skill
description: What it does and when to use it. Be specific about triggers.
---

# My skill

## Instructions
Step-by-step guidance for the agent.
`;

    app.innerHTML = `
      <div class="view">
        <button class="back" type="button" data-nav="home">← Gallery</button>
        <div class="banner">Prototype only — publishes stay in this browser tab (sessionStorage). Not visible to others.</div>
        <div class="detail-head">
          <div>
            <h1>Publish a skill</h1>
            <p class="muted" style="margin-top:8px">Paste a full SKILL.md. We’ll validate frontmatter, then add it to your local gallery.</p>
          </div>
          <button class="btn primary" type="button" id="publishBtn">Publish locally</button>
        </div>
        <div class="publish-layout">
          <div class="field">
            <label for="raw">SKILL.md</label>
            <textarea id="raw" spellcheck="false">${esc(sample)}</textarea>
            <div class="err" id="err" hidden></div>
            <div class="ok-msg" id="ok" hidden></div>
          </div>
          <div>
            <div class="tabs">
              <button class="tab active" type="button">Live preview</button>
            </div>
            <div class="panel md" id="preview"></div>
          </div>
        </div>
      </div>`;

    const raw = $("#raw");
    const preview = $("#preview");
    const err = $("#err");
    const ok = $("#ok");

    function refresh() {
      const parsed = parseFrontmatter(raw.value);
      if (parsed.error) {
        preview.innerHTML = `<p class="muted">${esc(parsed.error)}</p>`;
        return;
      }
      preview.innerHTML = `<p class="muted" style="margin:0 0 12px"><strong>${esc(parsed.name)}</strong> — ${esc(parsed.description)}</p>${renderMd(parsed.body)}`;
    }
    raw.addEventListener("input", () => {
      err.hidden = true;
      ok.hidden = true;
      refresh();
    });
    refresh();

    $("#publishBtn").addEventListener("click", () => {
      const parsed = parseFrontmatter(raw.value);
      err.hidden = true;
      ok.hidden = true;
      if (parsed.error) {
        err.textContent = parsed.error;
        err.hidden = false;
        return;
      }
      const local = loadLocal();
      let slug = parsed.name;
      if (allSkills().some((s) => s.slug === slug)) slug = `${parsed.name}-${Math.random().toString(36).slice(2, 6)}`;
      const skill = {
        slug,
        name: parsed.name,
        description: parsed.description,
        content: parsed.content,
        authorName: "You (local)",
        tags: ["local"],
        updatedAt: new Date().toISOString().slice(0, 10),
      };
      local.unshift(skill);
      saveLocal(local);
      ok.textContent = `Saved locally as ${slug}. Opening…`;
      ok.hidden = false;
      toast("Published locally");
      setTimeout(() => {
        location.hash = `#/s/${slug}`;
      }, 400);
    });
  }

  const THEME_KEY = "skillshare.theme";
  const MOON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M21 14.5A8.5 8.5 0 1 1 9.5 3 7 7 0 0 0 21 14.5z"/></svg>`;
  const SUN = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>`;

  function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem(THEME_KEY, theme);
    const btn = $("#themeBtn");
    if (!btn) return;
    const dark = theme === "dark";
    btn.innerHTML = dark ? SUN : MOON;
    btn.setAttribute("aria-label", `Switch to ${dark ? "light" : "dark"} mode`);
  }

  $("#themeBtn")?.addEventListener("click", () => {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    applyTheme(next);
  });
  applyTheme(localStorage.getItem(THEME_KEY) === "dark" ? "dark" : "light");

  document.addEventListener("click", (e) => {
    const nav = e.target.closest("[data-nav]");
    if (!nav) return;
    e.preventDefault();
    const to = nav.dataset.nav;
    location.hash = to === "home" ? "#/" : `#/${to}`;
  });

  window.addEventListener("hashchange", route);
  route();
})();
