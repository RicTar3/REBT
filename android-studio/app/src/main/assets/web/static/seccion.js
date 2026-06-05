const SECCION_API_BASE = "/api/v1";
const SECCION_ENGINE_URL = "/api/v1/engines/seccion/run";
const SECCION_TOOL_ID = "Seccion";
let seccionEngineRequestSeq = 0;
let seccionEngineDebounceId = 0;
const seccionWorkspaceState = {
  ready: false,
  available: false,
  authenticated: false,
  busy: false,
  statusMessage: "",
  statusTone: "",
  scenarios: [],
  calculations: [],
  projects: [],
  selectedProjectId: null,
  latestInput: null,
  latestEnginePayload: null,
  latestFormState: null,
  latestResult: null,
  workspaceBound: false,
};

function isSeccionOfflinePage() {
  const path = window.location.pathname || "";
  return (
    window.location.protocol === "file:" ||
    /\.html$/i.test(path) ||
    path.indexOf("/android_asset/") !== -1 ||
    path.indexOf("/assets/web/") !== -1
  );
}

function getSeccionCsrfToken() {
  const meta = document.querySelector('meta[name="rebt-csrf-token"]');
  return meta ? (meta.getAttribute("content") || "") : "";
}

function canUseSeccionBackendEngine() {
  return !isSeccionOfflinePage() && typeof window.fetch === "function" && !!getSeccionCsrfToken();
}

function canUseSeccionWorkspaceApi() {
  return !isSeccionOfflinePage() && typeof window.fetch === "function";
}

function toSeccionNumber(value) {
  if (value == null) return null;
  const raw = String(value).trim().replace(/\s/g, "");
  if (!raw) return null;

  if (raw.includes(",") && raw.includes(".")) {
    if (raw.lastIndexOf(",") > raw.lastIndexOf(".")) {
      const parsedComma = parseFloat(raw.replace(/\./g, "").replace(",", "."));
      return Number.isFinite(parsedComma) ? parsedComma : null;
    }
    const parsedDot = parseFloat(raw.replace(/,/g, ""));
    return Number.isFinite(parsedDot) ? parsedDot : null;
  }

  const parsed = parseFloat(raw.replace(",", "."));
  return Number.isFinite(parsed) ? parsed : null;
}

function formatSeccionNumber(value, minDigits, maxDigits) {
  if (!Number.isFinite(Number(value))) return "-";
  return Number(value).toLocaleString("es-ES", {
    minimumFractionDigits: minDigits,
    maximumFractionDigits: maxDigits,
  });
}

function formatSeccionVoltage(value) {
  return formatSeccionNumber(value, 0, 2) + " V";
}

function formatSeccionCurrent(value) {
  return formatSeccionNumber(value, 2, 2) + " A";
}

function formatSeccionSection(value) {
  return formatSeccionNumber(value, 0, 2) + " mm2";
}

function escapeSeccionHtml(value) {
  return String(value == null ? "" : value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function getSeccionResultTitle(mode) {
  if (mode === "seccion") return "Calculo de seccion (S)";
  if (mode === "ufinal") return "Tension final (U2)";
  if (mode === "uinicio") return "Tension inicial (U1)";
  return "Calculo de caida de tension (dV)";
}

function showSeccionResultPage() {
  const pantallaResultado = document.getElementById("pantalla-resultado");
  if (!pantallaResultado) return;
  pantallaResultado.classList.remove("hidden");
  pantallaResultado.scrollIntoView({
    behavior: "smooth",
  });
}

function collectSeccionInputData() {
  const convGammaEl = document.getElementById("convGammaMain");
  const convRhoEl = document.getElementById("convRhoMain");
  const gammaEl = document.getElementById("gamma");
  const rhoEl = document.getElementById("rho");
  const caidaEl = document.getElementById("caida");
  const caidaInlineEl = document.getElementById("caidaInline");
  const tipoCaidaEl = document.getElementById("tipoCaida");
  const matEl = document.getElementById("mat");
  const tempEl = document.getElementById("temp");
  const alphaEl = document.getElementById("alpha");

  return {
    L: toSeccionNumber(document.getElementById("len")?.value) || 0,
    P: toSeccionNumber(document.getElementById("pow")?.value) || 0,
    U: toSeccionNumber(document.getElementById("volt")?.value) || 0,
    S: toSeccionNumber(document.getElementById("sec")?.value) || 0,
    caida: toSeccionNumber(caidaEl?.value) || toSeccionNumber(caidaInlineEl?.value) || 0,
    temp: toSeccionNumber(tempEl?.value) || 0,
    tipoCaida: tipoCaidaEl?.value || "voltios",
    material: matEl?.value || "cobre",
    sistema: document.getElementById("sistema")?.value || "mono",
    metodo: document.getElementById("metodoInstalacion")?.value || "B",
    agrupamiento: Math.max(1, parseInt(document.getElementById("agrupamiento")?.value, 10) || 1),
    simultaneidad: toSeccionNumber(document.getElementById("simultaneidad")?.value) || 1,
    servicio: document.getElementById("servicio")?.value || "normal",
    buscar: document.getElementById("buscar")?.value || "",
    gammaInput: toSeccionNumber(convGammaEl?.value) || toSeccionNumber(gammaEl?.value),
    rhoInput: toSeccionNumber(convRhoEl?.value) || toSeccionNumber(rhoEl?.value),
    alphaInput: toSeccionNumber(alphaEl?.value),
  };
}

function buildSeccionEnginePayload(datos) {
  return {
    mode: datos.buscar || "caida",
    system: datos.sistema || "mono",
    length: datos.L || 0,
    power: datos.P || 0,
    voltage: datos.U || 0,
    section: datos.S || 0,
    drop_value: datos.caida || 0,
    drop_type: datos.tipoCaida || "voltios",
    material: datos.material || "cobre",
    temperature: datos.temp || 0,
    gamma_input: datos.gammaInput,
    rho_input: datos.rhoInput,
    alpha_input: datos.alphaInput,
    installation_method: datos.metodo || "B",
    grouping: datos.agrupamiento || 1,
    simultaneity: datos.simultaneidad || 1,
    service: datos.servicio || "normal",
  };
}

function fetchSeccionJson(url, options) {
  options = options || {};
  options.headers = Object.assign(
    {
      "Accept": "application/json",
    },
    options.headers || {}
  );

  if (getSeccionCsrfToken() && !options.headers["X-CSRF-Token"]) {
    options.headers["X-CSRF-Token"] = getSeccionCsrfToken();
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

function fetchSeccionEngineResult(payload) {
  return fetchSeccionJson(SECCION_ENGINE_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
}

function buildSeccionRemoteExplanationHtml(engineResponse) {
  const result = engineResponse && engineResponse.result ? engineResponse.result : null;
  if (!result) {
    return "<p class='texto-error'>" + escapeSeccionHtml(engineResponse?.summary || "No se pudo validar el calculo en backend.") + "</p>";
  }

  const parts = [];
  const conductivity = result.conductivity || null;
  const drop = result.drop || {};
  const current = result.current || {};
  const calculation = result.calculation || {};
  const explanations = Array.isArray(engineResponse.explanations) ? engineResponse.explanations : [];
  const warnings = Array.isArray(engineResponse.warnings) ? engineResponse.warnings : [];
  const criterionLabels = {
    caida: "Caida de tension",
    intensidad: "Intensidad admisible",
    ambos: "Ambos criterios",
  };

  if (engineResponse.summary) {
    parts.push("<p><strong>Resumen:</strong> " + escapeSeccionHtml(engineResponse.summary) + "</p>");
  }

  if (conductivity) {
    parts.push(
      "<p><strong>Conductividad:</strong> " +
      escapeSeccionHtml(conductivity.summary || "") +
      (conductivity.details ? " " + escapeSeccionHtml(conductivity.details) : "") +
      "</p>"
    );
  }

  if ((drop.drop_volts > 0) || (drop.drop_percent > 0)) {
    let dropText = formatSeccionVoltage(drop.drop_volts || 0);
    if (drop.drop_percent > 0) {
      dropText += " (" + formatSeccionNumber(drop.drop_percent, 0, 2) + " %)";
    }
    if (drop.converted_input) {
      dropText += " convertido desde porcentaje";
    }
    parts.push("<p><strong>Caida usada:</strong> " + escapeSeccionHtml(dropText) + "</p>");
  }

  if (current.valid) {
    let currentText = formatSeccionCurrent(current.current);
    if (current.base_current != null && Math.abs(current.base_current - current.current) > 0.001) {
      currentText += " desde base " + formatSeccionCurrent(current.base_current);
    }
    parts.push("<p><strong>Intensidad de calculo:</strong> " + escapeSeccionHtml(currentText) + "</p>");
  }

  if (result.mode === "seccion") {
    if (result.headline) {
      parts.push("<p class='resultado-final-valor'>" + escapeSeccionHtml(result.headline) + "</p>");
    }
    if (calculation.drop_section_raw > 0) {
      parts.push(
        "<p><strong>Seccion por caida:</strong> " +
        escapeSeccionHtml(formatSeccionSection(calculation.drop_section_raw)) +
        " -> comercial " +
        escapeSeccionHtml(formatSeccionSection(calculation.commercial_section)) +
        "</p>"
      );
    }
    if (calculation.intensity_section > 0) {
      parts.push(
        "<p><strong>Seccion por intensidad:</strong> " +
        escapeSeccionHtml(formatSeccionSection(calculation.intensity_section)) +
        " con Ib corregida " +
        escapeSeccionHtml(formatSeccionCurrent(calculation.corrected_current)) +
        "</p>"
      );
    }
    if (calculation.governing_criterion) {
      parts.push(
        "<p><strong>Criterio gobernante:</strong> " +
        escapeSeccionHtml(criterionLabels[calculation.governing_criterion] || calculation.governing_criterion) +
        "</p>"
      );
    }
  } else if (result.headline) {
    parts.push("<p><strong>Resultado:</strong> " + escapeSeccionHtml(result.headline) + "</p>");
  }

  explanations.forEach(function (item, index) {
    parts.push("<p><strong>" + (index + 1) + ".</strong> " + escapeSeccionHtml(item) + "</p>");
  });

  warnings.forEach(function (item) {
    parts.push("<p class='texto-aviso'><strong>Aviso:</strong> " + escapeSeccionHtml(item) + "</p>");
  });

  return parts.join("");
}

function applySeccionRemoteResult(engineResponse, fallbackMode) {
  const titulo = document.getElementById("titulo");
  const contenedor = document.getElementById("explicacion");
  if (!titulo || !contenedor) return;

  const result = engineResponse && engineResponse.result ? engineResponse.result : null;
  const mode = result?.mode || fallbackMode || "caida";
  titulo.innerText = getSeccionResultTitle(mode);
  contenedor.innerHTML = buildSeccionRemoteExplanationHtml(engineResponse);

  if (mode === "seccion") {
    const finalSection = result?.calculation?.final_section;
    setExamSeccion(finalSection != null ? finalSection : null);
  }

  rememberSeccionRenderedResult("backend", collectSeccionInputData(), engineResponse);
}

function requestSeccionRemoteCalculation(payload, fallbackMode) {
  if (!canUseSeccionBackendEngine()) {
    seccionEngineRequestSeq += 1;
    window.clearTimeout(seccionEngineDebounceId);
    return;
  }

  const requestId = ++seccionEngineRequestSeq;
  window.clearTimeout(seccionEngineDebounceId);
  seccionEngineDebounceId = window.setTimeout(function () {
    fetchSeccionEngineResult(payload)
      .then(function (engineResponse) {
        if (requestId !== seccionEngineRequestSeq) return;
        applySeccionRemoteResult(engineResponse, fallbackMode);
      })
      .catch(function () {
        if (requestId !== seccionEngineRequestSeq) return;
      });
  }, 120);
}

function deepCloneSeccion(value) {
  if (value == null) return value;
  try {
    return JSON.parse(JSON.stringify(value));
  } catch (_err) {
    return value;
  }
}

function getSeccionWorkspaceNodes() {
  return {
    card: document.getElementById("seccionWorkspaceCard"),
    meta: document.getElementById("seccionWorkspaceMeta"),
    guestHint: document.getElementById("seccionGuestHint"),
    actions: document.getElementById("seccionWorkspaceActions"),
    projectSelect: document.getElementById("seccionProjectSelect"),
    createProjectBtn: document.getElementById("seccionCreateProjectBtn"),
    saveName: document.getElementById("seccionSaveName"),
    saveScenarioBtn: document.getElementById("seccionSaveScenarioBtn"),
    saveCalculationBtn: document.getElementById("seccionSaveCalculationBtn"),
    status: document.getElementById("seccionSaveStatus"),
    scenarioList: document.getElementById("seccionScenarioList"),
    scenarioEmpty: document.getElementById("seccionScenarioEmpty"),
    calculationList: document.getElementById("seccionCalculationList"),
    calculationEmpty: document.getElementById("seccionCalculationEmpty"),
  };
}

function setSeccionWorkspaceStatus(message, tone) {
  seccionWorkspaceState.statusMessage = message || "";
  seccionWorkspaceState.statusTone = tone || "";
  renderSeccionWorkspace();
}

function captureSeccionFormState() {
  const state = {};
  const fieldIds = [
    "buscar",
    "sistema",
    "len",
    "pow",
    "gamma",
    "rho",
    "sec",
    "caida",
    "caidaInline",
    "volt",
    "convGammaMain",
    "convRhoMain",
    "tipoCaida",
    "mat",
    "temp",
    "alpha",
    "metodoInstalacion",
    "agrupamiento",
    "simultaneidad",
    "servicio",
  ];

  fieldIds.forEach(function (fieldId) {
    const node = document.getElementById(fieldId);
    if (!node) return;
    state[fieldId] = node.value;
  });

  const intensityBlock = document.getElementById("bloqueIntensidad");
  state._intensityOpen = !!(intensityBlock && !intensityBlock.classList.contains("hidden"));
  return state;
}

function applySeccionFormState(statePayload) {
  const rawState =
    statePayload && typeof statePayload === "object" && statePayload.form_state
      ? statePayload.form_state
      : statePayload;
  if (!rawState || typeof rawState !== "object") return false;

  Object.keys(rawState).forEach(function (fieldId) {
    if (fieldId === "_intensityOpen") return;
    const node = document.getElementById(fieldId);
    if (!node) return;
    node.value = rawState[fieldId];
  });

  const intensityBlock = document.getElementById("bloqueIntensidad");
  if (intensityBlock && typeof rawState._intensityOpen === "boolean") {
    intensityBlock.classList.toggle("hidden", !rawState._intensityOpen);
  }

  const sistema = document.getElementById("sistema");
  const buscar = document.getElementById("buscar");
  let syncNode = null;
  if (rawState.convGammaMain) {
    syncNode = document.getElementById("convGammaMain");
  } else if (rawState.convRhoMain) {
    syncNode = document.getElementById("convRhoMain");
  } else {
    syncNode = document.getElementById("gamma");
  }

  if (sistema) {
    sistema.dispatchEvent(new Event("change", { bubbles: true }));
  }
  if (buscar) {
    buscar.dispatchEvent(new Event("change", { bubbles: true }));
  }
  if (syncNode) {
    syncNode.dispatchEvent(new Event("input", { bubbles: true }));
  }

  return true;
}

function formatSeccionSavedTime(value) {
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

function getSeccionModeLabel(mode) {
  if (mode === "seccion") return "Seccion";
  if (mode === "ufinal") return "U final";
  if (mode === "uinicio") return "U inicial";
  return "Caida";
}

function getSeccionSelectedProjectId() {
  return Number.isInteger(seccionWorkspaceState.selectedProjectId)
    ? seccionWorkspaceState.selectedProjectId
    : null;
}

function normalizeSeccionProjectId(value) {
  const numeric = parseInt(value, 10);
  return Number.isInteger(numeric) && numeric > 0 ? numeric : null;
}

function buildSeccionContextSignature(inputData) {
  return [
    "seccion",
    inputData.buscar || "sin-modo",
    inputData.sistema || "sin-sistema",
    inputData.U || 0,
    inputData.L || 0,
    inputData.P || 0,
    inputData.S || 0,
  ].join("|");
}

function resolveSeccionSaveName(kind) {
  const nodes = getSeccionWorkspaceNodes();
  const manualName = nodes.saveName ? nodes.saveName.value.trim() : "";
  if (manualName) return manualName;

  const inputData = collectSeccionInputData();
  const parts = [kind === "scenario" ? "Escenario" : "Calculo", getSeccionModeLabel(inputData.buscar)];
  if (inputData.L > 0) {
    parts.push(formatSeccionNumber(inputData.L, 0, 2) + " m");
  }
  if (inputData.P > 0) {
    parts.push(formatSeccionNumber(inputData.P, 0, 0) + " W");
  }
  return parts.join(" | ");
}

function isCurrentSeccionResultFresh() {
  if (!seccionWorkspaceState.latestFormState) return false;
  try {
    return JSON.stringify(captureSeccionFormState()) === JSON.stringify(seccionWorkspaceState.latestFormState);
  } catch (_err) {
    return false;
  }
}

function renderSeccionSavedList(items, type, listNode, emptyNode) {
  if (!listNode || !emptyNode) return;
  listNode.innerHTML = "";

  if (!items.length) {
    emptyNode.classList.remove("hidden");
    return;
  }

  emptyNode.classList.add("hidden");
  items.forEach(function (item) {
    const wrapper = document.createElement("article");
    wrapper.className = "seccion-saved-item";

    const copy = document.createElement("div");
    copy.className = "seccion-saved-copy";

    const title = document.createElement("strong");
    title.className = "seccion-saved-title";
    title.textContent = type === "scenario" ? item.name : item.title;

    const meta = document.createElement("span");
    meta.className = "seccion-saved-meta";
    meta.textContent = formatSeccionSavedTime(item.updated_at || item.created_at);

    copy.appendChild(title);
    copy.appendChild(meta);

    if (type === "calculation" && item.summary_text) {
      const summary = document.createElement("span");
      summary.className = "seccion-saved-summary";
      summary.textContent = item.summary_text;
      copy.appendChild(summary);
    }

    const actions = document.createElement("div");
    actions.className = "seccion-saved-actions";

    const openButton = document.createElement("button");
    openButton.type = "button";
    openButton.className = "seccion-saved-open";
    openButton.textContent = "Abrir";
    openButton.disabled = !!seccionWorkspaceState.busy;
    openButton.setAttribute(
      type === "scenario" ? "data-load-scenario-id" : "data-load-calculation-id",
      String(item.id)
    );

    const renameButton = document.createElement("button");
    renameButton.type = "button";
    renameButton.className = "seccion-saved-action";
    renameButton.textContent = "Renombrar";
    renameButton.disabled = !!seccionWorkspaceState.busy;
    renameButton.setAttribute(
      type === "scenario" ? "data-rename-scenario-id" : "data-rename-calculation-id",
      String(item.id)
    );

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "seccion-saved-action is-danger";
    deleteButton.textContent = "Borrar";
    deleteButton.disabled = !!seccionWorkspaceState.busy;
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

function renderSeccionWorkspace() {
  const nodes = getSeccionWorkspaceNodes();
  if (!nodes.card) return;

  if (!seccionWorkspaceState.available) {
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
    nodes.meta.textContent = seccionWorkspaceState.authenticated
      ? "Escenarios y calculos sincronizados con tu cuenta."
      : "Accede para guardar escenarios y calculos en backend.";
  }

  if (nodes.guestHint) {
    nodes.guestHint.classList.toggle("hidden", seccionWorkspaceState.authenticated);
  }

  if (nodes.actions) {
    nodes.actions.classList.toggle("hidden", !seccionWorkspaceState.authenticated);
  }

  if (nodes.projectSelect) {
    const currentValue = String(getSeccionSelectedProjectId() || "");
    nodes.projectSelect.innerHTML = "";

    const defaultOption = document.createElement("option");
    defaultOption.value = "";
    defaultOption.textContent = "Sin proyecto";
    nodes.projectSelect.appendChild(defaultOption);

    seccionWorkspaceState.projects.forEach(function (project) {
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

    nodes.projectSelect.disabled =
      !seccionWorkspaceState.authenticated || seccionWorkspaceState.busy;
  }

  if (nodes.createProjectBtn) {
    nodes.createProjectBtn.disabled =
      !seccionWorkspaceState.ready ||
      !seccionWorkspaceState.authenticated ||
      seccionWorkspaceState.busy;
  }

  if (nodes.status) {
    nodes.status.textContent = seccionWorkspaceState.statusMessage || "";
    nodes.status.className = "practice-help seccion-save-status";
    if (seccionWorkspaceState.statusTone) {
      nodes.status.classList.add("is-" + seccionWorkspaceState.statusTone);
    }
    nodes.status.classList.toggle("hidden", !seccionWorkspaceState.statusMessage);
  }

  if (nodes.saveScenarioBtn) {
    nodes.saveScenarioBtn.disabled =
      !seccionWorkspaceState.ready ||
      !seccionWorkspaceState.authenticated ||
      seccionWorkspaceState.busy;
  }

  if (nodes.saveCalculationBtn) {
    nodes.saveCalculationBtn.disabled =
      !seccionWorkspaceState.ready ||
      !seccionWorkspaceState.authenticated ||
      seccionWorkspaceState.busy ||
      !seccionWorkspaceState.latestResult ||
      !isCurrentSeccionResultFresh();
  }

  renderSeccionSavedList(
    seccionWorkspaceState.scenarios,
    "scenario",
    nodes.scenarioList,
    nodes.scenarioEmpty
  );
  renderSeccionSavedList(
    seccionWorkspaceState.calculations,
    "calculation",
    nodes.calculationList,
    nodes.calculationEmpty
  );
}

function rememberSeccionRenderedResult(source, inputData, engineResponse) {
  const title = document.getElementById("titulo");
  const explanation = document.getElementById("explicacion");
  const effectiveInput = deepCloneSeccion(inputData || collectSeccionInputData());

  seccionWorkspaceState.latestInput = effectiveInput;
  seccionWorkspaceState.latestEnginePayload = deepCloneSeccion(buildSeccionEnginePayload(effectiveInput));
  seccionWorkspaceState.latestFormState = deepCloneSeccion(captureSeccionFormState());
  seccionWorkspaceState.latestResult = {
    source: source,
    mode: (engineResponse && engineResponse.result && engineResponse.result.mode) || effectiveInput.buscar || "",
    rendered_title: title ? title.innerText : "",
    rendered_html: explanation ? explanation.innerHTML : "",
    summary_text: (engineResponse && engineResponse.summary) || (title ? title.innerText : "Resultado guardado"),
    engine_response: deepCloneSeccion(engineResponse || null),
    captured_at: new Date().toISOString(),
  };

  renderSeccionWorkspace();
}

function hydrateSeccionStoredCalculation(calculationItem) {
  if (!calculationItem) return;

  const inputPayload = calculationItem.input_payload || {};
  const formState = inputPayload.form_state || inputPayload;
  applySeccionFormState(formState);

  const title = document.getElementById("titulo");
  const explanation = document.getElementById("explicacion");
  const resultPayload = calculationItem.result_payload || {};
  const hasRenderedResult = !!(resultPayload.rendered_title && resultPayload.rendered_html);
  if (title && resultPayload.rendered_title) {
    title.innerText = resultPayload.rendered_title;
  }
  if (explanation && resultPayload.rendered_html) {
    explanation.innerHTML = resultPayload.rendered_html;
  }

  const nodes = getSeccionWorkspaceNodes();
  if (nodes.saveName) {
    nodes.saveName.value = calculationItem.title || "";
  }

  seccionWorkspaceState.latestInput = deepCloneSeccion(inputPayload.input_data || collectSeccionInputData());
  seccionWorkspaceState.latestEnginePayload = deepCloneSeccion(
    inputPayload.engine_payload || buildSeccionEnginePayload(seccionWorkspaceState.latestInput)
  );
  seccionWorkspaceState.latestFormState = deepCloneSeccion(formState);
  seccionWorkspaceState.latestResult = deepCloneSeccion(resultPayload);
  if (!hasRenderedResult) {
    setSeccionWorkspaceStatus("Calculo recuperado. Recalculando para reconstruir el resultado...", "success");
    iniciarCalculo();
    return;
  }

  showSeccionResultPage();

  const finalSection =
    resultPayload &&
    resultPayload.engine_response &&
    resultPayload.engine_response.result &&
    resultPayload.engine_response.result.calculation &&
    resultPayload.engine_response.result.calculation.final_section;
  if (finalSection != null) {
    setExamSeccion(finalSection);
  }

  setSeccionWorkspaceStatus("Calculo recuperado desde tu cuenta.", "success");
}

function loadSeccionSavedScenario(scenarioId) {
  const scenarioItem = seccionWorkspaceState.scenarios.find(function (item) {
    return item.id === scenarioId;
  });
  if (!scenarioItem) return;

  applySeccionFormState(scenarioItem.state_payload || {});
  const nodes = getSeccionWorkspaceNodes();
  if (nodes.saveName) {
    nodes.saveName.value = scenarioItem.name || "";
  }

  setSeccionWorkspaceStatus("Escenario cargado. Recalculando...", "success");
  iniciarCalculo();
}

function loadSeccionSavedCalculation(calculationId) {
  const calculationItem = seccionWorkspaceState.calculations.find(function (item) {
    return item.id === calculationId;
  });
  if (!calculationItem) return;

  hydrateSeccionStoredCalculation(calculationItem);
}

function updateSeccionSavedItem(type, itemId, updates) {
  const resource = type === "scenario" ? "scenarios" : "calculations";
  return fetchSeccionJson(SECCION_API_BASE + "/" + resource + "/" + itemId, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(updates),
  });
}

function deleteSeccionSavedItem(type, itemId) {
  const resource = type === "scenario" ? "scenarios" : "calculations";
  return fetchSeccionJson(SECCION_API_BASE + "/" + resource + "/" + itemId, {
    method: "DELETE",
  });
}

function refreshSeccionSavedItems() {
  if (!seccionWorkspaceState.authenticated) {
    seccionWorkspaceState.scenarios = [];
    seccionWorkspaceState.calculations = [];
    renderSeccionWorkspace();
    return Promise.resolve();
  }

  const projectId = getSeccionSelectedProjectId();
  let scenarioUrl = SECCION_API_BASE + "/scenarios?tool_id=" + encodeURIComponent(SECCION_TOOL_ID) + "&limit=6";
  let calculationUrl = SECCION_API_BASE + "/calculations?tool_id=" + encodeURIComponent(SECCION_TOOL_ID) + "&limit=6";

  if (projectId != null) {
    scenarioUrl += "&project_id=" + encodeURIComponent(projectId);
    calculationUrl += "&project_id=" + encodeURIComponent(projectId);
  }

  return Promise.all([
    fetchSeccionJson(scenarioUrl),
    fetchSeccionJson(calculationUrl),
  ]).then(function (responses) {
    seccionWorkspaceState.scenarios = Array.isArray(responses[0] && responses[0].items)
      ? responses[0].items
      : [];
    seccionWorkspaceState.calculations = Array.isArray(responses[1] && responses[1].items)
      ? responses[1].items
      : [];
    renderSeccionWorkspace();
  });
}

function renameSeccionSavedScenario(scenarioId) {
  const scenarioItem = seccionWorkspaceState.scenarios.find(function (item) {
    return item.id === scenarioId;
  });
  if (!scenarioItem || seccionWorkspaceState.busy) return;

  const nextName = window.prompt("Nuevo nombre para el escenario:", scenarioItem.name || "");
  if (nextName == null) return;

  const trimmedName = nextName.trim();
  if (!trimmedName) {
    setSeccionWorkspaceStatus("El escenario necesita un nombre.", "warn");
    return;
  }

  seccionWorkspaceState.busy = true;
  renderSeccionWorkspace();
  updateSeccionSavedItem("scenario", scenarioId, { name: trimmedName })
    .then(function () {
      const nodes = getSeccionWorkspaceNodes();
      if (nodes.saveName && nodes.saveName.value.trim() === (scenarioItem.name || "").trim()) {
        nodes.saveName.value = trimmedName;
      }
      setSeccionWorkspaceStatus("Escenario renombrado.", "success");
      return refreshSeccionSavedItems();
    })
    .catch(function (error) {
      setSeccionWorkspaceStatus(
        (error && error.message) || "No se pudo renombrar el escenario.",
        "error"
      );
    })
    .finally(function () {
      seccionWorkspaceState.busy = false;
      renderSeccionWorkspace();
    });
}

function renameSeccionSavedCalculation(calculationId) {
  const calculationItem = seccionWorkspaceState.calculations.find(function (item) {
    return item.id === calculationId;
  });
  if (!calculationItem || seccionWorkspaceState.busy) return;

  const nextName = window.prompt("Nuevo nombre para el calculo:", calculationItem.title || "");
  if (nextName == null) return;

  const trimmedName = nextName.trim();
  if (!trimmedName) {
    setSeccionWorkspaceStatus("El calculo necesita un nombre.", "warn");
    return;
  }

  seccionWorkspaceState.busy = true;
  renderSeccionWorkspace();
  updateSeccionSavedItem("calculation", calculationId, { title: trimmedName })
    .then(function () {
      const nodes = getSeccionWorkspaceNodes();
      if (nodes.saveName && nodes.saveName.value.trim() === (calculationItem.title || "").trim()) {
        nodes.saveName.value = trimmedName;
      }
      setSeccionWorkspaceStatus("Calculo renombrado.", "success");
      return refreshSeccionSavedItems();
    })
    .catch(function (error) {
      setSeccionWorkspaceStatus(
        (error && error.message) || "No se pudo renombrar el calculo.",
        "error"
      );
    })
    .finally(function () {
      seccionWorkspaceState.busy = false;
      renderSeccionWorkspace();
    });
}

function deleteSeccionSavedScenarioById(scenarioId) {
  const scenarioItem = seccionWorkspaceState.scenarios.find(function (item) {
    return item.id === scenarioId;
  });
  if (!scenarioItem || seccionWorkspaceState.busy) return;

  if (!window.confirm('Vas a borrar el escenario "' + (scenarioItem.name || "sin nombre") + '".')) {
    return;
  }

  seccionWorkspaceState.busy = true;
  renderSeccionWorkspace();
  deleteSeccionSavedItem("scenario", scenarioId)
    .then(function () {
      setSeccionWorkspaceStatus("Escenario borrado.", "success");
      return refreshSeccionSavedItems();
    })
    .catch(function (error) {
      setSeccionWorkspaceStatus(
        (error && error.message) || "No se pudo borrar el escenario.",
        "error"
      );
    })
    .finally(function () {
      seccionWorkspaceState.busy = false;
      renderSeccionWorkspace();
    });
}

function deleteSeccionSavedCalculationById(calculationId) {
  const calculationItem = seccionWorkspaceState.calculations.find(function (item) {
    return item.id === calculationId;
  });
  if (!calculationItem || seccionWorkspaceState.busy) return;

  if (!window.confirm('Vas a borrar el calculo "' + (calculationItem.title || "sin nombre") + '".')) {
    return;
  }

  seccionWorkspaceState.busy = true;
  renderSeccionWorkspace();
  deleteSeccionSavedItem("calculation", calculationId)
    .then(function () {
      setSeccionWorkspaceStatus("Calculo borrado.", "success");
      return refreshSeccionSavedItems();
    })
    .catch(function (error) {
      setSeccionWorkspaceStatus(
        (error && error.message) || "No se pudo borrar el calculo.",
        "error"
      );
    })
    .finally(function () {
      seccionWorkspaceState.busy = false;
      renderSeccionWorkspace();
    });
}

function setSeccionSelectedProjectId(projectId) {
  seccionWorkspaceState.selectedProjectId = projectId;
  refreshSeccionSavedItems().catch(function () {
    setSeccionWorkspaceStatus("No se pudieron refrescar los guardados del proyecto.", "warn");
  });
  renderSeccionWorkspace();
}

function createSeccionProject() {
  if (!seccionWorkspaceState.authenticated || seccionWorkspaceState.busy) return;

  const projectName = window.prompt("Nombre del proyecto:");
  if (projectName == null) return;
  const trimmedName = projectName.trim();
  if (!trimmedName) {
    setSeccionWorkspaceStatus("El proyecto necesita un nombre.", "warn");
    return;
  }

  const siteName = window.prompt("Ubicacion o referencia (opcional):", "") || "";

  seccionWorkspaceState.busy = true;
  renderSeccionWorkspace();
  fetchSeccionJson(SECCION_API_BASE + "/projects", {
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

      seccionWorkspaceState.projects.unshift(project);
      seccionWorkspaceState.projects = seccionWorkspaceState.projects
        .filter(function (item, index, array) {
          return array.findIndex(function (entry) { return entry.id === item.id; }) === index;
        });
      seccionWorkspaceState.selectedProjectId = project.id;
      setSeccionWorkspaceStatus("Proyecto creado y seleccionado.", "success");
      return refreshSeccionSavedItems();
    })
    .catch(function (error) {
      setSeccionWorkspaceStatus(
        (error && error.message) || "No se pudo crear el proyecto.",
        "error"
      );
    })
    .finally(function () {
      seccionWorkspaceState.busy = false;
      renderSeccionWorkspace();
    });
}

function refreshSeccionProjects() {
  if (!seccionWorkspaceState.authenticated) {
    seccionWorkspaceState.projects = [];
    seccionWorkspaceState.selectedProjectId = null;
    renderSeccionWorkspace();
    return Promise.resolve();
  }

  return fetchSeccionJson(SECCION_API_BASE + "/projects")
    .then(function (payload) {
      seccionWorkspaceState.projects = Array.isArray(payload && payload.items)
        ? payload.items.filter(function (item) { return !item.is_archived; })
        : [];

      const selectedId = getSeccionSelectedProjectId();
      const stillExists = selectedId != null && seccionWorkspaceState.projects.some(function (item) {
        return item.id === selectedId;
      });
      if (!stillExists) {
        seccionWorkspaceState.selectedProjectId = null;
      }
      renderSeccionWorkspace();
    });
}

function saveSeccionScenario() {
  if (!seccionWorkspaceState.authenticated || seccionWorkspaceState.busy) return;

  const inputData = collectSeccionInputData();
  if (!inputData.buscar) {
    setSeccionWorkspaceStatus("Selecciona primero que deseas calcular.", "warn");
    return;
  }

  const nodes = getSeccionWorkspaceNodes();
  const name = resolveSeccionSaveName("scenario");
  if (nodes.saveName && !nodes.saveName.value.trim()) {
    nodes.saveName.value = name;
  }

  seccionWorkspaceState.busy = true;
  renderSeccionWorkspace();

  fetchSeccionJson(SECCION_API_BASE + "/scenarios", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      tool_id: SECCION_TOOL_ID,
      project_id: getSeccionSelectedProjectId(),
      name: name,
      state_payload: {
        form_state: captureSeccionFormState(),
        input_data: deepCloneSeccion(inputData),
        engine_payload: deepCloneSeccion(buildSeccionEnginePayload(inputData)),
      },
      context_signature: buildSeccionContextSignature(inputData),
    }),
  })
    .then(function () {
      setSeccionWorkspaceStatus("Escenario guardado en backend.", "success");
      return refreshSeccionSavedItems();
    })
    .catch(function (error) {
      setSeccionWorkspaceStatus(
        (error && error.message) || "No se pudo guardar el escenario.",
        "error"
      );
    })
    .finally(function () {
      seccionWorkspaceState.busy = false;
      renderSeccionWorkspace();
    });
}

function saveSeccionCalculation() {
  if (!seccionWorkspaceState.authenticated || seccionWorkspaceState.busy) return;

  if (!seccionWorkspaceState.latestResult || !seccionWorkspaceState.latestFormState) {
    setSeccionWorkspaceStatus("Calcula primero antes de guardar el resultado.", "warn");
    return;
  }

  if (!isCurrentSeccionResultFresh()) {
    setSeccionWorkspaceStatus("Has cambiado datos desde el ultimo calculo. Recalcula antes de guardar.", "warn");
    return;
  }

  const nodes = getSeccionWorkspaceNodes();
  const name = resolveSeccionSaveName("calculation");
  if (nodes.saveName && !nodes.saveName.value.trim()) {
    nodes.saveName.value = name;
  }

  seccionWorkspaceState.busy = true;
  renderSeccionWorkspace();

  fetchSeccionJson(SECCION_API_BASE + "/calculations", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      tool_id: SECCION_TOOL_ID,
      project_id: getSeccionSelectedProjectId(),
      title: name,
      input_payload: {
        form_state: deepCloneSeccion(seccionWorkspaceState.latestFormState),
        input_data: deepCloneSeccion(seccionWorkspaceState.latestInput),
        engine_payload: deepCloneSeccion(seccionWorkspaceState.latestEnginePayload),
      },
      result_payload: deepCloneSeccion(seccionWorkspaceState.latestResult),
      summary_text: seccionWorkspaceState.latestResult.summary_text || "Resultado guardado",
      is_pinned: false,
    }),
  })
    .then(function () {
      setSeccionWorkspaceStatus("Calculo guardado en backend.", "success");
      return refreshSeccionSavedItems();
    })
    .catch(function (error) {
      setSeccionWorkspaceStatus(
        (error && error.message) || "No se pudo guardar el calculo.",
        "error"
      );
    })
    .finally(function () {
      seccionWorkspaceState.busy = false;
      renderSeccionWorkspace();
    });
}

function bindSeccionWorkspace() {
  if (seccionWorkspaceState.workspaceBound) return;
  const nodes = getSeccionWorkspaceNodes();
  if (!nodes.card) return;

  if (nodes.projectSelect) {
    nodes.projectSelect.addEventListener("change", function () {
      setSeccionSelectedProjectId(normalizeSeccionProjectId(nodes.projectSelect.value));
    });
  }
  if (nodes.createProjectBtn) {
    nodes.createProjectBtn.addEventListener("click", createSeccionProject);
  }
  if (nodes.saveScenarioBtn) {
    nodes.saveScenarioBtn.addEventListener("click", saveSeccionScenario);
  }
  if (nodes.saveCalculationBtn) {
    nodes.saveCalculationBtn.addEventListener("click", saveSeccionCalculation);
  }

  nodes.card.addEventListener("click", function (event) {
    const scenarioTrigger = event.target.closest("[data-load-scenario-id]");
    if (scenarioTrigger) {
      event.preventDefault();
      loadSeccionSavedScenario(parseInt(scenarioTrigger.getAttribute("data-load-scenario-id"), 10));
      return;
    }

    const renameScenarioTrigger = event.target.closest("[data-rename-scenario-id]");
    if (renameScenarioTrigger) {
      event.preventDefault();
      renameSeccionSavedScenario(parseInt(renameScenarioTrigger.getAttribute("data-rename-scenario-id"), 10));
      return;
    }

    const deleteScenarioTrigger = event.target.closest("[data-delete-scenario-id]");
    if (deleteScenarioTrigger) {
      event.preventDefault();
      deleteSeccionSavedScenarioById(parseInt(deleteScenarioTrigger.getAttribute("data-delete-scenario-id"), 10));
      return;
    }

    const calculationTrigger = event.target.closest("[data-load-calculation-id]");
    if (calculationTrigger) {
      event.preventDefault();
      loadSeccionSavedCalculation(parseInt(calculationTrigger.getAttribute("data-load-calculation-id"), 10));
      return;
    }

    const renameCalculationTrigger = event.target.closest("[data-rename-calculation-id]");
    if (renameCalculationTrigger) {
      event.preventDefault();
      renameSeccionSavedCalculation(parseInt(renameCalculationTrigger.getAttribute("data-rename-calculation-id"), 10));
      return;
    }

    const deleteCalculationTrigger = event.target.closest("[data-delete-calculation-id]");
    if (deleteCalculationTrigger) {
      event.preventDefault();
      deleteSeccionSavedCalculationById(parseInt(deleteCalculationTrigger.getAttribute("data-delete-calculation-id"), 10));
    }
  });

  seccionWorkspaceState.workspaceBound = true;
}

function initSeccionWorkspace() {
  const nodes = getSeccionWorkspaceNodes();
  if (!nodes.card) return;

  bindSeccionWorkspace();
  seccionWorkspaceState.available = canUseSeccionWorkspaceApi();
  renderSeccionWorkspace();

  if (!seccionWorkspaceState.available) {
    seccionWorkspaceState.ready = true;
    renderSeccionWorkspace();
    return;
  }

  fetchSeccionJson(SECCION_API_BASE + "/me")
    .then(function (payload) {
      seccionWorkspaceState.authenticated = !!(payload && payload.authenticated);
      seccionWorkspaceState.ready = true;
      renderSeccionWorkspace();
      if (!seccionWorkspaceState.authenticated) {
        return null;
      }
      return refreshSeccionProjects().then(function () {
        return refreshSeccionSavedItems();
      });
    })
    .catch(function () {
      seccionWorkspaceState.authenticated = false;
      seccionWorkspaceState.ready = true;
      setSeccionWorkspaceStatus("No se pudo leer tu sesion de guardado.", "warn");
      renderSeccionWorkspace();
    });
}

document.addEventListener("DOMContentLoaded", function () {
  const examMode = new URLSearchParams(window.location.search).get("exam") === "1";
  const sistemaSelect = document.getElementById("sistema");
  const buscarSelect = document.getElementById("buscar");
  const kVisual = document.getElementById("kVisual");
  const formulaUsadaBox = document.getElementById("formulaUsadaBox");
  const practiceModeHint = document.getElementById("practiceModeHint");
  const practiceEqLeft = document.getElementById("practiceEqLeft");
  const practiceFractionLine = document.getElementById("practiceFractionLine");
  const practiceLinearLine = document.getElementById("practiceLinearLine");
  const practiceLinearText = document.getElementById("practiceLinearText");

  const termK = document.getElementById("termK");
  const termL = document.getElementById("termL");
  const termP = document.getElementById("termP");
  const termGamma = document.getElementById("termGamma");
  const termS = document.getElementById("termS");
  const termCaida = document.getElementById("termCaida");
  const termU = document.getElementById("termU");
  const dotNum1 = document.getElementById("dotNum1");
  const dotNum2 = document.getElementById("dotNum2");
  const dotDen1 = document.getElementById("dotDen1");
  const dotDen2 = document.getElementById("dotDen2");
  const caidaMain = document.getElementById("caida");
  const caidaInline = document.getElementById("caidaInline");
  const gammaMain = document.getElementById("gamma");
  const rhoMain = document.getElementById("rho");
  const convGamma = document.getElementById("convGammaMain");
  const convRho = document.getElementById("convRhoMain");
  const convInfo = document.getElementById("convInfoMain");
  const resultadoPage = document.getElementById("pantalla-resultado");
  const goConversionCard = document.getElementById("goConversionCard");
  const goTablaCard = document.getElementById("goTablaCard");
  let syncingConverter = false;

  if (resultadoPage) resultadoPage.classList.add("hidden");

  function actualizarKVisual() {
    if (!kVisual || !sistemaSelect) return;
    kVisual.textContent = sistemaSelect.value === "tri" ? "" : "2";
  }

  function setFormulaUsada(modo) {
    if (!formulaUsadaBox) return;
    const numerador = sistemaSelect?.value === "tri" ? "L · P" : "2 · L · P";

    if (modo === "seccion") {
      formulaUsadaBox.innerHTML =
        '<span class="formula-prefix">Para sección del conductor</span>' +
        '<div class="math-line">' +
        '<span class="math-label">S =</span>' +
        '<span class="formula-frac">' +
        '<span class="num">' + numerador + "</span>" +
        '<span class="den">γ · V · ΔV</span>' +
        '</span></div>';
      return;
    }

    if (modo === "ufinal") {
      formulaUsadaBox.innerHTML =
        '<span class="formula-prefix">Para tensión final</span>' +
        '<div class="math-line"><span class="math-label">U2 = U1 - ΔV</span></div>';
      return;
    }

    if (modo === "uinicio") {
      formulaUsadaBox.innerHTML =
        '<span class="formula-prefix">Para tensión inicial</span>' +
        '<div class="math-line"><span class="math-label">U1 = U2 + ΔV</span></div>';
      return;
    }

    formulaUsadaBox.innerHTML =
      '<span class="formula-prefix">Para caída de tensión</span>' +
      '<div class="math-line">' +
      '<span class="math-label">ΔV =</span>' +
      '<span class="formula-frac">' +
      '<span class="num">' + numerador + "</span>" +
      '<span class="den">γ · S · V</span>' +
      '</span></div>';
  }

  function mostrar(el, visible) {
    if (!el) return;
    el.classList.toggle("hidden", !visible);
  }

  function actualizarVistaModo() {
    const modo = buscarSelect?.value || "caida";
    const esTri = sistemaSelect?.value === "tri";

    setFormulaUsada(modo);

    if (modo === "ufinal") {
      mostrar(practiceFractionLine, false);
      mostrar(practiceLinearLine, true);
      if (practiceLinearText) practiceLinearText.textContent = "U2 = U1 - dV";
      if (practiceModeHint) practiceModeHint.textContent = "Usa U en el término U y dV en el término dV.";
      return;
    }

    if (modo === "uinicio") {
      mostrar(practiceFractionLine, false);
      mostrar(practiceLinearLine, true);
      if (practiceLinearText) practiceLinearText.textContent = "U1 = U2 + dV";
      if (practiceModeHint) practiceModeHint.textContent = "Usa U en el término U y dV en el término dV.";
      return;
    }

    mostrar(practiceFractionLine, true);
    mostrar(practiceLinearLine, false);

    mostrar(termK, !esTri);
    mostrar(termL, true);
    mostrar(termP, true);
    mostrar(termGamma, true);
    mostrar(termU, true);
    mostrar(dotNum1, !esTri);
    mostrar(dotNum2, true);
    mostrar(dotDen1, true);
    mostrar(dotDen2, true);

    if (modo === "seccion") {
      if (practiceEqLeft) practiceEqLeft.textContent = "S =";
      mostrar(termS, false);
      mostrar(termCaida, true);
      if (practiceModeHint) practiceModeHint.textContent = "Para sección, se usa ΔV en el denominador.";
    } else {
      if (practiceEqLeft) practiceEqLeft.textContent = "ΔV =";
      mostrar(termS, true);
      mostrar(termCaida, false);
      if (practiceModeHint) practiceModeHint.textContent = "Para caída, se usa S en el denominador.";
    }
  }

  document.querySelectorAll(".input-clear").forEach(function (input) {
    input.addEventListener("focus", function () {
      if (this.value === "0") this.value = "";
    });
  });

  function setConvInfo(msg) {
    if (convInfo) convInfo.textContent = msg;
  }

  function toPositive(value) {
    const n = parseFloat(String(value).replace(",", "."));
    return Number.isFinite(n) && n > 0 ? n : 0;
  }

  function fromGamma(gammaValue) {
    if (!convGamma || !convRho) return;
    const gamma = toPositive(gammaValue);
    if (!gamma) {
      convRho.value = "";
      setConvInfo("Fórmula: γ = 1 / ρ");
      return;
    }
    const rho = 1 / gamma;
    convRho.value = rho.toFixed(6);
    setConvInfo("ρ = 1 / γ = " + rho.toFixed(6));
    if (rhoMain) rhoMain.value = rho.toFixed(6);
    if (gammaMain) gammaMain.value = gamma;
  }

  function fromRho(rhoValue) {
    if (!convGamma || !convRho) return;
    const rho = toPositive(rhoValue);
    if (!rho) {
      convGamma.value = "";
      setConvInfo("Fórmula: γ = 1 / ρ");
      return;
    }
    const gamma = 1 / rho;
    convGamma.value = gamma.toFixed(4);
    setConvInfo("γ = 1 / ρ = " + gamma.toFixed(4));
    if (gammaMain) gammaMain.value = gamma.toFixed(4);
    if (rhoMain) rhoMain.value = rho;
  }

  if (convGamma && convRho) {
    convGamma.addEventListener("input", function () {
      if (syncingConverter) return;
      syncingConverter = true;
      fromGamma(convGamma.value);
      syncingConverter = false;
    });

    convRho.addEventListener("input", function () {
      if (syncingConverter) return;
      syncingConverter = true;
      fromRho(convRho.value);
      syncingConverter = false;
    });

    if (gammaMain) {
      gammaMain.addEventListener("input", function () {
        if (syncingConverter) return;
        syncingConverter = true;
        convGamma.value = gammaMain.value;
        fromGamma(gammaMain.value);
        syncingConverter = false;
      });
    }

    if (rhoMain) {
      rhoMain.addEventListener("input", function () {
        if (syncingConverter) return;
        syncingConverter = true;
        convRho.value = rhoMain.value;
        fromRho(rhoMain.value);
        syncingConverter = false;
      });
    }

    setConvInfo("Fórmula: γ = 1 / ρ");
  }

  if (caidaMain && caidaInline) {
    caidaInline.value = caidaMain.value;
    caidaMain.addEventListener("input", function () {
      caidaInline.value = caidaMain.value;
    });
    caidaInline.addEventListener("input", function () {
      caidaMain.value = caidaInline.value;
    });
  }

  if (sistemaSelect) {
    sistemaSelect.addEventListener("change", function () {
      actualizarKVisual();
      actualizarVistaModo();
    });
    actualizarKVisual();
  }

  if (buscarSelect) {
    if (examMode) {
      buscarSelect.value = "seccion";
    }
    buscarSelect.addEventListener("change", actualizarVistaModo);
    actualizarVistaModo();
  }

  const seccionRow = document.querySelector(".vertical-page .seccion-row");
  const seccionCards = seccionRow ? Array.from(seccionRow.querySelectorAll(".content-card")) : [];
  const mainCard = seccionRow ? seccionRow.querySelector(".seccion-main-card") : null;
  const conversionCard = seccionCards[1] || null;
  const tablaCard = seccionCards[2] || null;

  function getTargetLeft(card) {
    if (!card) return 0;
    return Math.max(0, card.offsetLeft || 0);
  }

  function bindIndicatorNav(indicator, targetCard) {
    if (!indicator || !targetCard || !seccionRow) return;
    const goToTarget = function () {
      seccionRow.scrollTo({
        left: getTargetLeft(targetCard),
        behavior: "smooth",
      });
    };
    indicator.addEventListener("click", goToTarget);
    indicator.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        goToTarget();
      }
    });
  }

  bindIndicatorNav(goConversionCard, conversionCard);
  bindIndicatorNav(goTablaCard, tablaCard);

  function updateSeccionIndicators() {
    if (!seccionRow || !mainCard) return;
    const startLeft = getTargetLeft(mainCard);
    const hide = seccionRow.scrollLeft > startLeft + 20;
    if (goConversionCard) goConversionCard.style.opacity = hide ? "0" : "1";
    if (goTablaCard) goTablaCard.style.opacity = hide ? "0" : "1";
  }

  if (seccionRow) {
    const focusMainCard = function () {
      seccionRow.scrollTo({
        left: getTargetLeft(mainCard),
        behavior: "auto",
      });
      updateSeccionIndicators();
    };

    focusMainCard();
    requestAnimationFrame(focusMainCard);
    window.setTimeout(focusMainCard, 40);

    seccionRow.addEventListener("scroll", updateSeccionIndicators, { passive: true });
    updateSeccionIndicators();
  }

  initSeccionWorkspace();
});
function iniciarCalculo() {
  const datos = collectSeccionInputData();
  const payload = buildSeccionEnginePayload(datos);

  if (!datos.buscar) {
    alert("Selecciona que deseas calcular.");
    return;
  }

  calcular(Object.assign({}, datos));
  rememberSeccionRenderedResult("local", datos, null);
  requestSeccionRemoteCalculation(payload, datos.buscar);
  showSeccionResultPage();
}

function setExamSeccion(value) {
  const examMode = new URLSearchParams(window.location.search).get("exam") === "1";
  if (!examMode) return;
  try {
    if (value === null || value === undefined || value === "") {
      window.localStorage.removeItem("rebt_exam_total_seccion");
    } else {
      window.localStorage.setItem("rebt_exam_total_seccion", String(value));
    }
  } catch (err) {
    // ignore
  }
}

function obtenerGamma(material, temperatura) {
  if (material === "cobre") {
    if (temperatura >= 90) return 44;
    if (temperatura >= 70) return 48;
    if (temperatura >= 40) return 52;
    return 56;
  }

  if (material === "aluminio") {
    if (temperatura >= 90) return 28;
    if (temperatura >= 70) return 30;
    if (temperatura >= 40) return 32;
    return 35;
  }

  return 56;
}

function calcular(datos) {
  const titulo = document.getElementById("titulo");
  const contenedor = document.getElementById("explicacion");
  contenedor.innerHTML = "";

  let gamma;
  let explicacionConversion = "";
  let explicacionCalculo = "";
  const roundUp2 = (n) => Math.ceil(n * 100) / 100;
  const fmtUp2 = (n) => roundUp2(n).toFixed(2);
  const fracEq = (left, num, den) =>
    "<div class='math-line'><span class='math-label'>" + left + " =</span>" +
    "<span class='formula-frac'><span class='num'>" + num + "</span><span class='den'>" + den + "</span></span></div>";
  const lineEq = (txt) => "<div class='math-line'><span class='math-label'>" + txt + "</span></div>";

  if (datos.gammaInput) {
    gamma = datos.gammaInput;
    explicacionConversion +=
      "<p><strong>Conductividad introducida:</strong></p>" +
      "<p>Se usa gamma = " + gamma + " directamente.</p>";
  } else if (datos.rhoInput) {
    gamma = 1 / datos.rhoInput;
    explicacionConversion +=
      "<p><strong>Conversion de resistividad:</strong></p>" +
      "<p>Formula: gamma = 1 / rho</p>" +
      "<p>Sustitucion: gamma = 1 / " + datos.rhoInput + "</p>" +
      "<p>Resultado: gamma = " + gamma.toFixed(4) + "</p>";
  } else if (datos.alphaInput && datos.temp > 0) {
    const rho20 = datos.material === "cobre" ? 0.0178 : 0.028;
    const rhoT = rho20 * (1 + datos.alphaInput * (datos.temp - 20));
    gamma = 1 / rhoT;
    explicacionConversion +=
      "<p><strong>Correccion por temperatura:</strong></p>" +
      "<p>rho(T) = rho20 * (1 + alpha * (T - 20))</p>" +
      "<p>rho(T) = " + rho20 + " * (1 + " + datos.alphaInput + " * (" + datos.temp + " - 20))</p>" +
      "<p>rho(T) = " + rhoT.toFixed(6) + "</p>" +
      "<p>gamma = 1 / rho(T) = " + gamma.toFixed(4) + "</p>";
  } else {
    gamma = obtenerGamma(datos.material, datos.temp);
    explicacionConversion +=
      "<p><strong>Conductividad de tabla:</strong></p>" +
      "<p>Para " + datos.material + " a " + datos.temp + " C -> gamma = " + gamma + "</p>";
  }

  if (datos.tipoCaida === "porcentaje" && datos.caida > 0 && datos.U > 0) {
    const caidaVoltios = (datos.caida / 100) * datos.U;
    explicacionConversion +=
      "<p><strong>Conversion de porcentaje a voltios:</strong></p>" +
      "<p>ΔV = (% / 100) * V</p>" +
      "<p>ΔV = (" + datos.caida + " / 100) * " + datos.U + "</p>" +
      "<p>ΔV = " + fmtUp2(caidaVoltios) + " V</p>";
    datos.caida = caidaVoltios;
  }

  let Ibase = 0;
  if (datos.P > 0 && datos.U > 0) {
    if (datos.sistema === "mono") {
      Ibase = datos.P / datos.U;
    } else {
      Ibase = datos.P / (Math.sqrt(3) * datos.U);
    }
  }

  let I = Ibase;
  I *= datos.simultaneidad;
  if (datos.servicio === "continuo") I *= 1.25;

  if (datos.buscar === "caida") {
    titulo.innerText = "Cálculo de caída de tensión (ΔV)";
    if (datos.L > 0 && datos.S > 0 && datos.P > 0 && datos.U > 0) {
      const factor = datos.sistema === "mono" ? 2 : 1;
      const deltaV = (factor * datos.L * datos.P) / (gamma * datos.S * datos.U);
      explicacionCalculo +=
        "<hr>" +
        "<p><strong>Formula:</strong></p>" +
        fracEq("ΔV", datos.sistema === "mono" ? "2 · L · P" : "L · P", "γ · S · V") +
        "<p><strong>Sustitucion:</strong></p>" +
        fracEq(
          "ΔV",
          datos.sistema === "mono" ? "2 · " + datos.L + " · " + datos.P : datos.L + " · " + datos.P,
          gamma.toFixed(4) + " · " + datos.S + " · " + datos.U
        ) +
        "<p class='resultado-valor'>ΔV = " + fmtUp2(deltaV) + " V</p>";
    } else {
      explicacionCalculo += "<p class='texto-error'>Faltan datos para calcular la caida de tension.</p>";
    }
  }

  if (datos.buscar === "seccion") {
    titulo.innerText = "Calculo de seccion (S)";

    if (datos.P > 0 && datos.U > 0) {
      let gammaFinal = 0;
      let origenGamma = "";

      if (datos.gammaInput && datos.gammaInput > 0) {
        gammaFinal = datos.gammaInput;
        origenGamma = "Conductividad introducida manualmente";
      } else if (gamma && gamma > 0) {
        gammaFinal = gamma;
        origenGamma = "Conductividad tomada de tabla";
      } else {
        setExamSeccion(null);
        contenedor.innerHTML = "<p class='texto-error'>No hay conductividad valida para calcular seccion.</p>";
        return;
      }

      const factor = datos.sistema === "mono" ? 2 : 1;
      const U2 = datos.caida > 0 ? datos.U - datos.caida : datos.U;
      if (U2 <= 0) {
        setExamSeccion(null);
        contenedor.innerHTML = "<p class='texto-error'>La tension final resulta no valida.</p>";
        return;
      }

      const usarMetodoCaida = datos.L > 0 && datos.caida > 0;
      let S = 0;
      let Scomercial = 0;

      if (usarMetodoCaida) {
        S = (factor * datos.L * datos.P) / (gammaFinal * datos.caida * U2);
        Scomercial = obtenerSeccionComercial(S);
      } else {
        explicacionCalculo +=
          "<p class='texto-aviso texto-semibold'>No se definio caida de tension. Se usara criterio de intensidad.</p>";
      }

      const Fm = factoresMetodo[datos.metodo] || 1;
      const Fa = obtenerFactorAgrupamiento(datos.agrupamiento || 1);
      const IbCorregida = I / (Fm * Fa);
      const SIntensidad = obtenerSeccionPorIntensidad(IbCorregida);
      const SFinal = usarMetodoCaida ? Math.max(Scomercial, SIntensidad) : SIntensidad;

      let mensaje = "";
      if (!usarMetodoCaida) {
        mensaje = "Seccion determinada por intensidad admisible";
      } else if (Scomercial > SIntensidad) {
        mensaje = "Limitada por caida de tension";
      } else if (SIntensidad > Scomercial) {
        mensaje = "Limitada por intensidad admisible";
      } else {
        mensaje = "Cumple por ambos criterios";
      }

      explicacionCalculo +=
        "<hr>" +
        "<div class='resultado-detalle'>" +
        "<div class='resultado-bloque'>" +
        (usarMetodoCaida
          ? "<p><strong>Formula:</strong></p>" +
            fracEq("S", datos.sistema === "mono" ? "2 · L · P" : "L · P", "γ · ΔV · V")
          : "") +
        (usarMetodoCaida
          ? "<p><strong>Sección por caída:</strong> " + fmtUp2(S) + " mm² -> comercial " + Scomercial + " mm²</p>"
          : "<p><strong>Sin calculo por caida.</strong></p>") +
        "<p><strong>Sección mínima por intensidad:</strong> " + SIntensidad + " mm²</p>" +
        "</div>" +
        "<div class='resultado-final'>" +
        "<p class='resultado-final-valor'>S = " + SFinal + " mm²</p>" +
        "<p class='resultado-final-mensaje'>" + mensaje + "</p>" +
        "</div>" +
        "</div>";
      setExamSeccion(SFinal);
    } else {
      setExamSeccion(null);
      explicacionCalculo += "<p class='texto-error'>Faltan potencia o tension para calcular seccion.</p>";
    }
  }

  if (datos.buscar === "ufinal") {
    titulo.innerText = "Tensión final (U2)";
    if (datos.U > 0 && datos.caida > 0) {
      const U2 = datos.U - datos.caida;
      explicacionCalculo +=
        "<p><strong>Formula:</strong></p>" +
        lineEq("U2 = U1 - ΔV") +
        "<p class='resultado-valor'>U2 = " + fmtUp2(U2) + " V</p>";
    } else {
      explicacionCalculo += "<p class='texto-error'>Faltan datos para calcular la tension final.</p>";
    }
  }

  if (datos.buscar === "uinicio") {
    titulo.innerText = "Tensión inicial (U1)";
    if (datos.U > 0 && datos.caida > 0) {
      const U1 = datos.U + datos.caida;
      explicacionCalculo +=
        "<p><strong>Formula:</strong></p>" +
        lineEq("U1 = U2 + ΔV") +
        "<p class='resultado-valor'>U1 = " + fmtUp2(U1) + " V</p>";
    } else {
      explicacionCalculo += "<p class='texto-error'>Faltan datos para calcular la tension inicial.</p>";
    }
  }

  contenedor.innerHTML = explicacionConversion + explicacionCalculo;
}

function obtenerSeccionComercial(sCalculada) {
  const seccionesNormalizadas = [1.5, 2.5, 4, 6, 10, 16, 25, 35, 50, 70, 95, 120, 150, 185, 240, 300];
  for (let i = 0; i < seccionesNormalizadas.length; i++) {
    if (seccionesNormalizadas[i] >= sCalculada) return seccionesNormalizadas[i];
  }
  return seccionesNormalizadas[seccionesNormalizadas.length - 1];
}

const tablaIz = [
  { seccion: 1.5, iz: 15 },
  { seccion: 2.5, iz: 21 },
  { seccion: 4, iz: 28 },
  { seccion: 6, iz: 36 },
  { seccion: 10, iz: 50 },
  { seccion: 16, iz: 68 },
  { seccion: 25, iz: 89 },
  { seccion: 35, iz: 110 },
  { seccion: 50, iz: 140 },
  { seccion: 70, iz: 175 },
  { seccion: 95, iz: 215 },
  { seccion: 120, iz: 250 },
];

function obtenerSeccionPorIntensidad(ib) {
  for (let i = 0; i < tablaIz.length; i++) {
    if (ib <= tablaIz[i].iz) return tablaIz[i].seccion;
  }
  return tablaIz[tablaIz.length - 1].seccion;
}

const factoresMetodo = {
  A: 0.9,
  B: 1,
  C: 1.15,
};

function obtenerFactorAgrupamiento(n) {
  if (n <= 1) return 1;
  if (n === 2) return 0.8;
  if (n === 3) return 0.7;
  if (n <= 6) return 0.65;
  return 0.6;
}

function toggleAvanzado() {
  const bloque = document.getElementById("bloqueAvanzado");
  bloque.classList.toggle("hidden");
}

function toggleIntensidad() {
  const bloque = document.getElementById("bloqueIntensidad");
  bloque.classList.toggle("hidden");
}
