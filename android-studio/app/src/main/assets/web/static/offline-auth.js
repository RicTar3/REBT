(function () {
  "use strict";

  var AUTH_PAGES = {
    "login.html": true,
    "register.html": true,
  };
  var PROTECTED_PAGES = {
    "Ajustes.html": true,
  };

  function pageName() {
    var p = window.location.pathname || "";
    var name = p.split("/").pop() || "index.html";
    return name;
  }

  function normalizeNext(nextValue) {
    if (!nextValue) return "";
    var n = String(nextValue).trim();
    if (!n) return "";
    if (/^[a-z]+:/i.test(n)) return "";
    if (n.indexOf("//") === 0) return "";
    if (n.charAt(0) === "/") n = n.slice(1);
    if (!/^[\w\-./?=&%]+$/.test(n)) return "";
    return n || "";
  }

  function getNextFromUrl() {
    try {
      var params = new URLSearchParams(window.location.search || "");
      return normalizeNext(params.get("next"));
    } catch (e) {
      return "";
    }
  }

  function navigateTo(file, replace) {
    if (!file) return;
    if (replace) {
      window.location.replace(file);
    } else {
      window.location.href = file;
    }
  }

  function bridgeAvailable() {
    return !!(window.AndroidAuth && typeof window.AndroidAuth.isLoggedIn === "function");
  }

  function isLoggedIn() {
    try {
      if (!bridgeAvailable()) return false;
      return !!window.AndroidAuth.isLoggedIn();
    } catch (e) {
      return false;
    }
  }

  function getCurrentUser() {
    try {
      if (!bridgeAvailable() || typeof window.AndroidAuth.getCurrentUser !== "function") return "";
      return String(window.AndroidAuth.getCurrentUser() || "").trim();
    } catch (e) {
      return "";
    }
  }

  function parseBridgeResponse(raw) {
    if (typeof raw === "boolean") return { ok: raw, message: raw ? "" : "Error" };
    if (typeof raw !== "string") return { ok: false, message: "Respuesta invalida." };
    try {
      return JSON.parse(raw);
    } catch (e) {
      return { ok: false, message: raw || "Error interno." };
    }
  }

  function callBridge(method) {
    if (!bridgeAvailable() || typeof window.AndroidAuth[method] !== "function") {
      return { ok: false, message: "Auth nativa no disponible." };
    }
    var args = Array.prototype.slice.call(arguments, 1);
    try {
      var raw = window.AndroidAuth[method].apply(window.AndroidAuth, args);
      return parseBridgeResponse(raw);
    } catch (e) {
      return { ok: false, message: "Error en autenticacion local." };
    }
  }

  function ensureMessageBox() {
    var box = document.querySelector(".offline-auth-msg");
    if (box) return box;

    box = document.createElement("div");
    box.className = "offline-auth-msg";
    box.style.margin = "0 0 10px";
    box.style.padding = "8px 10px";
    box.style.borderRadius = "8px";
    box.style.fontSize = "0.78rem";
    box.style.lineHeight = "1.25";

    var host =
      document.querySelector(".auth-form") ||
      document.querySelector(".card-inner") ||
      document.querySelector("main") ||
      document.body;

    if (host.firstChild) {
      host.insertBefore(box, host.firstChild);
    } else {
      host.appendChild(box);
    }
    return box;
  }

  function showMessage(message, kind) {
    var box = ensureMessageBox();
    box.textContent = message || "";
    if (kind === "ok") {
      box.style.background = "#ecfdf5";
      box.style.border = "1px solid #86efac";
      box.style.color = "#166534";
    } else {
      box.style.background = "#fef2f2";
      box.style.border = "1px solid #fca5a5";
      box.style.color = "#991b1b";
    }
  }

  function updateAuthUi() {
    var userWrap = document.querySelector(".header-user");
    var userName = document.querySelector(".header-user-name");
    var guestWrap = document.querySelector(".header-actions");
    var authEntries = Array.prototype.slice.call(document.querySelectorAll(".account-entry-auth"));
    var guestEntries = Array.prototype.slice.call(document.querySelectorAll(".account-entry-guest"));
    var logged = isLoggedIn();
    var user = getCurrentUser();

    if (userName) {
      userName.textContent = logged && user ? "Sesion: " + user : "Sesion: offline";
    }
    if (userWrap) {
      userWrap.style.display = logged ? "" : "none";
    }
    if (guestWrap) {
      guestWrap.style.display = logged ? "none" : "";
    }
    authEntries.forEach(function (node) {
      node.style.display = logged ? "" : "none";
    });
    guestEntries.forEach(function (node) {
      node.style.display = logged ? "none" : "";
    });
  }

  function bindLoginForm() {
    if (pageName() !== "login.html") return;
    var form = document.querySelector("form.auth-form");
    if (!form) return;

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var username = (document.getElementById("username") || {}).value || "";
      var password = (document.getElementById("password") || {}).value || "";
      var result = callBridge("login", username, password);
      if (!result.ok) {
        showMessage(result.message || "No se pudo iniciar sesion.", "err");
        return;
      }
      var next = getNextFromUrl();
      navigateTo(next || "index.html", true);
    });
  }

  function bindRegisterForm() {
    if (pageName() !== "register.html") return;
    var form = document.querySelector("form.auth-form");
    if (!form) return;

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var username = (document.getElementById("username") || {}).value || "";
      var password = (document.getElementById("password") || {}).value || "";
      var confirm = (document.getElementById("confirm_password") || {}).value || "";
      var result = callBridge("register", username, password, confirm);
      if (!result.ok) {
        showMessage(result.message || "No se pudo crear la cuenta.", "err");
        return;
      }
      showMessage("Cuenta creada. Entrando...", "ok");
      setTimeout(function () {
        navigateTo("index.html", true);
      }, 250);
    });
  }

  function bindLogoutForms() {
    var forms = Array.prototype.slice.call(document.querySelectorAll("form"));
    forms.forEach(function (form) {
      var btn = form.querySelector(".logout-btn");
      if (!btn) return;
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        callBridge("logout");
        navigateTo("index.html", true);
      });
    });
  }

  function applyRouteGuard() {
    var current = pageName();
    var logged = isLoggedIn();

    if (AUTH_PAGES[current]) {
      if (logged) navigateTo("index.html", true);
      return;
    }

    if (!logged && PROTECTED_PAGES[current]) {
      var next = encodeURIComponent(current + (window.location.search || ""));
      navigateTo("login.html?next=" + next, true);
    }
  }

  function init() {
    if (!bridgeAvailable()) return;
    applyRouteGuard();
    bindLoginForm();
    bindRegisterForm();
    bindLogoutForms();
    updateAuthUi();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
