// Appearance preferences (theme + font size). Stored per browser in
// localStorage and applied as data attributes on <html>, which global.css
// reads. index.html runs the same logic inline before the first paint.

import ACCENTS from "./accents.json";

const KEY = "foxwords_appearance";
const ACCENT_CSS_KEY = "foxwords_accent_css";   // read by index.html before first paint

// Accent colour, shared with FoxWords Lens through /api/settings.
// "" = each theme's own accent (blue; green in 护眼).
export const ACCENT_OPTIONS = [{ value: "", label: "默认" },
  ...Object.entries(ACCENTS).filter(([k]) => k !== "blue").map(([value, a]) => ({ value, label: a.label }))];
export { ACCENTS };

function vars(c) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(c.accent.slice(i, i + 2), 16));
  return `--accent:${c.accent};--accent-hover:${c.hover};--accent-ink:${c.ink};--accent-soft:${c.soft};` +
    `--accent-text:${c.text};--focus:0 0 0 3px rgba(${r}, ${g}, ${b}, 0.33);`;
}

// CSS that overrides every theme's accent (more specific than global.css's
// theme rules, so order does not matter). Empty for the default.
export function accentCss(name) {
  const a = ACCENTS[name];
  if (!a || !name) return "";
  return `html:root[data-accent]{${vars(a.light)}}` +
    `html:root[data-accent][data-theme="dark"]{${vars(a.dark)}}` +
    `@media (prefers-color-scheme: dark){html:root[data-accent]:not([data-theme]){${vars(a.dark)}}}`;
}

export function loadAccent() {
  try {
    const name = localStorage.getItem("foxwords_accent") || "";
    return ACCENTS[name] ? name : "";
  } catch {
    return "";
  }
}

// Apply now (no reload) and remember it for the next first paint.
export function applyAccent(name) {
  const value = ACCENTS[name] ? name : "";
  const root = document.documentElement;
  const css = accentCss(value);
  let style = document.getElementById("foxwords-accent");
  if (!style) {
    style = document.createElement("style");
    style.id = "foxwords-accent";
    document.head.appendChild(style);
  }
  style.textContent = css;
  if (value) root.dataset.accent = value;
  else delete root.dataset.accent;
  try {
    localStorage.setItem("foxwords_accent", value);
    localStorage.setItem(ACCENT_CSS_KEY, css);
  } catch {
    // private mode: applied for this visit
  }
}

export const THEMES = ["light", "dark", "eye"];
export const FONT_SIZES = ["sm", "md", "lg", "xl"];

export const DEFAULT_APPEARANCE = { theme: "light", followSystem: true, fontSize: "md" };

export function loadAppearance() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || "{}");
    return {
      theme: THEMES.includes(saved.theme) ? saved.theme : DEFAULT_APPEARANCE.theme,
      followSystem:
        typeof saved.followSystem === "boolean" ? saved.followSystem : DEFAULT_APPEARANCE.followSystem,
      fontSize: FONT_SIZES.includes(saved.fontSize) ? saved.fontSize : DEFAULT_APPEARANCE.fontSize,
    };
  } catch {
    return { ...DEFAULT_APPEARANCE };
  }
}

export function systemPrefersDark() {
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false;
}

// The theme actually on screen right now
export function effectiveTheme(a) {
  if (a.followSystem) return systemPrefersDark() ? "dark" : "light";
  return a.theme;
}

export function applyAppearance(a) {
  const root = document.documentElement;
  // No data-theme attribute = follow the system light/dark setting in CSS
  if (a.followSystem) delete root.dataset.theme;
  else root.dataset.theme = a.theme;
  root.dataset.fontSize = a.fontSize;

  const bg = getComputedStyle(root).getPropertyValue("--bg").trim();
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta && bg) meta.setAttribute("content", bg);
}

export function saveAppearance(a) {
  try {
    localStorage.setItem(KEY, JSON.stringify(a));
  } catch {
    // Private mode etc.: still applied for this visit
  }
  applyAppearance(a);
}
