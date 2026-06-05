(function () {
  "use strict";

  function appendTextNode(parent, tagName, className, text) {
    var node = document.createElement(tagName);
    if (className) node.className = className;
    if (text) node.textContent = text;
    parent.appendChild(node);
    return node;
  }

  function createToolCard(tool) {
    var catalog = window.REBT_TOOL_CATALOG;
    var link = document.createElement("a");
    link.href = catalog.getToolHref(tool.id);
    link.className = "tool-card";
    link.setAttribute("data-tool-id", tool.id);

    var overlay = document.createElement("div");
    overlay.className = "overlay";
    link.appendChild(overlay);

    var content = appendTextNode(link, "div", "card-content", "");
    var top = appendTextNode(content, "div", "", "");

    var titleRow = appendTextNode(top, "div", "tool-title", "");
    appendTextNode(titleRow, "h2", "", tool.title);
    if (tool.cardMeta) {
      appendTextNode(titleRow, "span", "tool-itc", tool.cardMeta);
    }

    appendTextNode(top, "p", "", tool.description || "");
    appendTextNode(content, "span", "btn", tool.cta || "Abrir");
    return link;
  }

  function getOrderedTools(catalog) {
    var seen = {};
    var ordered = [];

    catalog.sections.forEach(function (section) {
      catalog.getSectionTools(section.id).forEach(function (tool) {
        if (tool && !seen[tool.id]) {
          seen[tool.id] = true;
          ordered.push(tool);
        }
      });
    });

    Object.keys(catalog.tools).forEach(function (toolId) {
      var tool = catalog.tools[toolId];
      if (tool && !seen[tool.id]) {
        seen[tool.id] = true;
        ordered.push(tool);
      }
    });

    return ordered;
  }

  function renderCardGrid() {
    var catalog = window.REBT_TOOL_CATALOG;
    var host = document.getElementById("catalogCardGrid");
    if (!catalog || !host) return false;

    while (host.firstChild) {
      host.removeChild(host.firstChild);
    }

    getOrderedTools(catalog).forEach(function (tool) {
      host.appendChild(createToolCard(tool));
    });

    return true;
  }

  function createToolRow(catalog, tool) {
    var link = document.createElement("a");
    link.href = catalog.getToolHref(tool.id);
    link.className = "catalog-tool-row";
    link.setAttribute("data-tool-id", tool.id);

    var copy = appendTextNode(link, "div", "catalog-tool-copy", "");
    var head = appendTextNode(copy, "div", "catalog-tool-head", "");
    appendTextNode(head, "strong", "catalog-tool-title", tool.title);
    appendTextNode(head, "span", "catalog-tool-meta", tool.cardMeta || tool.mode || "");
    appendTextNode(copy, "p", "catalog-tool-description", tool.description);

    appendTextNode(link, "span", "catalog-tool-cta", tool.cta || "Abrir");
    return link;
  }

  function renderCatalogSections() {
    var catalog = window.REBT_TOOL_CATALOG;
    var host = document.getElementById("catalogSections");
    if (!catalog || !host) return;

    host.className = "home-catalog-panels";

    while (host.firstChild) {
      host.removeChild(host.firstChild);
    }

    catalog.sections.forEach(function (section) {
      var sectionNode = document.createElement("section");
      sectionNode.className = "home-section catalog-panel";
      sectionNode.id = section.id;
      sectionNode.setAttribute("aria-labelledby", section.id + "Title");

      var copy = appendTextNode(sectionNode, "div", "section-copy", "");
      appendTextNode(copy, "span", "section-kicker", section.kicker);
      var title = appendTextNode(copy, "h2", "", section.title);
      title.id = section.id + "Title";
      appendTextNode(copy, "p", "", section.description);

      var grid = appendTextNode(sectionNode, "div", "catalog-panel-list", "");
      catalog.getSectionTools(section.id).forEach(function (tool) {
        grid.appendChild(createToolRow(catalog, tool));
      });

      host.appendChild(sectionNode);
    });
  }

  function renderHomeCatalog() {
    if (renderCardGrid()) {
      return;
    }

    renderCatalogSections();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", renderHomeCatalog);
  } else {
    renderHomeCatalog();
  }
})();
