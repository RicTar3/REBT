document.addEventListener("DOMContentLoaded", function () {
  const modeSelect = document.getElementById("modoProteccion");
  const systemSelect = document.getElementById("sistemaProteccion");
  const locationSelect = document.getElementById("ubicacionProteccion");
  const schemeSelect = document.getElementById("esquemaProteccion");
  const useSelect = document.getElementById("usoProteccion");
  const curveOverrideSelect = document.getElementById("curvaMagnetoProteccion");
  const diffRoleSelect = document.getElementById("funcionDiferencialProteccion");
  const diffTypeSelect = document.getElementById("tipoDiferencialProteccion");
  const diffSensitivitySelect = document.getElementById("sensibilidadDiferencialProteccion");
  const diffSelectivitySelect = document.getElementById("selectividadDiferencialProteccion");
  const ulSelect = document.getElementById("ulProteccion");
  const raGroup = document.getElementById("raGroupProteccion");
  const ulGroup = document.getElementById("ulGroupProteccion");
  const advancedToggle = document.getElementById("toggleAvanzadasProteccionBtn");
  const advancedBlock = document.getElementById("bloqueAvanzadasProteccion");

  const practiceHelp = document.getElementById("practiceHelpProteccion");
  const formulaShown = document.getElementById("formulaMostradaProteccion");
  const practiceLeft = document.getElementById("practiceLeftProteccion");
  const practiceFraction = document.getElementById("practiceFractionProteccion");
  const practiceNum = document.getElementById("practiceNumProteccion");
  const practiceDen = document.getElementById("practiceDenProteccion");
  const practiceDirect = document.getElementById("practiceDirectProteccion");

  const termP = document.getElementById("termPProteccion");
  const termIb = document.getElementById("termIbProteccion");
  const termU = document.getElementById("termUProteccion");
  const termCos = document.getElementById("termCosProteccion");
  const termEta = document.getElementById("termEtaProteccion");
  const termSqrt3 = document.getElementById("termSqrt3Proteccion");

  const inputPower = document.getElementById("inputPProteccion");
  const inputCurrent = document.getElementById("inputIbProteccion");
  const inputVoltage = document.getElementById("inputUProteccion");
  const inputCos = document.getElementById("inputCosProteccion");
  const inputEta = document.getElementById("inputEtaProteccion");
  const inputIz = document.getElementById("izProteccion");
  const inputIk = document.getElementById("ikProteccion");
  const inputRa = document.getElementById("raProteccion");

  const resultValue = document.getElementById("resultadoProteccion");
  const ibSummary = document.getElementById("ibResumenProteccion");
  const ibNote = document.getElementById("ibNotaProteccion");
  const magnetoSummary = document.getElementById("magnetoResumenProteccion");
  const magnetoNote = document.getElementById("magnetoNotaProteccion");
  const icnSummary = document.getElementById("icnResumenProteccion");
  const icnNote = document.getElementById("icnNotaProteccion");
  const diffSummary = document.getElementById("diferencialResumenProteccion");
  const diffNote = document.getElementById("diferencialNotaProteccion");
  const magnetoState = document.getElementById("estadoMagnetoProteccion");
  const diffState = document.getElementById("estadoDiferencialProteccion");
  const observation = document.getElementById("observacionProteccion");
  const explanationCard = document.getElementById("cardExplicacionProteccion");
  const explanation = document.getElementById("explicacionProteccion");
  const currentChips = document.getElementById("calibresComercialesProteccion");
  const icnChips = document.getElementById("icnComercialesProteccion");
  const focusCurve = document.getElementById("fichaCurvaProteccion");
  const focusCurveNote = document.getElementById("fichaCurvaNotaProteccion");
  const focusDiff = document.getElementById("fichaTipoProteccion");
  const focusDiffNote = document.getElementById("fichaTipoNotaProteccion");
  const focusIcn = document.getElementById("fichaIcnProteccion");
  const focusIcnNote = document.getElementById("fichaIcnNotaProteccion");

  const required = [
    modeSelect, systemSelect, locationSelect, schemeSelect, useSelect, curveOverrideSelect, diffRoleSelect, diffTypeSelect, diffSensitivitySelect, diffSelectivitySelect, ulSelect, advancedToggle, advancedBlock,
    practiceHelp, formulaShown, practiceLeft, practiceFraction, practiceNum, practiceDen, practiceDirect,
    termP, termIb, termU, termCos, termEta, termSqrt3,
    inputPower, inputCurrent, inputVoltage, inputCos, inputEta, inputIz, inputIk, inputRa,
    resultValue, ibSummary, ibNote, magnetoSummary, magnetoNote, icnSummary, icnNote,
    diffSummary, diffNote, magnetoState, diffState, observation, explanationCard, explanation,
    currentChips, icnChips, focusCurve, focusCurveNote, focusDiff, focusDiffNote, focusIcn, focusIcnNote,
  ];
  if (required.some(function (node) { return !node; })) return;

  const STANDARD_CURRENTS = [2, 4, 6, 10, 16, 20, 25, 32, 40, 50, 63, 80, 100];
  const STANDARD_ICN = [4.5, 6, 10, 15, 25];
  const RCD_ROLE_LABELS = {
    personas: "proteccion de personas",
    selectivo: "cabecera selectiva",
    incendio: "proteccion contra incendio",
    no: "sin diferencial automatico",
  };
  const LOAD_PROFILES = {
    iluminacion: {
      curve: "B",
      curveNote: "Carga poco inductiva y con arranque suave.",
      rcdType: "A",
      rcdNote: "Tipo A recomendado como criterio conservador en alumbrado moderno.",
    },
    tomas: {
      curve: "C",
      curveNote: "Uso general con pequenas puntas de arranque.",
      rcdType: "A",
      rcdNote: "Tipo A adecuado para tomas y equipos con electronica habitual.",
    },
    general: {
      curve: "C",
      curveNote: "Circuito mixto con puntas moderadas.",
      rcdType: "A",
      rcdNote: "Tipo A recomendado para instalaciones de uso mixto.",
    },
    motor: {
      curve: "D",
      curveNote: "Se privilegia el disparo magnetico frente a picos de arranque.",
      rcdType: "A",
      rcdNote: "Tipo A habitual salvo prescripcion especifica del fabricante.",
    },
    climatizacion: {
      curve: "C",
      curveNote: "Compresores domesticos e inverter ligero suelen resolverse con curva C.",
      rcdType: "F",
      rcdNote: "Tipo F orientativo para equipos inverter monofasicos.",
    },
    variador: {
      curve: "C",
      curveNote: "Electronica de potencia con disparo generalista.",
      rcdType: "B",
      rcdNote: "Tipo B orientativo cuando puede haber componente continua residual.",
    },
    ve: {
      curve: "C",
      curveNote: "Linea dedicada de recarga, normalmente con curva C.",
      rcdType: "B",
      rcdNote: "Tipo B orientativo, o A-EV equivalente segun fabricante.",
    },
  };
  const API_BASE = "/api/v1";
  const TOOL_ID = "Protecciones";
  const ENGINE_URL = "/api/v1/engines/protecciones/run";
  let engineRequestSeq = 0;
  let engineDebounceId = 0;
  const workspaceState = {
    ready: false,
    available: false,
    authenticated: false,
    busy: false,
    statusMessage: "",
    statusTone: "",
    projects: [],
    selectedProjectId: null,
    scenarios: [],
    calculations: [],
    latestFormState: null,
    latestEnginePayload: null,
    latestResult: null,
    workspaceBound: false,
  };

  function isOfflinePage() {
    const path = window.location.pathname || "";
    return (
      window.location.protocol === "file:" ||
      /\.html$/i.test(path) ||
      path.indexOf("/android_asset/") !== -1 ||
      path.indexOf("/assets/web/") !== -1
    );
  }

  function getCsrfToken() {
    const meta = document.querySelector('meta[name="rebt-csrf-token"]');
    return meta ? (meta.getAttribute("content") || "") : "";
  }

  function canUseBackendEngine() {
    return !isOfflinePage() && typeof window.fetch === "function" && !!getCsrfToken();
  }

  function canUseWorkspaceApi() {
    return !isOfflinePage() && typeof window.fetch === "function";
  }

  function toNumber(value) {
    if (value == null) return null;
    const raw = String(value).trim().replace(/\s/g, "");
    if (!raw) return null;

    if (raw.includes(",") && raw.includes(".")) {
      if (raw.lastIndexOf(",") > raw.lastIndexOf(".")) {
        return parseFloat(raw.replace(/\./g, "").replace(",", ".")) || null;
      }
      return parseFloat(raw.replace(/,/g, "")) || null;
    }

    const parsed = parseFloat(raw.replace(",", "."));
    return Number.isFinite(parsed) ? parsed : null;
  }

  function formatNumber(value, minDigits, maxDigits) {
    return Number(value).toLocaleString("es-ES", {
      minimumFractionDigits: minDigits,
      maximumFractionDigits: maxDigits,
    });
  }

  function formatAmp(value) {
    return formatNumber(value, 2, 2) + " A";
  }

  function formatAmpCompact(value) {
    return formatNumber(value, 0, 2) + " A";
  }

  function formatVoltage(value) {
    return formatNumber(value, 0, 1) + " V";
  }

  function formatOhm(value) {
    return formatNumber(value, 0, 1) + " ohm";
  }

  function formatKa(value) {
    return formatNumber(value, value % 1 ? 1 : 0, 1) + " kA";
  }

  function formatSensitivity(valueA) {
    if (!(valueA > 0)) return "-";
    const milliAmp = valueA * 1000;
    if (milliAmp >= 1000) {
      return formatNumber(valueA, 0, 2) + " A";
    }
    return formatNumber(milliAmp, 0, 0) + " mA";
  }

  function deepClone(value) {
    if (value == null) return value;
    try {
      return JSON.parse(JSON.stringify(value));
    } catch (_err) {
      return value;
    }
  }

  function createDot() {
    const dot = document.createElement("span");
    dot.className = "practice-dot";
    dot.textContent = "\u00b7";
    return dot;
  }

  function emptyNode(node) {
    while (node.firstChild) node.removeChild(node.firstChild);
  }

  function escapeHtml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function adjustFractions() {
    document.querySelectorAll(".formula-frac, .practice-frac").forEach(function (fraction) {
      const numerator = fraction.querySelector(".num");
      const denominator = fraction.querySelector(".den");
      if (!numerator || !denominator) return;
      numerator.style.minWidth = "0";
      denominator.style.minWidth = "0";
      const width = Math.max(numerator.scrollWidth, denominator.scrollWidth);
      numerator.style.minWidth = width + "px";
      denominator.style.minWidth = width + "px";
    });
  }

  function setBadge(node, text, tone) {
    node.textContent = text;
    node.className = "protecciones-badge";
    if (tone) node.classList.add("is-" + tone);
  }

  function renderChipSet(container, values, activeValue, suffix) {
    container.innerHTML = values.map(function (value) {
      const active = activeValue != null && Math.abs(Number(activeValue) - Number(value)) < 0.001;
      return '<span class="protecciones-chip' + (active ? " is-active" : "") + '">' +
        formatNumber(value, value % 1 ? 1 : 0, 1) + (suffix || "") +
        "</span>";
    }).join("");
  }

  function highlightQuickRows(selector, activeValue) {
    document.querySelectorAll(selector).forEach(function (row) {
      row.classList.toggle("is-active", row.getAttribute("data-curve-row") === activeValue || row.getAttribute("data-type-row") === activeValue);
    });
  }

  function syncVoltageSuggestion(force) {
    const suggested = systemSelect.value === "tri" ? 400 : 230;
    const currentValue = toNumber(inputVoltage.value);
    if (force || currentValue == null || Math.abs(currentValue - 230) < 0.01 || Math.abs(currentValue - 400) < 0.01) {
      inputVoltage.value = String(suggested);
    }
  }

  function renderCriteria() {
    const currentFormula = modeSelect.value === "potencia"
      ? (systemSelect.value === "tri"
        ? "Ib = P / (&#8730;3 &middot; U &middot; cos&phi; &middot; &eta;)"
        : "Ib = P / (U &middot; cos&phi; &middot; &eta;)")
      : "Ib = dato directo de carga";

    const differentialLine = schemeSelect.value === "TT"
      ? '<div class="protecciones-criteria-line"><span class="protecciones-criteria-tag">TT</span><span class="formula-equation">Ra &middot; I&#916;n &le; UL</span></div>'
      : '<div class="protecciones-criteria-line"><span class="protecciones-criteria-tag">RCD</span><span class="formula-equation">Seg&uacute;n uso y continuidad</span></div>';

    formulaShown.innerHTML =
      '<span class="formula-prefix">1. Intensidad de carga</span>' +
      '<div class="math-line"><span class="formula-equation">' + currentFormula + "</span></div>" +
      '<span class="protecciones-criteria-note">2. Comprobaciones de selecci&oacute;n</span>' +
      '<div class="protecciones-criteria-line"><span class="protecciones-criteria-tag">MT</span><span class="formula-equation">Ib &le; In &le; Iz</span></div>' +
      '<div class="protecciones-criteria-line"><span class="protecciones-criteria-tag">Icn</span><span class="formula-equation">Icn &ge; Ik</span></div>' +
      differentialLine;
  }

  function renderPracticeFormula() {
    emptyNode(practiceNum);
    emptyNode(practiceDen);
    emptyNode(practiceDirect);

    if (modeSelect.value === "potencia") {
      practiceHelp.textContent = "Completa la carga. cosφ y η = 1 si no aplican.";
      practiceLeft.textContent = "Ib =";
      practiceFraction.classList.remove("hidden");
      practiceDirect.classList.add("hidden");
      practiceNum.appendChild(termP);
      if (systemSelect.value === "tri") {
        practiceDen.appendChild(termSqrt3);
        practiceDen.appendChild(createDot());
      }
      practiceDen.appendChild(termU);
      practiceDen.appendChild(createDot());
      practiceDen.appendChild(termCos);
      practiceDen.appendChild(createDot());
      practiceDen.appendChild(termEta);
    } else {
      practiceHelp.textContent = "Introduce Ib y revisa la proteccion propuesta.";
      practiceLeft.textContent = "Ib =";
      practiceFraction.classList.add("hidden");
      practiceDirect.classList.remove("hidden");
      practiceDirect.appendChild(termIb);
    }

    adjustFractions();
  }

  function updateSchemeState() {
    const isTT = schemeSelect.value === "TT";
    inputRa.disabled = !isTT;
    ulSelect.disabled = !isTT;
    if (raGroup) raGroup.classList.toggle("is-muted", !isTT);
    if (ulGroup) ulGroup.classList.toggle("is-muted", !isTT);
  }

  function updateAdvancedToggleLabel() {
    if (!advancedToggle || !advancedBlock) return;
    const open = !advancedBlock.classList.contains("hidden");
    advancedToggle.textContent = open ? "Ocultar avanzadas" : "Opciones avanzadas";
    advancedToggle.setAttribute("aria-expanded", open ? "true" : "false");
  }

  function getLoadProfile() {
    return LOAD_PROFILES[useSelect.value] || LOAD_PROFILES.general;
  }

  function getAdvancedSettings() {
    const sensitivityRaw = diffSensitivitySelect.value;
    return {
      location: locationSelect.value || "final",
      curveOverride: curveOverrideSelect.value || "auto",
      diffTypeOverride: diffTypeSelect.value || "auto",
      diffSensitivityOverride: sensitivityRaw !== "auto" ? toNumber(sensitivityRaw) : null,
      diffSelectivity: diffSelectivitySelect.value || "auto",
    };
  }

  function getSelectedUseLabel() {
    const option = useSelect.options[useSelect.selectedIndex];
    return option ? option.textContent || "" : "";
  }

  function buildEnginePayload() {
    return {
      mode: modeSelect.value || "potencia",
      system: systemSelect.value || "mono",
      use: useSelect.value || "general",
      scheme: schemeSelect.value || "TT",
      diff_role: diffRoleSelect.value || "personas",
      power: toNumber(inputPower.value),
      current: toNumber(inputCurrent.value),
      voltage: toNumber(inputVoltage.value),
      cos_phi: toNumber(inputCos.value),
      efficiency: toNumber(inputEta.value),
      iz: toNumber(inputIz.value),
      ik: toNumber(inputIk.value),
      ra: toNumber(inputRa.value),
      ul: toNumber(ulSelect.value) || 50,
      advanced: {
        location: locationSelect.value || "final",
        curve_override: curveOverrideSelect.value || "auto",
        diff_type_override: diffTypeSelect.value || "auto",
        diff_sensitivity_override: diffSensitivitySelect.value !== "auto" ? toNumber(diffSensitivitySelect.value) : null,
        diff_selectivity: diffSelectivitySelect.value || "auto",
      },
    };
  }

  function fetchJson(url, options) {
    options = options || {};
    options.headers = Object.assign(
      {
        "Accept": "application/json",
      },
      options.headers || {}
    );

    if (getCsrfToken() && !options.headers["X-CSRF-Token"]) {
      options.headers["X-CSRF-Token"] = getCsrfToken();
    }

    return window.fetch(url, options).then(function (response) {
      const contentType = response.headers.get("content-type") || "";
      const isJson = contentType.indexOf("application/json") !== -1;
      if (!response.ok) {
        if (!isJson) {
          throw new Error("HTTP " + response.status);
        }
        return response.json().then(function (payloadError) {
          throw new Error((payloadError && payloadError.message) || ("HTTP " + response.status));
        });
      }
      if (!isJson) {
        throw new Error("Invalid engine response.");
      }
      return response.status === 204 ? null : response.json();
    });
  }

  function fetchEngineResult(payload) {
    return fetchJson(ENGINE_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });
  }

  function buildRemoteExplanationHtml(engineResponse) {
    const parts = [];
    const explanations = Array.isArray(engineResponse.explanations) ? engineResponse.explanations : [];
    const warnings = Array.isArray(engineResponse.warnings) ? engineResponse.warnings : [];

    explanations.forEach(function (item, index) {
      parts.push("<p><strong>" + (index + 1) + ".</strong> " + escapeHtml(item) + "</p>");
    });

    if (warnings.length) {
      parts.push("<p><strong>Avisos</strong></p>");
      warnings.forEach(function (item) {
        parts.push("<p class='exp-highlight'>" + escapeHtml(item) + "</p>");
      });
    }

    return parts.join("");
  }

  function getWorkspaceNodes() {
    return {
      card: document.getElementById("proteccionesWorkspaceCard"),
      meta: document.getElementById("proteccionesWorkspaceMeta"),
      guestHint: document.getElementById("proteccionesGuestHint"),
      actions: document.getElementById("proteccionesWorkspaceActions"),
      projectSelect: document.getElementById("proteccionesProjectSelect"),
      createProjectBtn: document.getElementById("proteccionesCreateProjectBtn"),
      saveName: document.getElementById("proteccionesSaveName"),
      saveScenarioBtn: document.getElementById("proteccionesSaveScenarioBtn"),
      saveCalculationBtn: document.getElementById("proteccionesSaveCalculationBtn"),
      status: document.getElementById("proteccionesSaveStatus"),
      scenarioList: document.getElementById("proteccionesScenarioList"),
      scenarioEmpty: document.getElementById("proteccionesScenarioEmpty"),
      calculationList: document.getElementById("proteccionesCalculationList"),
      calculationEmpty: document.getElementById("proteccionesCalculationEmpty"),
    };
  }

  function setWorkspaceStatus(message, tone) {
    workspaceState.statusMessage = message || "";
    workspaceState.statusTone = tone || "";
    renderWorkspace();
  }

  function getSelectedProjectId() {
    return Number.isInteger(workspaceState.selectedProjectId)
      ? workspaceState.selectedProjectId
      : null;
  }

  function normalizeProjectId(value) {
    const numeric = parseInt(value, 10);
    return Number.isInteger(numeric) && numeric > 0 ? numeric : null;
  }

  function collectFormState() {
    const state = {};
    [
      "modoProteccion",
      "sistemaProteccion",
      "usoProteccion",
      "inputPProteccion",
      "inputIbProteccion",
      "inputUProteccion",
      "inputCosProteccion",
      "inputEtaProteccion",
      "izProteccion",
      "ikProteccion",
      "ubicacionProteccion",
      "esquemaProteccion",
      "curvaMagnetoProteccion",
      "funcionDiferencialProteccion",
      "tipoDiferencialProteccion",
      "sensibilidadDiferencialProteccion",
      "selectividadDiferencialProteccion",
      "raProteccion",
      "ulProteccion",
    ].forEach(function (fieldId) {
      const node = document.getElementById(fieldId);
      if (!node) return;
      state[fieldId] = node.value;
    });

    state._advancedOpen = !advancedBlock.classList.contains("hidden");
    return state;
  }

  function refreshUiFromFormState(recalculate) {
    renderCriteria();
    renderPracticeFormula();
    updateSchemeState();
    updateAdvancedToggleLabel();
    if (recalculate !== false) {
      calculate();
    }
  }

  function applyFormState(statePayload, options) {
    const rawState =
      statePayload && typeof statePayload === "object" && statePayload.form_state
        ? statePayload.form_state
        : statePayload;
    if (!rawState || typeof rawState !== "object") return false;

    Object.keys(rawState).forEach(function (fieldId) {
      if (fieldId === "_advancedOpen") return;
      const node = document.getElementById(fieldId);
      if (!node) return;
      node.value = rawState[fieldId];
    });

    if (typeof rawState._advancedOpen === "boolean") {
      advancedBlock.classList.toggle("hidden", !rawState._advancedOpen);
    }

    refreshUiFromFormState(!(options && options.skipCalculate));
    return true;
  }

  function formatSavedTime(value) {
    if (!value) return "Sin fecha";
    const raw = String(value);
    const normalized = raw.indexOf("T") === -1 ? raw.replace(" ", "T") + "Z" : raw;
    const timestamp = Date.parse(normalized);
    if (!Number.isFinite(timestamp)) return "Sin fecha";
    return new Date(timestamp).toLocaleString("es-ES", {
      day: "2-digit",
      month: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  function buildContextSignature() {
    return [
      "protecciones",
      modeSelect.value || "sin-modo",
      systemSelect.value || "sin-sistema",
      useSelect.value || "sin-uso",
      schemeSelect.value || "sin-esquema",
      inputVoltage.value || "0",
      inputIz.value || "0",
      inputIk.value || "0",
    ].join("|");
  }

  function buildSaveName(kind) {
    const nodes = getWorkspaceNodes();
    const manualName = nodes.saveName ? nodes.saveName.value.trim() : "";
    if (manualName) return manualName;

    const parts = [kind === "scenario" ? "Escenario" : "Calculo"];
    const useText = getSelectedUseLabel();
    if (useText) parts.push(useText);
    const ibValue = modeSelect.value === "intensidad" ? toNumber(inputCurrent.value) : calculateIb().ib;
    if (ibValue > 0) {
      parts.push("Ib " + formatAmpCompact(ibValue));
    }
    return parts.join(" | ");
  }

  function isCurrentResultFresh() {
    if (!workspaceState.latestFormState) return false;
    try {
      return JSON.stringify(collectFormState()) === JSON.stringify(workspaceState.latestFormState);
    } catch (_err) {
      return false;
    }
  }

  function renderSavedList(items, type, listNode, emptyNode) {
    if (!listNode || !emptyNode) return;
    listNode.innerHTML = "";

    if (!items.length) {
      emptyNode.classList.remove("hidden");
      return;
    }

    emptyNode.classList.add("hidden");
    items.forEach(function (item) {
      const wrapper = document.createElement("article");
      wrapper.className = "protecciones-saved-item";

      const copy = document.createElement("div");
      copy.className = "protecciones-saved-copy";

      const title = document.createElement("strong");
      title.className = "protecciones-saved-title";
      title.textContent = type === "scenario" ? item.name : item.title;

      const meta = document.createElement("span");
      meta.className = "protecciones-saved-meta";
      meta.textContent = formatSavedTime(item.updated_at || item.created_at);

      copy.appendChild(title);
      copy.appendChild(meta);

      if (type === "calculation" && item.summary_text) {
        const summary = document.createElement("span");
        summary.className = "protecciones-saved-summary";
        summary.textContent = item.summary_text;
        copy.appendChild(summary);
      }

      const actions = document.createElement("div");
      actions.className = "protecciones-saved-actions";

      const openButton = document.createElement("button");
      openButton.type = "button";
      openButton.className = "protecciones-saved-open";
      openButton.textContent = "Abrir";
      openButton.disabled = !!workspaceState.busy;
      openButton.setAttribute(
        type === "scenario" ? "data-load-scenario-id" : "data-load-calculation-id",
        String(item.id)
      );

      const renameButton = document.createElement("button");
      renameButton.type = "button";
      renameButton.className = "protecciones-saved-action";
      renameButton.textContent = "Renombrar";
      renameButton.disabled = !!workspaceState.busy;
      renameButton.setAttribute(
        type === "scenario" ? "data-rename-scenario-id" : "data-rename-calculation-id",
        String(item.id)
      );

      const deleteButton = document.createElement("button");
      deleteButton.type = "button";
      deleteButton.className = "protecciones-saved-action is-danger";
      deleteButton.textContent = "Borrar";
      deleteButton.disabled = !!workspaceState.busy;
      deleteButton.setAttribute(
        type === "scenario" ? "data-delete-scenario-id" : "data-delete-calculation-id",
        String(item.id)
      );

      actions.appendChild(openButton);
      actions.appendChild(renameButton);
      actions.appendChild(deleteButton);

      wrapper.appendChild(copy);
      wrapper.appendChild(actions);
      listNode.appendChild(wrapper);
    });
  }

  function renderWorkspace() {
    const nodes = getWorkspaceNodes();
    if (!nodes.card) return;

    if (!workspaceState.available) {
      if (nodes.meta) {
        nodes.meta.textContent = "El guardado de trabajo solo esta disponible en la app web.";
      }
      if (nodes.guestHint) {
        nodes.guestHint.classList.add("hidden");
      }
      if (nodes.actions) {
        nodes.actions.classList.add("hidden");
      }
      return;
    }

    if (nodes.meta) {
      nodes.meta.textContent = workspaceState.authenticated
        ? "Escenarios y calculos sincronizados con tu cuenta."
        : "Accede para guardar escenarios y calculos en backend.";
    }

    if (nodes.guestHint) {
      nodes.guestHint.classList.toggle("hidden", workspaceState.authenticated);
    }

    if (nodes.actions) {
      nodes.actions.classList.toggle("hidden", !workspaceState.authenticated);
    }

    if (nodes.projectSelect) {
      const currentValue = String(getSelectedProjectId() || "");
      nodes.projectSelect.innerHTML = "";

      const defaultOption = document.createElement("option");
      defaultOption.value = "";
      defaultOption.textContent = "Sin proyecto";
      nodes.projectSelect.appendChild(defaultOption);

      workspaceState.projects.forEach(function (project) {
        const option = document.createElement("option");
        option.value = String(project.id);
        option.textContent = project.site_name
          ? project.name + " · " + project.site_name
          : project.name;
        if (String(project.id) === currentValue) {
          option.selected = true;
        }
        nodes.projectSelect.appendChild(option);
      });

      nodes.projectSelect.disabled = !workspaceState.authenticated || workspaceState.busy;
    }

    if (nodes.createProjectBtn) {
      nodes.createProjectBtn.disabled =
        !workspaceState.ready ||
        !workspaceState.authenticated ||
        workspaceState.busy;
    }

    if (nodes.status) {
      nodes.status.textContent = workspaceState.statusMessage || "";
      nodes.status.className = "practice-help protecciones-save-status";
      if (workspaceState.statusTone) {
        nodes.status.classList.add("is-" + workspaceState.statusTone);
      }
      nodes.status.classList.toggle("hidden", !workspaceState.statusMessage);
    }

    if (nodes.saveScenarioBtn) {
      nodes.saveScenarioBtn.disabled =
        !workspaceState.ready ||
        !workspaceState.authenticated ||
        workspaceState.busy;
    }

    if (nodes.saveCalculationBtn) {
      nodes.saveCalculationBtn.disabled =
        !workspaceState.ready ||
        !workspaceState.authenticated ||
        workspaceState.busy ||
        !workspaceState.latestResult ||
        !isCurrentResultFresh();
    }

    renderSavedList(workspaceState.scenarios, "scenario", nodes.scenarioList, nodes.scenarioEmpty);
    renderSavedList(workspaceState.calculations, "calculation", nodes.calculationList, nodes.calculationEmpty);
  }

  function rememberRenderedResult(source, engineResponse) {
    workspaceState.latestFormState = deepClone(collectFormState());
    workspaceState.latestEnginePayload = deepClone(buildEnginePayload());
    workspaceState.latestResult = {
      source: source,
      summary_text: observation.textContent || resultValue.textContent || "Resultado guardado",
      engine_response: deepClone(engineResponse || null),
      captured_at: new Date().toISOString(),
    };
    renderWorkspace();
  }

  function refreshProjects() {
    if (!workspaceState.authenticated) {
      workspaceState.projects = [];
      workspaceState.selectedProjectId = null;
      renderWorkspace();
      return Promise.resolve();
    }

    return fetchJson(API_BASE + "/projects")
      .then(function (payload) {
        workspaceState.projects = Array.isArray(payload && payload.items)
          ? payload.items.filter(function (item) { return !item.is_archived; })
          : [];

        const selectedId = getSelectedProjectId();
        const stillExists = selectedId != null && workspaceState.projects.some(function (item) {
          return item.id === selectedId;
        });
        if (!stillExists) {
          workspaceState.selectedProjectId = null;
        }
        renderWorkspace();
      });
  }

  function refreshSavedItems() {
    if (!workspaceState.authenticated) {
      workspaceState.scenarios = [];
      workspaceState.calculations = [];
      renderWorkspace();
      return Promise.resolve();
    }

    const projectId = getSelectedProjectId();
    let scenarioUrl = API_BASE + "/scenarios?tool_id=" + encodeURIComponent(TOOL_ID) + "&limit=6";
    let calculationUrl = API_BASE + "/calculations?tool_id=" + encodeURIComponent(TOOL_ID) + "&limit=6";

    if (projectId != null) {
      scenarioUrl += "&project_id=" + encodeURIComponent(projectId);
      calculationUrl += "&project_id=" + encodeURIComponent(projectId);
    }

    return Promise.all([
      fetchJson(scenarioUrl),
      fetchJson(calculationUrl),
    ]).then(function (responses) {
      workspaceState.scenarios = Array.isArray(responses[0] && responses[0].items)
        ? responses[0].items
        : [];
      workspaceState.calculations = Array.isArray(responses[1] && responses[1].items)
        ? responses[1].items
        : [];
      renderWorkspace();
    });
  }

  function setSelectedProjectId(projectId) {
    workspaceState.selectedProjectId = projectId;
    refreshSavedItems().catch(function () {
      setWorkspaceStatus("No se pudieron refrescar los guardados del proyecto.", "warn");
    });
    renderWorkspace();
  }

  function createProject() {
    if (!workspaceState.authenticated || workspaceState.busy) return;

    const projectName = window.prompt("Nombre del proyecto:");
    if (projectName == null) return;
    const trimmedName = projectName.trim();
    if (!trimmedName) {
      setWorkspaceStatus("El proyecto necesita un nombre.", "warn");
      return;
    }

    const siteName = window.prompt("Ubicacion o referencia (opcional):", "") || "";

    workspaceState.busy = true;
    renderWorkspace();
    fetchJson(API_BASE + "/projects", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name: trimmedName,
        site_name: siteName.trim(),
        description: "",
        is_archived: false,
      }),
    })
      .then(function (payload) {
        const project = payload && payload.item ? payload.item : null;
        if (!project) {
          throw new Error("Proyecto invalido.");
        }
        workspaceState.projects.unshift(project);
        workspaceState.projects = workspaceState.projects.filter(function (item, index, array) {
          return array.findIndex(function (entry) { return entry.id === item.id; }) === index;
        });
        workspaceState.selectedProjectId = project.id;
        setWorkspaceStatus("Proyecto creado y seleccionado.", "success");
        return refreshSavedItems();
      })
      .catch(function (error) {
        setWorkspaceStatus(
          (error && error.message) || "No se pudo crear el proyecto.",
          "error"
        );
      })
      .finally(function () {
        workspaceState.busy = false;
        renderWorkspace();
      });
  }

  function saveScenario() {
    if (!workspaceState.authenticated || workspaceState.busy) return;

    const name = buildSaveName("scenario");
    const nodes = getWorkspaceNodes();
    if (nodes.saveName && !nodes.saveName.value.trim()) {
      nodes.saveName.value = name;
    }

    workspaceState.busy = true;
    renderWorkspace();
    fetchJson(API_BASE + "/scenarios", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        tool_id: TOOL_ID,
        project_id: getSelectedProjectId(),
        name: name,
        state_payload: {
          form_state: collectFormState(),
          engine_payload: deepClone(buildEnginePayload()),
        },
        context_signature: buildContextSignature(),
      }),
    })
      .then(function () {
        setWorkspaceStatus("Escenario guardado en backend.", "success");
        return refreshSavedItems();
      })
      .catch(function (error) {
        setWorkspaceStatus(
          (error && error.message) || "No se pudo guardar el escenario.",
          "error"
        );
      })
      .finally(function () {
        workspaceState.busy = false;
        renderWorkspace();
      });
  }

  function saveCalculation() {
    if (!workspaceState.authenticated || workspaceState.busy) return;
    if (!workspaceState.latestResult) {
      setWorkspaceStatus("Calcula primero antes de guardar el resultado.", "warn");
      return;
    }
    if (!isCurrentResultFresh()) {
      setWorkspaceStatus("Has cambiado datos desde el ultimo calculo. Recalcula antes de guardar.", "warn");
      return;
    }

    const name = buildSaveName("calculation");
    const nodes = getWorkspaceNodes();
    if (nodes.saveName && !nodes.saveName.value.trim()) {
      nodes.saveName.value = name;
    }

    workspaceState.busy = true;
    renderWorkspace();
    fetchJson(API_BASE + "/calculations", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        tool_id: TOOL_ID,
        project_id: getSelectedProjectId(),
        title: name,
        input_payload: {
          form_state: deepClone(workspaceState.latestFormState),
          engine_payload: deepClone(workspaceState.latestEnginePayload),
        },
        result_payload: deepClone(workspaceState.latestResult),
        summary_text: workspaceState.latestResult.summary_text || "Resultado guardado",
        is_pinned: false,
      }),
    })
      .then(function () {
        setWorkspaceStatus("Calculo guardado en backend.", "success");
        return refreshSavedItems();
      })
      .catch(function (error) {
        setWorkspaceStatus(
          (error && error.message) || "No se pudo guardar el calculo.",
          "error"
        );
      })
      .finally(function () {
        workspaceState.busy = false;
        renderWorkspace();
      });
  }

  function updateSavedItem(type, itemId, updates) {
    const resource = type === "scenario" ? "scenarios" : "calculations";
    return fetchJson(API_BASE + "/" + resource + "/" + itemId, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(updates),
    });
  }

  function deleteSavedItem(type, itemId) {
    const resource = type === "scenario" ? "scenarios" : "calculations";
    return fetchJson(API_BASE + "/" + resource + "/" + itemId, {
      method: "DELETE",
    });
  }

  function loadSavedScenario(scenarioId) {
    const scenarioItem = workspaceState.scenarios.find(function (item) {
      return item.id === scenarioId;
    });
    if (!scenarioItem) return;

    applyFormState(scenarioItem.state_payload);
    const nodes = getWorkspaceNodes();
    if (nodes.saveName) {
      nodes.saveName.value = scenarioItem.name || "";
    }
    setWorkspaceStatus("Escenario cargado desde tu cuenta.", "success");
  }

  function loadSavedCalculation(calculationId) {
    const calculationItem = workspaceState.calculations.find(function (item) {
      return item.id === calculationId;
    });
    if (!calculationItem) return;

    const inputPayload = calculationItem.input_payload || {};
    applyFormState(inputPayload, { skipCalculate: true });
    const nodes = getWorkspaceNodes();
    if (nodes.saveName) {
      nodes.saveName.value = calculationItem.title || "";
    }

    workspaceState.latestFormState = deepClone(inputPayload.form_state || inputPayload);
    workspaceState.latestEnginePayload = deepClone(inputPayload.engine_payload || buildEnginePayload());
    workspaceState.latestResult = deepClone(calculationItem.result_payload || null);

    const engineResponse = calculationItem.result_payload && calculationItem.result_payload.engine_response;
    if (engineResponse && engineResponse.result) {
      applyRemoteResult(engineResponse);
      setWorkspaceStatus("Calculo recuperado desde tu cuenta.", "success");
      return;
    }

    calculate();
    setWorkspaceStatus("Calculo recuperado y recalculado.", "success");
  }

  function renameSavedScenario(scenarioId) {
    const scenarioItem = workspaceState.scenarios.find(function (item) {
      return item.id === scenarioId;
    });
    if (!scenarioItem || workspaceState.busy) return;

    const nextName = window.prompt("Nuevo nombre para el escenario:", scenarioItem.name || "");
    if (nextName == null) return;
    const trimmedName = nextName.trim();
    if (!trimmedName) {
      setWorkspaceStatus("El escenario necesita un nombre.", "warn");
      return;
    }

    workspaceState.busy = true;
    renderWorkspace();
    updateSavedItem("scenario", scenarioId, { name: trimmedName })
      .then(function () {
        const nodes = getWorkspaceNodes();
        if (nodes.saveName && nodes.saveName.value.trim() === (scenarioItem.name || "").trim()) {
          nodes.saveName.value = trimmedName;
        }
        setWorkspaceStatus("Escenario renombrado.", "success");
        return refreshSavedItems();
      })
      .catch(function (error) {
        setWorkspaceStatus(
          (error && error.message) || "No se pudo renombrar el escenario.",
          "error"
        );
      })
      .finally(function () {
        workspaceState.busy = false;
        renderWorkspace();
      });
  }

  function renameSavedCalculation(calculationId) {
    const calculationItem = workspaceState.calculations.find(function (item) {
      return item.id === calculationId;
    });
    if (!calculationItem || workspaceState.busy) return;

    const nextName = window.prompt("Nuevo nombre para el calculo:", calculationItem.title || "");
    if (nextName == null) return;
    const trimmedName = nextName.trim();
    if (!trimmedName) {
      setWorkspaceStatus("El calculo necesita un nombre.", "warn");
      return;
    }

    workspaceState.busy = true;
    renderWorkspace();
    updateSavedItem("calculation", calculationId, { title: trimmedName })
      .then(function () {
        const nodes = getWorkspaceNodes();
        if (nodes.saveName && nodes.saveName.value.trim() === (calculationItem.title || "").trim()) {
          nodes.saveName.value = trimmedName;
        }
        setWorkspaceStatus("Calculo renombrado.", "success");
        return refreshSavedItems();
      })
      .catch(function (error) {
        setWorkspaceStatus(
          (error && error.message) || "No se pudo renombrar el calculo.",
          "error"
        );
      })
      .finally(function () {
        workspaceState.busy = false;
        renderWorkspace();
      });
  }

  function deleteSavedScenarioById(scenarioId) {
    const scenarioItem = workspaceState.scenarios.find(function (item) {
      return item.id === scenarioId;
    });
    if (!scenarioItem || workspaceState.busy) return;
    if (!window.confirm('Vas a borrar el escenario "' + (scenarioItem.name || "sin nombre") + '".')) {
      return;
    }

    workspaceState.busy = true;
    renderWorkspace();
    deleteSavedItem("scenario", scenarioId)
      .then(function () {
        setWorkspaceStatus("Escenario borrado.", "success");
        return refreshSavedItems();
      })
      .catch(function (error) {
        setWorkspaceStatus(
          (error && error.message) || "No se pudo borrar el escenario.",
          "error"
        );
      })
      .finally(function () {
        workspaceState.busy = false;
        renderWorkspace();
      });
  }

  function deleteSavedCalculationById(calculationId) {
    const calculationItem = workspaceState.calculations.find(function (item) {
      return item.id === calculationId;
    });
    if (!calculationItem || workspaceState.busy) return;
    if (!window.confirm('Vas a borrar el calculo "' + (calculationItem.title || "sin nombre") + '".')) {
      return;
    }

    workspaceState.busy = true;
    renderWorkspace();
    deleteSavedItem("calculation", calculationId)
      .then(function () {
        setWorkspaceStatus("Calculo borrado.", "success");
        return refreshSavedItems();
      })
      .catch(function (error) {
        setWorkspaceStatus(
          (error && error.message) || "No se pudo borrar el calculo.",
          "error"
        );
      })
      .finally(function () {
        workspaceState.busy = false;
        renderWorkspace();
      });
  }

  function bindWorkspace() {
    if (workspaceState.workspaceBound) return;
    const nodes = getWorkspaceNodes();
    if (!nodes.card) return;

    if (nodes.projectSelect) {
      nodes.projectSelect.addEventListener("change", function () {
        setSelectedProjectId(normalizeProjectId(nodes.projectSelect.value));
      });
    }
    if (nodes.createProjectBtn) {
      nodes.createProjectBtn.addEventListener("click", createProject);
    }
    if (nodes.saveScenarioBtn) {
      nodes.saveScenarioBtn.addEventListener("click", saveScenario);
    }
    if (nodes.saveCalculationBtn) {
      nodes.saveCalculationBtn.addEventListener("click", saveCalculation);
    }

    nodes.card.addEventListener("click", function (event) {
      const loadScenarioTrigger = event.target.closest("[data-load-scenario-id]");
      if (loadScenarioTrigger) {
        event.preventDefault();
        loadSavedScenario(parseInt(loadScenarioTrigger.getAttribute("data-load-scenario-id"), 10));
        return;
      }

      const renameScenarioTrigger = event.target.closest("[data-rename-scenario-id]");
      if (renameScenarioTrigger) {
        event.preventDefault();
        renameSavedScenario(parseInt(renameScenarioTrigger.getAttribute("data-rename-scenario-id"), 10));
        return;
      }

      const deleteScenarioTrigger = event.target.closest("[data-delete-scenario-id]");
      if (deleteScenarioTrigger) {
        event.preventDefault();
        deleteSavedScenarioById(parseInt(deleteScenarioTrigger.getAttribute("data-delete-scenario-id"), 10));
        return;
      }

      const loadCalculationTrigger = event.target.closest("[data-load-calculation-id]");
      if (loadCalculationTrigger) {
        event.preventDefault();
        loadSavedCalculation(parseInt(loadCalculationTrigger.getAttribute("data-load-calculation-id"), 10));
        return;
      }

      const renameCalculationTrigger = event.target.closest("[data-rename-calculation-id]");
      if (renameCalculationTrigger) {
        event.preventDefault();
        renameSavedCalculation(parseInt(renameCalculationTrigger.getAttribute("data-rename-calculation-id"), 10));
        return;
      }

      const deleteCalculationTrigger = event.target.closest("[data-delete-calculation-id]");
      if (deleteCalculationTrigger) {
        event.preventDefault();
        deleteSavedCalculationById(parseInt(deleteCalculationTrigger.getAttribute("data-delete-calculation-id"), 10));
      }
    });

    workspaceState.workspaceBound = true;
  }

  function initWorkspace() {
    const nodes = getWorkspaceNodes();
    if (!nodes.card) return;

    bindWorkspace();
    workspaceState.available = canUseWorkspaceApi();
    renderWorkspace();

    if (!workspaceState.available) {
      workspaceState.ready = true;
      renderWorkspace();
      return;
    }

    fetchJson(API_BASE + "/me")
      .then(function (payload) {
        workspaceState.authenticated = !!(payload && payload.authenticated);
        workspaceState.ready = true;
        renderWorkspace();
        if (!workspaceState.authenticated) {
          return null;
        }
        return refreshProjects().then(function () {
          return refreshSavedItems();
        });
      })
      .catch(function () {
        workspaceState.authenticated = false;
        workspaceState.ready = true;
        setWorkspaceStatus("No se pudo leer tu sesion de guardado.", "warn");
        renderWorkspace();
      });
  }

  function applyRemoteResult(engineResponse) {
    const payload = engineResponse && engineResponse.result;
    if (!payload) return;

    const load = payload.load || {};
    const magneto = payload.magneto || {};
    const differential = payload.differential || {};
    const snapshot = payload.input_snapshot || {};

    ibSummary.textContent = load.ib != null ? formatAmp(load.ib) : "-";
    ibNote.textContent = modeSelect.value === "potencia"
      ? "Derivada de la potencia y la tension de servicio"
      : "Introducida directamente como intensidad de carga";

    magnetoSummary.textContent = (magneto.valid || magneto.current) ? magneto.label : "Revisar";
    magnetoNote.textContent = (magneto.valid || magneto.current)
      ? magneto.poles + " · curva " + magneto.curve
      : (magneto.note || "-");

    icnSummary.textContent = magneto.icn_label || "-";
    icnNote.textContent = snapshot.ik > 0
      ? "Ik prevista: " + formatKa(snapshot.ik)
      : "Sin Ik declarada, referencia base del modulo";

    diffSummary.textContent = differential.label || "-";
    diffNote.textContent = differential.enabled
      ? differential.poles + " · " + (differential.note || "")
      : (differential.note || "-");

    focusCurve.textContent = magneto.curve || "-";
    focusCurveNote.textContent = (snapshot.advanced && snapshot.advanced.location === "cabecera" ? "Cabecera | " : "") +
      getSelectedUseLabel();
    focusDiff.textContent = differential.enabled ? differential.label : "No automatico";
    focusDiffNote.textContent = differential.enabled
      ? (schemeSelect.value + " | " + differential.poles + (differential.selectivity_mode === "selectivo" ? " | S" : ""))
      : "";
    focusIcn.textContent = magneto.icn_label || "-";
    focusIcnNote.textContent = snapshot.ik > 0 ? ("Ik " + formatKa(snapshot.ik)) : "";

    setBadge(magnetoState, magneto.state_text || "Pendiente", magneto.state_tone || "info");
    setBadge(diffState, differential.state_text || "Pendiente", differential.state_tone || "info");

    observation.textContent = engineResponse.summary || payload.observation || "Sin resultado.";
    resultValue.textContent = payload.headline || "Revisar proteccion";

    explanation.innerHTML = buildRemoteExplanationHtml(engineResponse);
    explanationCard.classList.remove("hidden");
    explanationCard.open = false;

    renderChipSet(currentChips, STANDARD_CURRENTS, magneto.current, " A");
    renderChipSet(icnChips, STANDARD_ICN, magneto.icn, " kA");
    highlightQuickRows("[data-curve-row]", magneto.curve || "");
    highlightQuickRows("[data-type-row]", differential.type || "");
    adjustFractions();
    rememberRenderedResult("backend", engineResponse);
  }

  function calculateIb() {
    if (modeSelect.value === "intensidad") {
      const ib = toNumber(inputCurrent.value);
      if (!(ib > 0)) {
        return {
          valid: false,
          message: "Introduce una intensidad directa Ib mayor que 0.",
        };
      }
      return {
        valid: true,
        ib: ib,
        formulaText: "Ib = dato directo de carga",
        substitutionText: "Ib = " + formatAmp(ib),
      };
    }

    const power = toNumber(inputPower.value);
    const voltage = toNumber(inputVoltage.value);
    const cosPhi = toNumber(inputCos.value);
    const eta = toNumber(inputEta.value);

    if (!(power > 0) || !(voltage > 0) || !(cosPhi > 0) || !(eta > 0)) {
      return {
        valid: false,
        message: "Completa P, U, cosφ y η con valores mayores que 0.",
      };
    }

    const denominator = systemSelect.value === "tri"
      ? Math.sqrt(3) * voltage * cosPhi * eta
      : voltage * cosPhi * eta;

    const ib = power / denominator;
    return {
      valid: true,
      ib: ib,
      formulaText: systemSelect.value === "tri"
        ? "Ib = P / (√3 · U · cosφ · η)"
        : "Ib = P / (U · cosφ · η)",
      substitutionText: systemSelect.value === "tri"
        ? "Ib = " + formatNumber(power, 0, 2) + " / (1,73 · " + formatNumber(voltage, 0, 2) + " · " + formatNumber(cosPhi, 0, 2) + " · " + formatNumber(eta, 0, 2) + ")"
        : "Ib = " + formatNumber(power, 0, 2) + " / (" + formatNumber(voltage, 0, 2) + " · " + formatNumber(cosPhi, 0, 2) + " · " + formatNumber(eta, 0, 2) + ")",
    };
  }

  function chooseMagneto(ib, iz, ik, advanced) {
    const profile = getLoadProfile();
    const curve = advanced.curveOverride !== "auto" ? advanced.curveOverride : profile.curve;
    const poles = systemSelect.value === "tri" ? "3P+N" : "1P+N";
    const result = {
      valid: false,
      curve: curve,
      curveNote: advanced.curveOverride !== "auto" ? "Curva fijada manualmente." : profile.curveNote,
      poles: poles,
      current: null,
      label: "-",
      icn: null,
      icnLabel: "-",
      stateText: "Pendiente",
      stateTone: "info",
      note: "",
    };

    if (!(iz > 0)) {
      result.note = "Introduce Iz para poder seleccionar el calibre.";
      return result;
    }

    if (!(ib > 0)) {
      result.note = "Falta la intensidad de carga.";
      return result;
    }

    if (ib > iz) {
      result.note = "La carga supera la intensidad admisible del conductor.";
      result.stateText = "Ib > Iz";
      result.stateTone = "bad";
      return result;
    }

    const current = STANDARD_CURRENTS.find(function (candidate) {
      return candidate >= ib && candidate <= iz;
    }) || null;

    if (!current) {
      result.note = "No hay calibre comercial que cumpla simultaneamente Ib <= In e In <= Iz.";
      result.stateText = "Sin calibre valido";
      result.stateTone = "bad";
      return result;
    }

    result.current = current;
    result.label = curve + String(current);
    result.valid = true;
    result.stateText = "Ib <= In <= Iz";
    result.stateTone = "ok";
    result.note = advanced.curveOverride !== "auto" ? "Curva ajustada manualmente." : profile.curveNote;

    if (ik > 0) {
      const icn = STANDARD_ICN.find(function (candidate) {
        return candidate >= ik;
      }) || null;

      if (icn) {
        result.icn = icn;
        result.icnLabel = formatKa(icn);
      } else {
        result.icn = null;
        result.icnLabel = "\u2265 " + formatKa(ik);
        result.valid = false;
        result.stateText = "Icn fuera de gama base";
        result.stateTone = "warn";
        result.note = "La Ik prevista supera la gama rapida de este modulo.";
      }
    } else {
      result.icn = 6;
      result.icnLabel = formatKa(6);
      result.note += " Sin Ik declarada, se toma 6 kA como referencia minima prudente.";
      if (result.valid) {
        result.stateText = "Falta Ik";
        result.stateTone = "warn";
      }
    }

    if (advanced.location === "cabecera") {
      result.note += " Configurado como cabecera; revisar coordinacion aguas abajo.";
    }

    return result;
  }

  function chooseDifferential(ra, ul, advanced) {
    const profile = getLoadProfile();
    const role = diffRoleSelect.value;
    const diffType = advanced.diffTypeOverride !== "auto" ? advanced.diffTypeOverride : profile.rcdType;
    const selectivityMode = advanced.diffSelectivity === "auto"
      ? (role === "selectivo" ? "selectivo" : "estandar")
      : advanced.diffSelectivity;
    const poles = systemSelect.value === "tri" ? "4P" : "2P";
    const isTT = schemeSelect.value === "TT";

    const result = {
      enabled: role !== "no",
      valid: role !== "no",
      label: role === "no" ? "No automatico" : "-",
      type: role === "no" ? "-" : diffType,
      poles: role === "no" ? "-" : poles,
      sensitivity: null,
      sensitivityLabel: role === "no" ? "-" : "-",
      note: role === "no" ? "No se propone diferencial automatico en este estudio." : profile.rcdNote,
      stateText: role === "no" ? "No aplica" : "Pendiente",
      stateTone: role === "no" ? "info" : "info",
      touchVoltage: null,
      raLimit: null,
      selectivityMode: role === "no" ? "-" : selectivityMode,
    };

    if (role === "no") {
      return result;
    }

    let candidates;
    let suffix = selectivityMode === "selectivo" ? " S" : "";
    if (advanced.diffSensitivityOverride) {
      candidates = [advanced.diffSensitivityOverride];
    } else if (role === "personas") {
      candidates = [0.03, 0.01];
    } else if (role === "selectivo") {
      candidates = [0.3, 0.1];
    } else {
      candidates = [0.3, 0.5];
    }

    function appendAdvancedNote(baseNote) {
      let note = baseNote;
      if (advanced.diffTypeOverride !== "auto") {
        note += " Tipo RCD ajustado manualmente.";
      }
      if (advanced.diffSensitivityOverride) {
        note += " Sensibilidad ajustada manualmente.";
      }
      if (selectivityMode === "selectivo") {
        note += " Version selectiva para coordinacion.";
      }
      if (advanced.location === "cabecera") {
        note += " Escenario de cabecera; coordinar con diferenciales aguas abajo.";
      }
      return note;
    }

    if (!isTT) {
      result.sensitivity = candidates[0];
      result.sensitivityLabel = formatSensitivity(candidates[0]) + suffix;
      result.label = diffType + " " + result.sensitivityLabel;
      result.stateText = "Criterio por uso";
      result.stateTone = "ok";
      result.note = profile.rcdNote + " En TN no se aplica la verificacion Ra · IΔn.";
      return result;
    }

    if (!(ra > 0) || !(ul > 0)) {
      result.valid = false;
      result.stateText = "Falta Ra / UL";
      result.stateTone = "warn";
      result.note = "Introduce Ra y UL para verificar la condicion del esquema TT.";
      return result;
    }

    const selectedSensitivity = candidates.find(function (candidate) {
      return candidate <= (ul / ra);
    }) || null;

    if (!selectedSensitivity) {
      const baseSensitivity = candidates[0];
      result.valid = false;
      result.sensitivity = baseSensitivity;
      result.sensitivityLabel = formatSensitivity(baseSensitivity) + suffix;
      result.label = profile.rcdType + " " + result.sensitivityLabel;
      result.raLimit = ul / baseSensitivity;
      result.stateText = "No cumple TT";
      result.stateTone = "bad";
      result.note = "Con la Ra actual, la sensibilidad elegida para " + RCD_ROLE_LABELS[role] + " no cumple Ra · IΔn <= UL.";
      return result;
    }

    result.sensitivity = selectedSensitivity;
    result.sensitivityLabel = formatSensitivity(selectedSensitivity) + suffix;
    result.label = profile.rcdType + " " + result.sensitivityLabel;
    result.touchVoltage = ra * selectedSensitivity;
    result.raLimit = ul / selectedSensitivity;
    result.stateText = "Ra · IΔn <= UL";
    result.stateTone = "ok";
    result.note = profile.rcdNote + " Tension de contacto estimada: " + formatVoltage(result.touchVoltage) + ".";
    return result;
  }

  function resetOutput(message) {
    resultValue.textContent = "-";
    ibSummary.textContent = "-";
    ibNote.textContent = message || "Carga base del circuito";
    magnetoSummary.textContent = "-";
    magnetoNote.textContent = "Calibre, curva y polos";
    icnSummary.textContent = "-";
    icnNote.textContent = "Verificacion frente a Ik";
    diffSummary.textContent = "-";
    diffNote.textContent = "Tipo, sensibilidad y polos";
    setBadge(magnetoState, "Pendiente", "info");
    setBadge(diffState, "Pendiente", "info");
    observation.textContent = message || "Completa los datos para obtener una recomendacion.";
    explanation.innerHTML = "";
    explanationCard.classList.add("hidden");
    explanationCard.open = false;
    focusCurve.textContent = "-";
    focusCurveNote.textContent = "";
    focusDiff.textContent = "-";
    focusDiffNote.textContent = "";
    focusIcn.textContent = "-";
    focusIcnNote.textContent = "";
    highlightQuickRows("[data-curve-row]", "");
    highlightQuickRows("[data-type-row]", "");
    renderChipSet(currentChips, STANDARD_CURRENTS, null, " A");
    renderChipSet(icnChips, STANDARD_ICN, null, " kA");
    workspaceState.latestResult = null;
    workspaceState.latestFormState = deepClone(collectFormState());
    workspaceState.latestEnginePayload = deepClone(buildEnginePayload());
    renderWorkspace();
  }

  function buildObservation(magneto, differential) {
    if (!magneto.valid) {
      return "Revisa primero el calibre del magnetotermico o la seccion disponible antes de fijar la proteccion.";
    }
    if (differential.enabled && !differential.valid) {
      return "La parte magnetotermica es coherente, pero el diferencial requiere ajustar Ra, UL o la funcion prevista.";
    }
    if (!differential.enabled) {
      return "La recomendacion se ha centrado en el magnetotermico; verifica si reglamentariamente el circuito debe llevar diferencial.";
    }
    return "La propuesta es coherente como predimensionado y puede servir como base de proyecto o comprobacion rapida.";
  }

  function buildExplanation(loadData, magneto, differential, iz, ik, ra, ul) {
    const lines = [];
    lines.push("<p><strong>1. Carga de calculo</strong></p>");
    lines.push("<p class='math-line'>" + loadData.formulaText + "</p>");
    lines.push("<p class='math-line'>" + loadData.substitutionText + "</p>");
    lines.push("<p class='exp-highlight'>Ib = " + formatAmp(loadData.ib) + "</p>");

    lines.push("<p><strong>2. Seleccion del magnetotermico</strong></p>");
    lines.push("<p>Se toma el primer calibre comercial que cumple <strong>Ib <= In <= Iz</strong>.</p>");
    lines.push("<p>Con Iz = <strong>" + formatAmpCompact(iz) + "</strong> y uso <strong>" + useSelect.options[useSelect.selectedIndex].text + "</strong>, la curva orientativa es <strong>" + magneto.curve + "</strong>.</p>");
    lines.push("<p class='math-line'>Ib = " + formatAmp(loadData.ib) + " | In = " + (magneto.current ? formatNumber(magneto.current, 0, 0) + " A" : "-") + " | Iz = " + formatAmpCompact(iz) + "</p>");
    lines.push("<p>" + magneto.note + "</p>");

    lines.push("<p><strong>3. Poder de corte</strong></p>");
    lines.push("<p class='math-line'>Icn >= Ik &rarr; " + magneto.icnLabel + " >= " + (ik > 0 ? formatKa(ik) : "Ik no declarada") + "</p>");

    lines.push("<p><strong>4. Diferencial orientativo</strong></p>");
    if (!differential.enabled) {
      lines.push("<p>No se ha propuesto diferencial automatico en este escenario.</p>");
    } else if (schemeSelect.value === "TT") {
      const touchText = differential.touchVoltage != null ? formatVoltage(differential.touchVoltage) : "-";
      const raLimitText = differential.raLimit != null ? formatOhm(differential.raLimit) : "-";
      lines.push("<p>Tipo orientativo: <strong>" + differential.type + "</strong>. Funcion prevista: <strong>" + RCD_ROLE_LABELS[diffRoleSelect.value] + "</strong>.</p>");
      lines.push("<p class='math-line'>Ra · IΔn = " + (ra > 0 && differential.sensitivity ? formatVoltage(ra * differential.sensitivity) : "-") + " | UL = " + formatVoltage(ul) + "</p>");
      lines.push("<p>Ra maxima admisible para esta sensibilidad: <strong>" + raLimitText + "</strong>. Tension de contacto estimada: <strong>" + touchText + "</strong>.</p>");
      lines.push("<p>" + differential.note + "</p>");
    } else {
      lines.push("<p>En esquema TN no se aplica la comprobacion <strong>Ra · IΔn <= UL</strong>. Se propone <strong>" + differential.label + "</strong> por tipologia de carga.</p>");
      lines.push("<p>" + differential.note + "</p>");
    }

    return lines.join("");
  }

  function chooseDifferentialPro(ra, ul, advanced) {
    const profile = getLoadProfile();
    const role = diffRoleSelect.value;
    const diffType = advanced.diffTypeOverride !== "auto" ? advanced.diffTypeOverride : profile.rcdType;
    const selectivityMode = advanced.diffSelectivity === "auto"
      ? (role === "selectivo" ? "selectivo" : "estandar")
      : advanced.diffSelectivity;
    const poles = systemSelect.value === "tri" ? "4P" : "2P";
    const isTT = schemeSelect.value === "TT";

    const result = {
      enabled: role !== "no",
      valid: role !== "no",
      label: role === "no" ? "No automatico" : "-",
      type: role === "no" ? "-" : diffType,
      poles: role === "no" ? "-" : poles,
      sensitivity: null,
      sensitivityLabel: role === "no" ? "-" : "-",
      note: role === "no" ? "No se propone diferencial automatico en este estudio." : profile.rcdNote,
      stateText: role === "no" ? "No aplica" : "Pendiente",
      stateTone: role === "no" ? "info" : "info",
      touchVoltage: null,
      raLimit: null,
      selectivityMode: role === "no" ? "-" : selectivityMode,
    };

    if (role === "no") {
      return result;
    }

    let candidates;
    let suffix = selectivityMode === "selectivo" ? " S" : "";
    if (advanced.diffSensitivityOverride) {
      candidates = [advanced.diffSensitivityOverride];
    } else if (role === "personas") {
      candidates = [0.03, 0.01];
    } else if (role === "selectivo") {
      candidates = [0.3, 0.1];
    } else {
      candidates = [0.3, 0.5];
    }

    function appendAdvancedNote(baseNote) {
      let note = baseNote;
      if (advanced.diffTypeOverride !== "auto") {
        note += " Tipo RCD ajustado manualmente.";
      }
      if (advanced.diffSensitivityOverride) {
        note += " Sensibilidad ajustada manualmente.";
      }
      if (selectivityMode === "selectivo") {
        note += " Version selectiva para coordinacion.";
      }
      if (advanced.location === "cabecera") {
        note += " Escenario de cabecera; coordinar con diferenciales aguas abajo.";
      }
      return note;
    }

    if (!isTT) {
      result.sensitivity = candidates[0];
      result.sensitivityLabel = formatSensitivity(candidates[0]) + suffix;
      result.label = diffType + " " + result.sensitivityLabel;
      result.stateText = "Criterio por uso";
      result.stateTone = "ok";
      result.note = appendAdvancedNote(profile.rcdNote + " En TN no se aplica la verificacion Ra x Idn <= UL.");
      return result;
    }

    if (!(ra > 0) || !(ul > 0)) {
      result.valid = false;
      result.stateText = "Falta Ra / UL";
      result.stateTone = "warn";
      result.note = "Introduce Ra y UL para verificar la condicion del esquema TT.";
      return result;
    }

    const selectedSensitivity = candidates.find(function (candidate) {
      return candidate <= (ul / ra);
    }) || null;

    if (!selectedSensitivity) {
      const baseSensitivity = candidates[0];
      result.valid = false;
      result.sensitivity = baseSensitivity;
      result.sensitivityLabel = formatSensitivity(baseSensitivity) + suffix;
      result.label = diffType + " " + result.sensitivityLabel;
      result.raLimit = ul / baseSensitivity;
      result.stateText = "No cumple TT";
      result.stateTone = "bad";
      result.note = appendAdvancedNote(
        "Con la Ra actual, la sensibilidad elegida para " + RCD_ROLE_LABELS[role] + " no cumple Ra x Idn <= UL."
      );
      return result;
    }

    result.sensitivity = selectedSensitivity;
    result.sensitivityLabel = formatSensitivity(selectedSensitivity) + suffix;
    result.label = diffType + " " + result.sensitivityLabel;
    result.touchVoltage = ra * selectedSensitivity;
    result.raLimit = ul / selectedSensitivity;
    result.stateText = "Ra x Idn <= UL";
    result.stateTone = "ok";
    result.note = appendAdvancedNote(
      profile.rcdNote + " Tension de contacto estimada: " + formatVoltage(result.touchVoltage) + "."
    );
    return result;
  }

  function buildExplanationPro(loadData, magneto, differential, iz, ik, ra, ul, advanced) {
    const base = buildExplanation(loadData, magneto, differential, iz, ik, ra, ul);
    const advancedNotes = [];
    if (advanced.location === "cabecera") {
      advancedNotes.push("Estudio planteado como cabecera del cuadro.");
    }
    if (advanced.curveOverride !== "auto") {
      advancedNotes.push("Curva magnetotermica fijada manualmente en " + advanced.curveOverride + ".");
    }
    if (advanced.diffTypeOverride !== "auto") {
      advancedNotes.push("Tipo RCD fijado manualmente en " + advanced.diffTypeOverride + ".");
    }
    if (advanced.diffSensitivityOverride) {
      advancedNotes.push("Sensibilidad RCD fijada manualmente en " + formatSensitivity(advanced.diffSensitivityOverride) + ".");
    }
    if (advanced.diffSelectivity !== "auto") {
      advancedNotes.push("Selectividad fijada como " + (advanced.diffSelectivity === "selectivo" ? "selectiva" : "estandar") + ".");
    }
    if (!advancedNotes.length) {
      return base;
    }
    return base + "<p><strong>5. Ajustes avanzados</strong></p><p>" + advancedNotes.join(" ") + "</p>";
  }

  function calculateLocal() {
    const loadData = calculateIb();
    if (!loadData.valid) {
      resetOutput(loadData.message);
      return;
    }

    const ib = loadData.ib;
    const iz = toNumber(inputIz.value);
    const ik = toNumber(inputIk.value);
    const ra = toNumber(inputRa.value);
    const ul = toNumber(ulSelect.value) || 50;
    const advanced = getAdvancedSettings();

    const magneto = chooseMagneto(ib, iz, ik, advanced);
    const differential = chooseDifferentialPro(ra, ul, advanced);

    ibSummary.textContent = formatAmp(ib);
    ibNote.textContent = modeSelect.value === "potencia"
      ? "Derivada de la potencia y la tension de servicio"
      : "Introducida directamente como intensidad de carga";

    magnetoSummary.textContent = magneto.valid || magneto.current ? magneto.label : "Revisar";
    magnetoNote.textContent = magneto.valid || magneto.current
      ? magneto.poles + " · curva " + magneto.curve
      : magneto.note;

    icnSummary.textContent = magneto.icnLabel;
    icnNote.textContent = ik > 0
      ? "Ik prevista: " + formatKa(ik)
      : "Sin Ik declarada, referencia base del modulo";

    diffSummary.textContent = differential.label;
    diffNote.textContent = differential.enabled
      ? differential.poles + " · " + differential.note
      : differential.note;

    focusCurve.textContent = magneto.curve || "-";
    focusCurveNote.textContent = (advanced.location === "cabecera" ? "Cabecera · " : "") +
      (useSelect.options[useSelect.selectedIndex]?.textContent || "");
    focusDiff.textContent = differential.enabled ? differential.label : "No automatico";
    focusDiffNote.textContent = differential.enabled ? (schemeSelect.value + " · " + differential.poles) : "";
    focusIcn.textContent = magneto.icnLabel || "-";
    focusIcnNote.textContent = ik > 0 ? ("Ik " + formatKa(ik)) : "";
    focusDiffNote.textContent = differential.enabled
      ? (schemeSelect.value + " Â· " + differential.poles + (differential.selectivityMode === "selectivo" ? " Â· S" : ""))
      : "";

    focusCurveNote.textContent = (advanced.location === "cabecera" ? "Cabecera | " : "") +
      (useSelect.options[useSelect.selectedIndex]?.textContent || "");
    focusDiffNote.textContent = differential.enabled
      ? (schemeSelect.value + " | " + differential.poles + (differential.selectivityMode === "selectivo" ? " | S" : ""))
      : "";

    setBadge(magnetoState, magneto.stateText, magneto.stateTone);
    setBadge(diffState, differential.stateText, differential.stateTone);

    observation.textContent = buildObservation(magneto, differential);
    resultValue.textContent = (magneto.valid || magneto.current ? magneto.label + " · " + magneto.icnLabel : "Revisar magnetotermico") +
      (differential.enabled ? " + " + differential.label : "");

    explanation.innerHTML = buildExplanationPro(loadData, magneto, differential, iz || 0, ik || 0, ra || 0, ul, advanced);
    explanationCard.classList.remove("hidden");
    explanationCard.open = false;

    renderChipSet(currentChips, STANDARD_CURRENTS, magneto.current, " A");
    renderChipSet(icnChips, STANDARD_ICN, magneto.icn, " kA");
    highlightQuickRows("[data-curve-row]", magneto.curve);
    highlightQuickRows("[data-type-row]", differential.type);
    adjustFractions();
    rememberRenderedResult("local", null);
  }

  function requestRemoteCalculation() {
    const loadData = calculateIb();
    if (!loadData.valid || !canUseBackendEngine()) {
      engineRequestSeq += 1;
      window.clearTimeout(engineDebounceId);
      return;
    }

    const payload = buildEnginePayload();
    const requestId = ++engineRequestSeq;
    window.clearTimeout(engineDebounceId);
    engineDebounceId = window.setTimeout(function () {
      fetchEngineResult(payload)
        .then(function (engineResponse) {
          if (requestId !== engineRequestSeq) return;
          if (!engineResponse || !engineResponse.ok) return;
          applyRemoteResult(engineResponse);
        })
        .catch(function () {
          if (requestId !== engineRequestSeq) return;
        });
    }, 120);
  }

  function calculate() {
    calculateLocal();
    requestRemoteCalculation();
  }

  document.querySelectorAll(".input-clear").forEach(function (input) {
    input.addEventListener("focus", function () {
      if (this.value === "0") this.value = "";
    });
  });

  [inputPower, inputCurrent, inputVoltage, inputCos, inputEta, inputIz, inputIk, inputRa].forEach(function (input) {
    input.addEventListener("input", calculate);
  });

  [modeSelect, systemSelect, locationSelect, schemeSelect, useSelect, curveOverrideSelect, diffRoleSelect, diffTypeSelect, diffSensitivitySelect, diffSelectivitySelect, ulSelect].forEach(function (select) {
    select.addEventListener("change", function () {
      if (select === systemSelect) syncVoltageSuggestion(false);
      renderCriteria();
      renderPracticeFormula();
      updateSchemeState();
      calculate();
    });
  });

  advancedToggle.addEventListener("click", function () {
    advancedBlock.classList.toggle("hidden");
    updateAdvancedToggleLabel();
  });

  syncVoltageSuggestion(true);
  renderCriteria();
  renderPracticeFormula();
  updateSchemeState();
  updateAdvancedToggleLabel();
  renderChipSet(currentChips, STANDARD_CURRENTS, null, " A");
  renderChipSet(icnChips, STANDARD_ICN, null, " kA");
  calculate();
  initWorkspace();
});
