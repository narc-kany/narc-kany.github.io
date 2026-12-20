// Copies the personal facts in src/data/portfolio.js onto the main page: the marked regions of ../index.html
// (<!-- sync:name --> … <!-- /sync:name -->) and all of ../projects-data.js.
//   node scripts/sync-site.mjs          write (npm run build does this first)
//   node scripts/sync-site.mjs --check  write nothing; exit 1 and name what is out of date
// Blogs are not handled here: ../blogs-data.js is itself the one list that both sites read.
import { readFileSync, writeFileSync } from "node:fs";
import * as p from "../src/data/portfolio.js";

const at = (file) => new URL(`../../${file}`, import.meta.url);
const { profile, persona } = p;

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
// script.js keeps .years current as time passes, so the page does not age between builds.
const years = `<span class="years">${profile.experienceYears}</span>`;
const text = (s) => esc(s).replaceAll(`${profile.experienceYears} years`, `${years} years`);
const root = (url) => url.replace(/^\.\.\//, "");
const link = (href, label, cls) => `<a${cls ? ` class="${cls}"` : ""} href="${esc(href)}" target="_blank" rel="noopener noreferrer">${label}</a>`;
const bullet = (s) =>
  `<li>${text(s)
    .replace(/^([\w &;]{3,40}:) /, "<strong>$1</strong> ")
    .replace("Latent Space", link(profile.latentSpace, "Latent Space"))}</li>`;
const heading = (s) => `<h3 class="sub-title">${esc(s)}</h3>`;
const chips = (items) => `<ul class="chip-list">${items.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>`;
const facts = (rows) => `<ul class="fact-list">\n${rows.map(([name, note]) => `  <li><strong>${esc(name)}</strong> ${text(note)}</li>`).join("\n")}\n</ul>`;
const entry = (kind, head, bullets) => `<div class="${kind}-block">
  <div class="${kind}-header">
${head.map((h) => `    ${h}`).join("\n")}
    <div class="expand-icon">+</div>
  </div>
  <div class="${kind}-details">
    <ul class="accomplishment-list">
${bullets.map((b) => `      ${bullet(b)}`).join("\n")}
    </ul>
  </div>
</div>`;

const regions = {
  profile: [
    `<p class="role-line">${esc(profile.headline)} · ${esc(profile.company)} · ${esc(profile.location)}</p>`,
    ...p.bio.map((b) => `<p>${text(b)}</p>`),
    `<p>${esc(persona.stance)} ${esc(persona.mission)} ${esc(persona.tagline)}</p>`,
    `<div class="stat-row">
  <div class="stat"><span class="stat-num">${years}</span><span class="stat-label">Years Exp.</span></div>
  <div class="stat"><span class="stat-num">AI/ML</span><span class="stat-label">Architecture</span></div>
</div>`,
    heading("Specialisations"),
    facts(p.skills.map((s) => [s.group, s.items.join(", ")])),
    heading("Core stack"),
    chips(p.coreStack),
  ],
  education: [
    ...p.education.map((e) =>
      entry("edu", [
        `<h3 class="edu-inst">${esc(e.school)}</h3>`,
        `<div class="edu-degree">${esc(e.degree)}</div>`,
        `<div class="edu-major">${esc(e.field)}</div>`,
        `<div class="edu-date">${esc(e.period)}</div>`,
      ], e.bullets)
    ),
    heading("Capstone"),
    facts([[p.capstone.title, p.capstone.summary]]),
    heading("Certifications"),
    facts(p.certifications.map((c) => [c.issuer, c.title])),
  ],
  experience: [
    ...p.experience.map((j) =>
      entry("exp", [
        `<h3 class="exp-company">${esc(j.company)}</h3>`,
        `<div class="exp-role">${esc(j.role)}</div>`,
        `<div class="exp-date">${esc(j.period)}</div>`,
      ], j.bullets)
    ),
    heading(`Systems architected at ${profile.company}`),
    facts(p.exlSystems.map((s) => [s.name, s.summary])),
  ],
  patent: [heading("Patent"), facts([[p.patent.title, p.patent.role]])],
  contact: [
    `<p>${esc(p.contactBlurb)}</p>`,
    `<p class="role-line">${esc(persona.availability)} · ${esc(profile.location)} (${persona.timezone.label}, ${persona.timezone.offset})</p>`,
    `<div class="contact-links">
  <a class="contact-link" href="mailto:${esc(profile.email)}">EMAIL <span>${esc(profile.email)}</span></a>
${[
  ["GITHUB", profile.github, profile.handle],
  ["LINKEDIN", profile.linkedin, profile.linkedin.split("/").pop()],
  ["MEDIUM", profile.medium, profile.mediumHandle],
  ["LATENT SPACE", profile.latentSpace, "latent-space"],
  ["INSTAGRAM", p.instagram, p.instagram.split("/").at(-2)],
].map(([name, href, label]) => `  ${link(href, `${name} <span>${esc(label)}</span>`, "contact-link")}`).join("\n")}
</div>`,
    `<div class="cta-row">
  <a class="cta" href="./${esc(root(profile.resume))}" download="Sivanesh_S_Resume.pdf">Download Resume <span aria-hidden="true">↓</span></a>
  <a class="cta" href="${esc(root(p.appsCatalogue))}">Apps</a>
  <a class="cta" href="#home">Back to Top <span aria-hidden="true">↑</span></a>
</div>`,
  ],
};

// A Windows checkout may have CRLF line ends; those are not a difference.
const read = (file) => readFileSync(at(file), "utf8").replaceAll("\r\n", "\n");
let html = read("index.html");
const before = html;
for (const [name, parts] of Object.entries(regions)) {
  const region = new RegExp(`([ \\t]*)<!-- sync:${name} -->[\\s\\S]*?<!-- /sync:${name} -->`);
  if (!region.test(html)) throw new Error(`index.html has no <!-- sync:${name} --> region`);
  html = html.replace(region, (_, pad) => {
    const body = parts.join("\n").split("\n").map((l) => pad + l).join("\n");
    return `${pad}<!-- sync:${name} -->\n${body}\n${pad}<!-- /sync:${name} -->`;
  });
}

const projects = `/* Generated from macos-src/src/data/portfolio.js by macos-src/scripts/sync-site.mjs: edit there, not here.
   Read by the Projects shelf and the rolling updates bar. */
window.PROJECTS_DATA = ${JSON.stringify(
  p.projects.map(({ title, spine, subtitle, summary, tags, image, repo, date, isNew }) =>
    ({ title, spine, subtitle, description: summary, tags, image: `./${root(image)}`, link: repo, date, isNew })),
  null, 2
)};
`;

// Each June changes only the number of years, and the page already follows that by itself.
const ageless = (s) => s.replace(/(<span class="years">)\d+/g, "$1");
const stale = [];
if (ageless(html) !== ageless(before)) stale.push("index.html");
let shelf = "";
try { shelf = read("projects-data.js"); } catch { /* first run */ }
if (projects !== shelf) stale.push("projects-data.js");

if (process.argv.includes("--check")) {
  if (stale.length) {
    console.error(`Out of date with macos-src/src/data/portfolio.js: ${stale.join(", ")}. Run: npm --prefix macos-src run sync`);
    process.exit(1);
  }
} else {
  if (html !== before) writeFileSync(at("index.html"), html);
  if (projects !== shelf) writeFileSync(at("projects-data.js"), projects);
  console.log(`sync-site: ${stale.length ? `updated ${stale.join(", ")}` : "already up to date"}`);
}
