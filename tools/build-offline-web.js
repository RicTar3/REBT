const fs = require("fs");
const path = require("path");
const { buildToolCatalog } = require("./build-tool-catalog");

const root = path.resolve(__dirname, "..");
const templatesDir = path.join(root, "templates");
const staticDir = path.join(root, "static");
const outDir = path.join(root, "android-studio", "app", "src", "main", "assets", "web");
const skippedTemplates = new Set(["layout_auth.html", "layout_card.html"]);
const pages = fs
  .readdirSync(templatesDir)
  .filter((fileName) => fileName.toLowerCase().endsWith(".html"))
  .filter((fileName) => !skippedTemplates.has(fileName))
  .sort((a, b) => a.localeCompare(b));

const routeMap = pages.reduce(
  (acc, fileName) => {
    acc[fileName.replace(/\.html$/i, "")] = fileName;
    return acc;
  },
  { logout: "#" }
);

function read(filePath) {
  return fs.readFileSync(filePath, "utf8");
}

function write(filePath, content) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, content, "utf8");
}

function extractBlocks(html) {
  const blocks = {};
  const re = /{% block (\w+) %}([\s\S]*?){% endblock %}/g;
  let m = re.exec(html);
  while (m) {
    blocks[m[1]] = m[2];
    m = re.exec(html);
  }
  return blocks;
}

function mergeWithBase(childHtml, endpoint) {
  const extMatch = childHtml.match(/{% extends "([^"]+)" %}/);
  if (!extMatch) return applyJinjaReplacements(childHtml, endpoint);

  const baseName = extMatch[1];
  const basePath = path.join(templatesDir, baseName);
  const baseHtml = read(basePath);
  const blocks = extractBlocks(childHtml);

  const merged = baseHtml.replace(/{% block (\w+) %}([\s\S]*?){% endblock %}/g, (full, name, inner) => {
    return Object.prototype.hasOwnProperty.call(blocks, name) ? blocks[name] : inner;
  });

  return applyJinjaReplacements(merged, endpoint);
}

function applyJinjaReplacements(html, endpoint) {
  let out = html;

  // Remove flashed messages block (server-side only).
  out = out.replace(/{%\s*with messages = get_flashed_messages\([\s\S]*?{%\s*endwith\s*%}/g, "");

  // Resolve simple endpoint conditionals used for active states.
  out = out.replace(
    /{%\s*if\s*request\.endpoint\s*==\s*'([^']+)'\s*%}([\s\S]*?){%\s*endif\s*%}/g,
    (_, expectedEndpoint, truthyContent) => (endpoint === expectedEndpoint ? truthyContent : "")
  );

  // Resolve conditional static icons based on endpoint.
  out = out.replace(
    /{{\s*url_for\('static',\s*filename='([^']+)'\s*if\s*request\.endpoint\s*==\s*'([^']+)'\s*else\s*'([^']+)'\)\s*}}/g,
    (_, whenTrue, expectedEndpoint, whenFalse) => {
      return `static/${endpoint === expectedEndpoint ? whenTrue : whenFalse}`;
    }
  );

  // Resolve static url_for.
  out = out.replace(
    /{{\s*url_for\('static',\s*filename='([^']+)'([^)]*)\)\s*}}/g,
    (_, filename, rest = "") => {
      const versionMatch = String(rest).match(/,\s*v='([^']+)'/);
      const versionSuffix = versionMatch ? `?v=${versionMatch[1]}` : "";
      return `static/${filename}${versionSuffix}`;
    }
  );

  // Resolve route url_for.
  out = out.replace(
    /{{\s*url_for\('([^']+)'([^)]*)\)\s*}}/g,
    (_, routeName) => routeMap[routeName] || "index.html"
  );

  // Replace known variables.
  out = out.replace(/{{\s*current_user\['username'\]\s*}}/g, "offline");
  out = out.replace(/{{\s*csrf_token\s*}}/g, "");

  // Remove remaining jinja tags.
  out = out.replace(/{%[\s\S]*?%}/g, "");
  out = out.replace(/{{[\s\S]*?}}/g, "");

  // Disable server POST actions for offline.
  out = out.replace(/action="login\.html"/g, 'action="#"');
  out = out.replace(/action="register\.html"/g, 'action="#"');
  out = out.replace(/action="#"/g, 'action="#"');

  return out;
}

function injectOfflineAuthScript(html) {
  const scriptTag = '<script src="static/offline-auth.js" defer></script>';
  if (html.includes(scriptTag)) {
    return html;
  }
  if (/<\/body>/i.test(html)) {
    return html.replace(/<\/body>/i, `${scriptTag}\n</body>`);
  }
  return `${html}\n${scriptTag}\n`;
}

function inferEndpoint(fileName) {
  const withoutExt = fileName.replace(/\.html$/i, "");
  if (withoutExt === "index") return "index";
  return withoutExt;
}

function cleanOutputFolder() {
  fs.rmSync(outDir, { recursive: true, force: true });
  fs.mkdirSync(outDir, { recursive: true });
}

function copyStatic() {
  const outStatic = path.join(outDir, "static");
  fs.cpSync(staticDir, outStatic, { recursive: true });
}

function buildPages() {
  for (const fileName of pages) {
    const sourcePath = path.join(templatesDir, fileName);
    const endpoint = inferEndpoint(fileName);
    const raw = read(sourcePath);
    const rendered = injectOfflineAuthScript(mergeWithBase(raw, endpoint));
    write(path.join(outDir, fileName), rendered);
  }
}

function main() {
  buildToolCatalog();
  cleanOutputFolder();
  copyStatic();
  buildPages();
  console.log(`Offline web build completed in: ${outDir}`);
}

main();
