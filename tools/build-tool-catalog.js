const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const sourcePath = path.join(root, "data", "tool-catalog.json");
const outPath = path.join(root, "static", "tool-catalog.js");

function readCatalog() {
  return JSON.parse(fs.readFileSync(sourcePath, "utf8"));
}

function validateCatalog(catalog) {
  const tools = Array.isArray(catalog.tools) ? catalog.tools : [];
  const sections = Array.isArray(catalog.sections) ? catalog.sections : [];
  const toolIds = new Set();

  tools.forEach((tool) => {
    if (!tool || typeof tool.id !== "string" || !tool.id) {
      throw new Error("Each tool must define a non-empty string id.");
    }
    if (toolIds.has(tool.id)) {
      throw new Error(`Duplicate tool id: ${tool.id}`);
    }
    if (typeof tool.path !== "string" || !tool.path.startsWith("/")) {
      throw new Error(`Tool ${tool.id} must define an absolute path.`);
    }
    if (typeof tool.template !== "string" || !/\.html$/i.test(tool.template)) {
      throw new Error(`Tool ${tool.id} must define an HTML template.`);
    }
    toolIds.add(tool.id);
  });

  sections.forEach((section) => {
    const sectionTools = Array.isArray(section.tools) ? section.tools : [];
    sectionTools.forEach((toolId) => {
      if (!toolIds.has(toolId)) {
        throw new Error(`Section ${section.id || "<unknown>"} references missing tool ${toolId}.`);
      }
    });
  });
}

function buildToolCatalog() {
  const catalog = readCatalog();
  validateCatalog(catalog);

  const output = `(function () {
  "use strict";

  var catalogData = ${JSON.stringify(catalog, null, 2)};
  var sections = Array.isArray(catalogData.sections) ? catalogData.sections : [];
  var toolList = Array.isArray(catalogData.tools) ? catalogData.tools : [];
  var tools = toolList.reduce(function (acc, tool) {
    acc[tool.id] = tool;
    return acc;
  }, {});

  function hasOwn(object, key) {
    return Object.prototype.hasOwnProperty.call(object, key);
  }

  function isOfflinePage() {
    var path = window.location.pathname || "";
    return /\\.html$/i.test(path) || path.indexOf("/android_asset/") !== -1 || path.indexOf("/assets/web/") !== -1;
  }

  function getTool(toolId) {
    return hasOwn(tools, toolId) ? tools[toolId] : null;
  }

  function getToolHref(toolId) {
    var tool = getTool(toolId);
    if (!tool) return "#";
    return isOfflinePage() ? tool.template : tool.path;
  }

  function getSectionTools(sectionId) {
    var section = null;
    for (var index = 0; index < sections.length; index += 1) {
      if (sections[index].id === sectionId) {
        section = sections[index];
        break;
      }
    }
    if (!section) return [];
    return section.tools.map(function (toolId) {
      return getTool(toolId);
    }).filter(Boolean);
  }

  window.REBT_TOOL_CATALOG = {
    sections: sections,
    tools: tools,
    getTool: getTool,
    getToolHref: getToolHref,
    getSectionTools: getSectionTools
  };
})();\n`;

  fs.writeFileSync(outPath, output, "utf8");
}

if (require.main === module) {
  buildToolCatalog();
}

module.exports = {
  buildToolCatalog
};
