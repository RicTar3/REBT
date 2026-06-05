(function () {
  "use strict";

  var RECENTS_KEY = "rebt_recent_tools_v1";
  var FAVORITES_KEY = "rebt_favorite_tools_v1";
  var RECENTS_LIMIT = 8;
  var FAVORITES_LIMIT = 12;
  var HOME_PAGE_ID = "index";
  var API_BASE = "/api/v1";
  var state = {
    mode: "local",
    authenticated: false,
    csrfToken: "",
    favorites: [],
    recents: [],
    pendingFavoriteIds: {}
  };

  function getCatalog() {
    return window.REBT_TOOL_CATALOG || null;
  }

  function hasTool(toolId) {
    var catalog = getCatalog();
    return !!(catalog && catalog.getTool(toolId));
  }

  function getTool(toolId) {
    var catalog = getCatalog();
    return catalog ? catalog.getTool(toolId) : null;
  }

  function isOfflinePage() {
    var path = window.location.pathname || "";
    return (
      window.location.protocol === "file:" ||
      /\.html$/i.test(path) ||
      path.indexOf("/android_asset/") !== -1 ||
      path.indexOf("/assets/web/") !== -1
    );
  }

  function canUseRemoteApi() {
    return !isOfflinePage() && typeof window.fetch === "function";
  }

  function cloneObject(source) {
    var target = {};
    var key;
    source = source || {};
    for (key in source) {
      if (Object.prototype.hasOwnProperty.call(source, key)) {
        target[key] = source[key];
      }
    }
    return target;
  }

  function readJson(key, fallback) {
    try {
      var raw = window.localStorage.getItem(key);
      if (!raw) return fallback;
      var parsed = JSON.parse(raw);
      return parsed || fallback;
    } catch (_err) {
      return fallback;
    }
  }

  function writeJson(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (_err) {
      // ignore
    }
  }

  function normalizeFavorites(items) {
    if (!Array.isArray(items)) return [];
    return items
      .filter(function (toolId) {
        return typeof toolId === "string" && hasTool(toolId);
      })
      .slice(0, FAVORITES_LIMIT);
  }

  function normalizeRecents(items) {
    if (!Array.isArray(items)) return [];
    return items
      .filter(function (entry) {
        return (
          entry &&
          typeof entry.id === "string" &&
          hasTool(entry.id)
        );
      })
      .map(function (entry) {
        return {
          id: entry.id,
          openedAt: Number.isFinite(entry.openedAt) ? entry.openedAt : Date.now()
        };
      })
      .slice(0, RECENTS_LIMIT);
  }

  function readLocalFavorites() {
    return normalizeFavorites(readJson(FAVORITES_KEY, []));
  }

  function writeLocalFavorites(favorites) {
    writeJson(FAVORITES_KEY, normalizeFavorites(favorites));
  }

  function readLocalRecents() {
    return normalizeRecents(readJson(RECENTS_KEY, []));
  }

  function writeLocalRecents(recents) {
    writeJson(RECENTS_KEY, normalizeRecents(recents));
  }

  function setFavorites(favorites) {
    state.favorites = normalizeFavorites(favorites);
    if (state.mode === "local") {
      writeLocalFavorites(state.favorites);
    }
  }

  function setRecents(recents) {
    state.recents = normalizeRecents(recents);
    if (state.mode === "local") {
      writeLocalRecents(state.recents);
    }
  }

  function getFavorites() {
    return state.favorites.slice();
  }

  function getRecents() {
    return state.recents.slice();
  }

  function isFavorite(toolId) {
    return getFavorites().indexOf(toolId) !== -1;
  }

  function currentPageId() {
    var path = window.location.pathname || "";
    var last = path.split("/").pop() || "";
    if (!last) return HOME_PAGE_ID;
    if (/\.html$/i.test(last)) {
      last = last.replace(/\.html$/i, "");
    }
    return decodeURIComponent(last || HOME_PAGE_ID);
  }

  function getToolHref(toolId) {
    var catalog = getCatalog();
    if (!catalog) return "#";
    return catalog.getToolHref(toolId);
  }

  function parseBackendTimestamp(value) {
    if (typeof value !== "string" || !value) return Date.now();
    var normalized = value.indexOf("T") === -1 ? value.replace(" ", "T") : value;
    if (!/[zZ]|[+-]\d{2}:\d{2}$/.test(normalized)) {
      normalized += "Z";
    }
    var parsed = Date.parse(normalized);
    return Number.isFinite(parsed) ? parsed : Date.now();
  }

  function buildApiHeaders(extraHeaders) {
    var headers = cloneObject(extraHeaders);
    headers.Accept = headers.Accept || "application/json";
    if (state.csrfToken && !headers["X-CSRF-Token"]) {
      headers["X-CSRF-Token"] = state.csrfToken;
    }
    return headers;
  }

  function fetchJson(url, options) {
    options = options || {};
    options.headers = buildApiHeaders(options.headers);

    return window.fetch(url, options).then(function (response) {
      var contentType = response.headers.get("content-type") || "";
      var isJson = contentType.indexOf("application/json") !== -1;

      if (!response.ok) {
        if (!isJson) {
          throw new Error("HTTP " + response.status);
        }

        return response.json().then(function (payload) {
          var error = new Error(
            (payload && payload.message) || ("HTTP " + response.status)
          );
          error.status = response.status;
          error.payload = payload;
          throw error;
        });
      }

      if (response.status === 204 || !isJson) {
        return null;
      }

      return response.json();
    });
  }

  function loadRemoteSession() {
    if (!canUseRemoteApi()) {
      state.mode = "local";
      state.authenticated = false;
      state.csrfToken = "";
      setFavorites(readLocalFavorites());
      setRecents(readLocalRecents());
      return Promise.resolve();
    }

    setFavorites(readLocalFavorites());
    setRecents(readLocalRecents());

    return fetchJson(API_BASE + "/me")
      .then(function (payload) {
        state.csrfToken = payload && payload.csrf_token ? payload.csrf_token : "";
        state.authenticated = !!(payload && payload.authenticated);
        state.mode = state.authenticated ? "remote" : "local";

        if (!state.authenticated) {
          setFavorites(readLocalFavorites());
          setRecents(readLocalRecents());
          return null;
        }

        return Promise.all([
          fetchJson(API_BASE + "/favorites/tools"),
          fetchJson(API_BASE + "/recents?activity_type=open_tool&limit=" + RECENTS_LIMIT)
        ]).then(function (responses) {
          var favoritesPayload = responses[0] || {};
          var recentsPayload = responses[1] || {};

          setFavorites(
            Array.isArray(favoritesPayload.items)
              ? favoritesPayload.items.map(function (item) {
                  return item.tool_id;
                })
              : []
          );

          setRecents(
            Array.isArray(recentsPayload.items)
              ? recentsPayload.items
                  .filter(function (item) {
                    return item && typeof item.tool_id === "string";
                  })
                  .map(function (item) {
                    return {
                      id: item.tool_id,
                      openedAt: parseBackendTimestamp(item.created_at)
                    };
                  })
              : []
          );

          return null;
        });
      })
      .catch(function () {
        state.mode = "local";
        state.authenticated = false;
        state.csrfToken = "";
        setFavorites(readLocalFavorites());
        setRecents(readLocalRecents());
      });
  }

  function formatOpenedAt(timestamp) {
    if (!timestamp || !Number.isFinite(timestamp)) return "Abierto recientemente";
    var diffMs = Math.max(0, Date.now() - timestamp);
    var diffMin = Math.floor(diffMs / 60000);
    if (diffMin < 1) return "Hace menos de 1 min";
    if (diffMin < 60) return "Hace " + diffMin + " min";
    var diffHour = Math.floor(diffMin / 60);
    if (diffHour < 24) return "Hace " + diffHour + " h";
    var diffDay = Math.floor(diffHour / 24);
    return "Hace " + diffDay + " d";
  }

  function clearNode(node) {
    while (node.firstChild) {
      node.removeChild(node.firstChild);
    }
  }

  function createFavoriteToggle(toolId) {
    var button = document.createElement("button");
    button.type = "button";
    button.className = "quick-tool-action";
    button.setAttribute("data-favorite-id", toolId);
    button.setAttribute("aria-pressed", isFavorite(toolId) ? "true" : "false");
    button.textContent = isFavorite(toolId) ? "Quitar" : "Favorito";
    if (isFavorite(toolId)) {
      button.classList.add("is-active");
    }
    if (state.pendingFavoriteIds[toolId]) {
      button.disabled = true;
    }
    return button;
  }

  function createQuickToolItem(toolId, noteText) {
    var tool = getTool(toolId);
    if (!tool) return null;

    var item = document.createElement("div");
    item.className = "quick-tool-item";

    var link = document.createElement("a");
    link.className = "quick-tool-link";
    link.href = getToolHref(toolId);

    var copy = document.createElement("div");
    copy.className = "quick-tool-copy";

    var title = document.createElement("strong");
    title.className = "quick-tool-title";
    title.textContent = tool.title;

    var metaLine = document.createElement("span");
    metaLine.className = "quick-tool-meta";
    metaLine.textContent = tool.quickMeta || tool.cardMeta || tool.mode || "";

    copy.appendChild(title);
    copy.appendChild(metaLine);

    if (noteText) {
      var note = document.createElement("span");
      note.className = "quick-tool-note";
      note.textContent = noteText;
      copy.appendChild(note);
    }

    link.appendChild(copy);
    item.appendChild(link);
    item.appendChild(createFavoriteToggle(toolId));
    return item;
  }

  function renderQuickList(listId, emptyId, entries, noteFactory) {
    var listNode = document.getElementById(listId);
    var emptyNode = document.getElementById(emptyId);
    if (!listNode || !emptyNode) return;

    clearNode(listNode);

    if (!entries.length) {
      emptyNode.classList.remove("hidden");
      return;
    }

    emptyNode.classList.add("hidden");

    entries.forEach(function (entry) {
      var toolId = typeof entry === "string" ? entry : entry.id;
      var noteText = noteFactory ? noteFactory(entry) : "";
      var item = createQuickToolItem(toolId, noteText);
      if (item) {
        listNode.appendChild(item);
      }
    });
  }

  function renderHomeQuickAccess() {
    if (!document.getElementById("quickRecentList") && !document.getElementById("quickFavoriteList")) {
      return;
    }

    renderQuickList("quickRecentList", "quickRecentEmpty", getRecents(), function (entry) {
      return formatOpenedAt(entry.openedAt);
    });

    renderQuickList("quickFavoriteList", "quickFavoriteEmpty", getFavorites(), function () {
      return state.authenticated ? "Sincronizado con tu cuenta" : "Guardado en este dispositivo";
    });
  }

  function updateFavoriteFab(toolId) {
    var button = document.getElementById("toolFavoriteFab");
    if (!button) return;

    if (!hasTool(toolId)) {
      button.classList.add("hidden");
      return;
    }

    var active = isFavorite(toolId);
    button.classList.remove("hidden");
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-pressed", active ? "true" : "false");
    button.textContent = active ? "Quitar favorito" : "Guardar favorito";
    button.setAttribute("data-tool-id", toolId);
    button.disabled = !!state.pendingFavoriteIds[toolId];
  }

  function refreshUi() {
    renderHomeQuickAccess();
    updateFavoriteFab(currentPageId());
  }

  function setFavoritePending(toolId, pending) {
    if (pending) {
      state.pendingFavoriteIds[toolId] = true;
    } else {
      delete state.pendingFavoriteIds[toolId];
    }
    refreshUi();
  }

  function rememberCurrentTool(toolId) {
    if (!hasTool(toolId)) return Promise.resolve();

    var recents = getRecents().filter(function (entry) {
      return entry.id !== toolId;
    });
    recents.unshift({
      id: toolId,
      openedAt: Date.now()
    });
    setRecents(recents);

    if (state.mode !== "remote") {
      return Promise.resolve();
    }

    return fetchJson(API_BASE + "/recents", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        tool_id: toolId,
        activity_type: "open_tool"
      })
    }).then(function (payload) {
      if (!payload || !payload.item || payload.item.tool_id !== toolId) {
        return null;
      }

      var synced = getRecents().filter(function (entry) {
        return entry.id !== toolId;
      });
      synced.unshift({
        id: toolId,
        openedAt: parseBackendTimestamp(payload.item.created_at)
      });
      setRecents(synced);
      return null;
    }).catch(function () {
      return null;
    });
  }

  function addFavorite(toolId) {
    var favorites = getFavorites().filter(function (entry) {
      return entry !== toolId;
    });
    favorites.unshift(toolId);
    setFavorites(favorites);
  }

  function removeFavorite(toolId) {
    setFavorites(
      getFavorites().filter(function (entry) {
        return entry !== toolId;
      })
    );
  }

  function toggleFavorite(toolId) {
    if (!hasTool(toolId)) {
      return Promise.resolve(false);
    }
    if (state.pendingFavoriteIds[toolId]) {
      return Promise.resolve(isFavorite(toolId));
    }

    var wasFavorite = isFavorite(toolId);
    setFavoritePending(toolId, true);

    if (state.mode !== "remote") {
      if (wasFavorite) {
        removeFavorite(toolId);
      } else {
        addFavorite(toolId);
      }
      setFavoritePending(toolId, false);
      return Promise.resolve(!wasFavorite);
    }

    return fetchJson(
      API_BASE + "/favorites/tools/" + encodeURIComponent(toolId),
      wasFavorite
        ? {
            method: "DELETE"
          }
        : {
            method: "PUT",
            headers: {
              "Content-Type": "application/json"
            },
            body: JSON.stringify({
              sort_order: 0
            })
          }
    )
      .then(function () {
        if (wasFavorite) {
          removeFavorite(toolId);
        } else {
          addFavorite(toolId);
        }
        return !wasFavorite;
      })
      .catch(function () {
        return wasFavorite;
      })
      .then(function (result) {
        setFavoritePending(toolId, false);
        return result;
      });
  }

  function bindFavoriteFab(toolId) {
    var button = document.getElementById("toolFavoriteFab");
    if (!button || !hasTool(toolId)) return;

    button.addEventListener("click", function () {
      toggleFavorite(toolId).then(function () {
        refreshUi();
      });
    });
  }

  function bindQuickAccessActions() {
    document.addEventListener("click", function (event) {
      var trigger = event.target.closest("[data-favorite-id]");
      if (!trigger) return;
      event.preventDefault();
      var toolId = trigger.getAttribute("data-favorite-id") || "";
      if (!hasTool(toolId)) return;
      toggleFavorite(toolId).then(function () {
        refreshUi();
      });
    });
  }

  function init() {
    if (!getCatalog()) return;

    var pageId = currentPageId();

    bindQuickAccessActions();
    bindFavoriteFab(pageId);

    loadRemoteSession()
      .then(function () {
        refreshUi();
        if (!hasTool(pageId)) {
          return null;
        }
        return rememberCurrentTool(pageId).then(function () {
          refreshUi();
        });
      })
      .catch(function () {
        refreshUi();
      });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
