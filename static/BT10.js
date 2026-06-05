// resumen

function numFromSpan(id) {
  const el = document.getElementById(id);
  if (!el) return 0;

  const t = el.textContent.trim();
  if (!t) return 0;

  if (t.includes(",")) {
    return parseFloat(t.replace(/\./g, "").replace(",", ".")) || 0;
  }

  return parseFloat(t) || 0;
}

function format2(value) {
  return (Number(value) || 0).toLocaleString("es-ES", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function formatCompact(value) {
  return (Number(value) || 0).toLocaleString("es-ES", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
}

const BT10_ENGINE_URL = "/api/v1/engines/bt10/run";
const BT10_API_BASE = "/api/v1";
const BT10_TOOL_ID = "BT10";
let bt10RemoteRequestSeq = 0;
let bt10RemoteDebounceId = 0;
let bt10RemoteApplying = false;
let bt10RemoteUserInteracted = false;
let bt10RemoteLastSignature = "";
let bt10WorkspaceSyncing = false;
const bt10WorkspaceState = {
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

function isOfflineBt10Page() {
  const path = window.location.pathname || "";
  return (
    window.location.protocol === "file:" ||
    /\.html$/i.test(path) ||
    path.indexOf("/android_asset/") !== -1 ||
    path.indexOf("/assets/web/") !== -1
  );
}

function getBt10CsrfToken() {
  const meta = document.querySelector('meta[name="rebt-csrf-token"]');
  return meta ? (meta.getAttribute("content") || "") : "";
}

function canUseBt10BackendEngine() {
  return !isOfflineBt10Page() && typeof window.fetch === "function" && !!getBt10CsrfToken();
}

function canUseBt10WorkspaceApi() {
  return !isOfflineBt10Page() && typeof window.fetch === "function";
}

function deepCloneBt10(value) {
  return value == null ? value : JSON.parse(JSON.stringify(value));
}

function fetchBt10Json(url, options) {
  options = options || {};
  options.headers = Object.assign(
    {
      "Accept": "application/json",
    },
    options.headers || {}
  );

  if (getBt10CsrfToken() && !options.headers["X-CSRF-Token"]) {
    options.headers["X-CSRF-Token"] = getBt10CsrfToken();
  }

  return window.fetch(url, options).then(function (response) {
    const contentType = response.headers.get("content-type") || "";
    const isJson = contentType.indexOf("application/json") !== -1;

    if (!response.ok) {
      if (isJson) {
        return response.json().then(function (payload) {
          const error = new Error((payload && payload.error) || ("HTTP " + response.status));
          error.status = response.status;
          error.payload = payload;
          throw error;
        });
      }
      throw new Error("HTTP " + response.status);
    }

    return isJson ? response.json() : null;
  });
}

function readBt10InlineValue(node) {
  if (!node) return 0;
  if ("value" in node) {
    return toNumInput(node.value);
  }
  return toNumInput(node.textContent);
}

function buildBt10Payload() {
  const ksNode = document.getElementById("ks");

  const basicGroups = Array.from(document.querySelectorAll("#pvBasicList .pv-term")).map(function (group) {
    return {
      count: readBt10InlineValue(group.querySelector(".pv-count, .inline-editor")),
      power: toNumInput(group.querySelector(".pv-power")?.value),
    };
  });

  const elevatedGroups = Array.from(document.querySelectorAll("#pvElevatedList .pv-term")).map(function (group) {
    return {
      count: readBt10InlineValue(group.querySelector(".pv-count, .inline-editor")),
      power: toNumInput(group.querySelector(".pv-power")?.value),
    };
  });

  return {
    viviendas: {
      ks: readBt10InlineValue(ksNode),
      basic_groups: basicGroups,
      elevated_groups: elevatedGroups,
    },
    ascensores: Array.from(document.querySelectorAll(".asc-input")).map(function (input) {
      return {
        power_kw: toNumInput(input.value),
      };
    }),
    grupo_presion: Array.from(document.querySelectorAll("#gpTable tr")).map(function (row) {
      return {
        power: toNumInput(row.querySelector(".gpPower")?.value),
        unit: row.querySelector(".gpUnit")?.value || "w",
      };
    }),
    alumbrado: Array.from(document.querySelectorAll("#alTable tr")).map(function (row) {
      return {
        area: toNumInput(row.querySelector(".alArea")?.value),
        coefficient: toNumInput(row.querySelector(".alCoef")?.value),
        lighting_type: row.querySelector(".alType")?.value || "normal",
      };
    }),
    locales: Array.from(document.querySelectorAll("#lcTable tr")).map(function (row) {
      return {
        area: toNumInput(row.querySelector(".lc-area")?.value),
      };
    }),
    garaje: Array.from(document.querySelectorAll("#gTable tr")).map(function (row) {
      const ventilationValue = row.querySelector(".ventilation")?.value || "10";
      return {
        area: toNumInput(row.querySelector(".g-input")?.value),
        factor: toNumInput(ventilationValue),
        ventilation: ventilationValue === "20" ? "forzada" : "natural",
      };
    }),
    vehiculos: {
      places: toNumInput(document.getElementById("vePlazas")?.value),
      mode: document.getElementById("veMode")?.value || "sin",
    },
  };
}

function applyBt10RemoteLocales(locales) {
  const rows = document.querySelectorAll("#lcTable tr");
  rows.forEach(function (row, index) {
    const out = row.querySelector(".lc-out");
    const remoteRow = locales.rows[index];
    if (!out || !remoteRow) return;

    if (remoteRow.minimum_applied) {
      out.innerHTML =
        '<span class="lc-raw">' +
        format2(remoteRow.raw_power) +
        " W</span>" +
        '<span class="lc-min">' +
        format2(remoteRow.applied_power) +
        " W</span>";
      out.title = "Aplicado m\u00EDnimo reglamentario (3.450 W)";
    } else if (remoteRow.raw_power > 0) {
      out.textContent = format2(remoteRow.raw_power) + " W";
      out.removeAttribute("title");
    } else {
      out.textContent = format2(0);
      out.removeAttribute("title");
    }
  });
}

function applyBt10RemoteResult(result) {
  const viviendas = result.viviendas || {};
  const ascensores = result.ascensores || {};
  const grupoPresion = result.grupo_presion || {};
  const alumbrado = result.alumbrado || {};
  const locales = result.locales || {};
  const garaje = result.garaje || {};
  const vehiculos = result.vehiculos || {};

  bt10RemoteApplying = true;
  try {
    const ksEl = document.getElementById("ks");
    const ksFormulaLine = document.getElementById("ksFormulaLine");
    const ksFormulaN = document.getElementById("ksFormulaN");
    const ksFormulaValue = document.getElementById("ksFormulaValue");

    if (document.getElementById("nViv")) {
      document.getElementById("nViv").textContent = formatCompact(viviendas.total_dwellings || 0);
    }
    if (document.getElementById("pMedia")) {
      document.getElementById("pMedia").textContent = format2(viviendas.average_power || 0);
    }
    if (document.getElementById("pv")) {
      document.getElementById("pv").textContent = format2(viviendas.total_power || 0);
    }
    if (ksEl) {
      const ksText = formatCompact(viviendas.ks_applied || 0);
      if ("value" in ksEl && ksEl.tagName === "INPUT") {
        ksEl.value = ksText;
      } else {
        ksEl.textContent = ksText;
      }
      if (viviendas.auto_formula) {
        ksEl.dataset.autoKs = "true";
      } else if (ksEl.dataset) {
        delete ksEl.dataset.autoKs;
      }
    }
    if (ksFormulaLine && ksFormulaN && ksFormulaValue) {
      if (viviendas.auto_formula) {
        ksFormulaN.textContent = formatCompact(viviendas.formula_n || 0);
        ksFormulaValue.textContent = formatCompact(viviendas.formula_value || 0);
        ksFormulaLine.classList.remove("hidden");
      } else {
        ksFormulaLine.classList.add("hidden");
      }
    }

    if (document.getElementById("ascIta")) {
      const itaLabels = ascensores.ita_labels || (ascensores.entries || []).map(function (entry) {
        return entry.ita_label;
      });
      document.getElementById("ascIta").textContent = itaLabels.length ? itaLabels.join(" · ") : "-";
    }
    if (document.getElementById("ascSumExpr")) {
      document.getElementById("ascSumExpr").textContent = (ascensores.entered_kw || []).length
        ? ascensores.entered_kw.map(formatCompact).join(" + ")
        : "0";
    }
    if (document.getElementById("ascSum")) {
      document.getElementById("ascSum").textContent = format2(ascensores.sum_kw || 0);
    }
    if (document.getElementById("ascMaxExpr")) {
      document.getElementById("ascMaxExpr").textContent = (ascensores.entered_kw || []).length
        ? ascensores.entered_kw.map(formatCompact).join("; ")
        : "0";
    }
    if (document.getElementById("ascMax")) {
      document.getElementById("ascMax").textContent = format2(ascensores.max_kw || 0);
    }
    if (document.getElementById("pAscTotal")) {
      document.getElementById("pAscTotal").textContent = format2(ascensores.total_power || 0);
    }

    if (document.getElementById("gpSuma")) {
      document.getElementById("gpSuma").textContent = format2(grupoPresion.sum_power || 0);
    }
    if (document.getElementById("gpMayor")) {
      document.getElementById("gpMayor").textContent = format2(grupoPresion.max_power || 0);
    }
    if (document.getElementById("gpResultado")) {
      document.getElementById("gpResultado").textContent = format2(grupoPresion.total_power || 0);
    }

    if (document.getElementById("pInc")) {
      document.getElementById("pInc").textContent = format2(alumbrado.incandescent_power || 0);
    }
    if (document.getElementById("pFluBase")) {
      document.getElementById("pFluBase").textContent = format2(alumbrado.discharge_base_power || 0);
    }
    if (document.getElementById("pFluCoef")) {
      document.getElementById("pFluCoef").textContent = format2(alumbrado.discharge_extra_power || 0);
    }
    if (document.getElementById("pAlTotal")) {
      document.getElementById("pAlTotal").textContent = format2(alumbrado.total_power || 0);
    }
    if (document.getElementById("coefLine")) {
      document.getElementById("coefLine").style.display = alumbrado.show_discharge_extra ? "block" : "none";
    }

    applyBt10RemoteLocales(locales);
    if (document.getElementById("pLcTotal")) {
      document.getElementById("pLcTotal").textContent = format2(locales.total_power || 0);
    }

    if (document.getElementById("gSuperficie")) {
      document.getElementById("gSuperficie").textContent = format2(garaje.natural_area || 0);
    }
    if (document.getElementById("gSuperficieF")) {
      document.getElementById("gSuperficieF").textContent = format2(garaje.forced_area || 0);
    }
    if (document.getElementById("gPotNatural")) {
      document.getElementById("gPotNatural").textContent = format2(garaje.natural_power || 0);
    }
    if (document.getElementById("gPotForzada")) {
      document.getElementById("gPotForzada").textContent = format2(garaje.forced_power || 0);
    }
    if (document.getElementById("pGTotal")) {
      document.getElementById("pGTotal").textContent = format2(garaje.total_power || 0);
    }

    if (document.getElementById("veFs")) {
      document.getElementById("veFs").textContent = format2(vehiculos.simultaneity_factor || 0);
    }
    if (document.getElementById("veBase")) {
      document.getElementById("veBase").textContent = format2(vehiculos.base_power || 0);
    }
    if (document.getElementById("pVeTotal")) {
      document.getElementById("pVeTotal").textContent = format2(vehiculos.total_power || 0);
    }

    updateResumen();
  } finally {
    bt10RemoteApplying = false;
  }
}

function getBt10WorkspaceNodes() {
  return {
    card: document.getElementById("bt10WorkspaceCard"),
    meta: document.getElementById("bt10WorkspaceMeta"),
    guestHint: document.getElementById("bt10GuestHint"),
    actions: document.getElementById("bt10WorkspaceActions"),
    projectSelect: document.getElementById("bt10ProjectSelect"),
    createProjectBtn: document.getElementById("bt10CreateProjectBtn"),
    saveName: document.getElementById("bt10SaveName"),
    saveScenarioBtn: document.getElementById("bt10SaveScenarioBtn"),
    saveCalculationBtn: document.getElementById("bt10SaveCalculationBtn"),
    status: document.getElementById("bt10SaveStatus"),
    scenarioList: document.getElementById("bt10ScenarioList"),
    scenarioEmpty: document.getElementById("bt10ScenarioEmpty"),
    calculationList: document.getElementById("bt10CalculationList"),
    calculationEmpty: document.getElementById("bt10CalculationEmpty"),
  };
}

function setBt10WorkspaceStatus(message, tone) {
  bt10WorkspaceState.statusMessage = message || "";
  bt10WorkspaceState.statusTone = tone || "";
  renderBt10Workspace();
}

function normalizeBt10ProjectId(value) {
  const parsed = parseInt(value, 10);
  return Number.isInteger(parsed) ? parsed : null;
}

function getBt10SelectedProjectId() {
  return Number.isInteger(bt10WorkspaceState.selectedProjectId)
    ? bt10WorkspaceState.selectedProjectId
    : null;
}

function collectBt10FormState() {
  return deepCloneBt10(buildBt10Payload());
}

function setBt10NodeValue(node, value, fallbackText) {
  if (!node) return;
  const nextValue = value == null ? (fallbackText || "") : String(value);
  if ("value" in node && node.tagName === "INPUT") {
    node.value = nextValue;
  } else {
    node.textContent = nextValue;
  }
}

function createBt10PvTerm(type, data) {
  const term = document.createElement("span");
  term.className = "pv-term";

  if (type === "basica") {
    term.innerHTML = `
      <span class="editable pv-count">0</span><strong>  · </strong>
      <select class="pv-power" data-tipo="basica">
        <option value="5750">5.750</option>
        <option value="7360">7.360</option>
      </select>
      <button type="button" class="pv-add-btn" data-tipo="basica">+</button>
    `;
  } else {
    term.innerHTML = `
      <span class="editable pv-count">0</span><strong>  · </strong>
      <select class="pv-power" data-tipo="elevada">
        <option value="9200">9.200</option>
        <option value="11500">11.500</option>
        <option value="14490">14.490</option>
      </select>
      <button type="button" class="pv-add-btn" data-tipo="elevada">+</button>
    `;
  }

  const countNode = term.querySelector(".pv-count");
  const powerNode = term.querySelector(".pv-power");
  if (countNode) {
    countNode.textContent = formatCompact((data && data.count) || 0);
    attachEditable(countNode);
  }
  if (powerNode && data && data.power != null) {
    powerNode.value = String(data.power);
  }
  return term;
}

function createBt10AscRow(index, powerKw) {
  const tr = document.createElement("tr");
  tr.innerHTML = `
    <td class="border p-2">${index}</td>
    <td class="border p-2">
      <input type="number" step="0.1"
             class="input-full asc-input"
             placeholder="0"
             value="${powerKw == null ? "" : String(powerKw)}">
    </td>
  `;
  return tr;
}

function createBt10GpRow(index, power, unit) {
  const tr = document.createElement("tr");
  tr.innerHTML = `
    <td>${index}</td>
    <td>
      <input type="number" step="0.1"
             class="input-full gpPower"
             placeholder="0"
             value="${power == null ? "" : String(power)}">
    </td>
    <td>
      <select class="select-small gpUnit">
        <option value="w">W</option>
        <option value="cv">CV</option>
      </select>
    </td>
  `;
  const select = tr.querySelector(".gpUnit");
  if (select) {
    select.value = unit || "w";
  }
  return tr;
}

function createBt10AlRow(index, area, coefficient, lightingType) {
  const tr = document.createElement("tr");
  tr.innerHTML = `
    <td>${index}</td>
    <td>
      <input type="number" class="input-full alArea" placeholder="0" value="${area == null ? "" : String(area)}">
    </td>
    <td>
      <input type="number" step="0.1" class="input-full alCoef" placeholder="0" value="${coefficient == null ? "" : String(coefficient)}">
    </td>
    <td>
      <select class="select-small alType">
        <option value="normal">Incandescencia / halógena</option>
        <option value="descarga">Fluorescencia / LED</option>
      </select>
    </td>
  `;
  const select = tr.querySelector(".alType");
  if (select) {
    select.value = lightingType || "normal";
  }
  return tr;
}

function createBt10LcRow(index, area) {
  const tr = document.createElement("tr");
  tr.innerHTML = `
    <td>${index}</td>
    <td>
      <input type="number"
             class="input-full lc-area"
             placeholder="0"
             value="${area == null ? "" : String(area)}">
    </td>
    <td>
      <span class ="coef-fijo">100 W/m</span>
    </td>
    <td>
      <span class="lc-out">0</span>
    </td>
  `;
  return tr;
}

function createBt10GarajeRow(index, area, ventilation) {
  const tr = document.createElement("tr");
  tr.innerHTML = `
    <td>${index}</td>
    <td>
      <input type="number" class="input-full g-input" placeholder="0" value="${area == null ? "" : String(area)}">
    </td>
    <td>
      <select class="select-small ventilation">
        <option value="10">Natural (10 W/m)</option>
        <option value="20">Forzada (20 W/m)</option>
      </select>
    </td>
  `;
  const select = tr.querySelector(".ventilation");
  if (select) {
    select.value = ventilation === "forzada" ? "20" : "10";
  }
  return tr;
}

function recalculateBt10AllLocal() {
  if (typeof recalcularPV === "function") recalcularPV();
  if (typeof window.bt10RecalcAsc === "function") window.bt10RecalcAsc();
  if (typeof recalcularGP === "function") recalcularGP();
  if (typeof calcAL === "function") calcAL();
  if (typeof recalcLC === "function") recalcLC();
  if (typeof calcG === "function") calcG();
  if (typeof calcVE === "function") calcVE();
  updateResumen();
}

function applyBt10FormState(statePayload, options) {
  const settings = options || {};
  const formState = (statePayload && statePayload.form_state) || statePayload || {};
  const viviendas = formState.viviendas || {};
  const basicGroups = Array.isArray(viviendas.basic_groups) && viviendas.basic_groups.length
    ? viviendas.basic_groups
    : [{ count: 0, power: 5750 }];
  const elevatedGroups = Array.isArray(viviendas.elevated_groups) && viviendas.elevated_groups.length
    ? viviendas.elevated_groups
    : [{ count: 0, power: 9200 }];
  const ascensores = Array.isArray(formState.ascensores) && formState.ascensores.length
    ? formState.ascensores
    : [{ power_kw: 0 }];
  const grupoPresion = Array.isArray(formState.grupo_presion) && formState.grupo_presion.length
    ? formState.grupo_presion
    : [{ power: 0, unit: "w" }];
  const alumbrado = Array.isArray(formState.alumbrado) && formState.alumbrado.length
    ? formState.alumbrado
    : [{ area: 0, coefficient: 0, lighting_type: "normal" }];
  const locales = Array.isArray(formState.locales) && formState.locales.length
    ? formState.locales
    : [{ area: 0 }];
  const garaje = Array.isArray(formState.garaje) && formState.garaje.length
    ? formState.garaje
    : [{ area: 0, ventilation: "natural" }];
  const vehiculos = formState.vehiculos || {};

  bt10WorkspaceSyncing = true;
  try {
    const basicList = document.getElementById("pvBasicList");
    const elevatedList = document.getElementById("pvElevatedList");
    if (basicList) {
      basicList.innerHTML = "";
      basicGroups.forEach(function (group) {
        basicList.appendChild(createBt10PvTerm("basica", group));
      });
    }
    if (elevatedList) {
      elevatedList.innerHTML = "";
      elevatedGroups.forEach(function (group) {
        elevatedList.appendChild(createBt10PvTerm("elevada", group));
      });
    }

    const ksNode = document.getElementById("ks");
    if (ksNode) {
      if (ksNode.dataset) {
        delete ksNode.dataset.autoKs;
      }
      setBt10NodeValue(ksNode, viviendas.ks == null ? 0 : viviendas.ks, "0");
    }

    const ascTable = document.getElementById("ascTable");
    if (ascTable) {
      ascTable.innerHTML = "";
      ascensores.forEach(function (entry, index) {
        ascTable.appendChild(createBt10AscRow(index + 1, entry.power_kw));
      });
    }

    const gpTable = document.getElementById("gpTable");
    if (gpTable) {
      gpTable.innerHTML = "";
      grupoPresion.forEach(function (entry, index) {
        gpTable.appendChild(createBt10GpRow(index + 1, entry.power, entry.unit));
      });
    }

    const alTable = document.getElementById("alTable");
    if (alTable) {
      alTable.innerHTML = "";
      alumbrado.forEach(function (entry, index) {
        alTable.appendChild(createBt10AlRow(index + 1, entry.area, entry.coefficient, entry.lighting_type));
      });
    }

    const lcTable = document.getElementById("lcTable");
    if (lcTable) {
      lcTable.innerHTML = "";
      locales.forEach(function (entry, index) {
        lcTable.appendChild(createBt10LcRow(index + 1, entry.area));
      });
    }

    const gTable = document.getElementById("gTable");
    if (gTable) {
      gTable.innerHTML = "";
      garaje.forEach(function (entry, index) {
        gTable.appendChild(createBt10GarajeRow(index + 1, entry.area, entry.ventilation));
      });
    }

    const vePlazas = document.getElementById("vePlazas");
    if (vePlazas) {
      vePlazas.value = vehiculos.places == null ? "" : String(vehiculos.places);
    }
    const veMode = document.getElementById("veMode");
    if (veMode) {
      veMode.value = vehiculos.mode || "sin";
    }
  } finally {
    bt10WorkspaceSyncing = false;
  }

  if (!settings.skipCalculate) {
    const previousInteracted = bt10RemoteUserInteracted;
    bt10RemoteUserInteracted = false;
    recalculateBt10AllLocal();
    bt10RemoteUserInteracted = previousInteracted;
  }
}

function formatBt10SavedTime(value) {
  if (!value) return "Sin fecha";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "Sin fecha";
  return parsed.toLocaleString("es-ES", {
    dateStyle: "short",
    timeStyle: "short",
  });
}

function buildBt10ContextSignature() {
  const payload = buildBt10Payload();
  return [
    BT10_TOOL_ID,
    payload.viviendas.basic_groups.length,
    payload.viviendas.elevated_groups.length,
    payload.ascensores.length,
    payload.grupo_presion.length,
    payload.alumbrado.length,
    payload.locales.length,
    payload.garaje.length,
    payload.vehiculos.places || 0,
    payload.vehiculos.mode || "sin",
  ].join("|");
}

function buildBt10SaveName(kind) {
  const nodes = getBt10WorkspaceNodes();
  const typed = nodes.saveName && nodes.saveName.value.trim();
  if (typed) return typed;

  const totalText = (document.getElementById("rTotal")?.textContent || "").trim();
  if (totalText && totalText !== "0,00") {
    return (kind === "calculation" ? "Calculo " : "Escenario ") + "BT10 " + totalText + " W";
  }

  return kind === "calculation" ? "Calculo BT10" : "Escenario BT10";
}

function isBt10CurrentResultFresh() {
  if (!bt10WorkspaceState.latestFormState) return false;
  try {
    return JSON.stringify(collectBt10FormState()) === JSON.stringify(bt10WorkspaceState.latestFormState);
  } catch (error) {
    return false;
  }
}

function captureBt10Result(source, engineResult) {
  const totalText = (document.getElementById("rTotal")?.textContent || "").trim();
  return {
    source: source,
    summary_text: totalText && totalText !== "0,00" ? ("BT10 " + totalText + " W") : "Resultado guardado",
    engine_result: deepCloneBt10(engineResult || null),
    captured_at: new Date().toISOString(),
  };
}

function rememberBt10Result(source, engineResult) {
  bt10WorkspaceState.latestFormState = deepCloneBt10(collectBt10FormState());
  bt10WorkspaceState.latestEnginePayload = deepCloneBt10(buildBt10Payload());
  bt10WorkspaceState.latestResult = captureBt10Result(source, engineResult);
  renderBt10Workspace();
}

function renderBt10SavedList(items, type, listNode, emptyNode) {
  if (!listNode || !emptyNode) return;
  listNode.innerHTML = "";

  if (!items.length) {
    emptyNode.classList.remove("hidden");
    return;
  }

  emptyNode.classList.add("hidden");
  items.forEach(function (item) {
    const wrapper = document.createElement("article");
    wrapper.className = "bt10-saved-item";

    const copy = document.createElement("div");
    copy.className = "bt10-saved-copy";

    const title = document.createElement("strong");
    title.className = "bt10-saved-title";
    title.textContent = type === "scenario" ? item.name : item.title;

    const meta = document.createElement("span");
    meta.className = "bt10-saved-meta";
    meta.textContent = formatBt10SavedTime(item.updated_at || item.created_at);

    copy.appendChild(title);
    copy.appendChild(meta);

    if (type === "calculation" && item.summary_text) {
      const summary = document.createElement("span");
      summary.className = "bt10-saved-summary";
      summary.textContent = item.summary_text;
      copy.appendChild(summary);
    }

    const actions = document.createElement("div");
    actions.className = "bt10-saved-actions";

    const openButton = document.createElement("button");
    openButton.type = "button";
    openButton.className = "bt10-saved-open";
    openButton.textContent = "Abrir";
    openButton.disabled = !!bt10WorkspaceState.busy;
    openButton.setAttribute(
      type === "scenario" ? "data-load-scenario-id" : "data-load-calculation-id",
      String(item.id)
    );

    const renameButton = document.createElement("button");
    renameButton.type = "button";
    renameButton.className = "bt10-saved-action";
    renameButton.textContent = "Renombrar";
    renameButton.disabled = !!bt10WorkspaceState.busy;
    renameButton.setAttribute(
      type === "scenario" ? "data-rename-scenario-id" : "data-rename-calculation-id",
      String(item.id)
    );

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "bt10-saved-action is-danger";
    deleteButton.textContent = "Borrar";
    deleteButton.disabled = !!bt10WorkspaceState.busy;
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

function renderBt10Workspace() {
  const nodes = getBt10WorkspaceNodes();
  if (!nodes.card) return;

  if (!bt10WorkspaceState.available) {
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
    nodes.meta.textContent = bt10WorkspaceState.authenticated
      ? "Escenarios y calculos BT10 sincronizados con tu cuenta."
      : "Accede para guardar escenarios y calculos completos de BT10.";
  }

  if (nodes.guestHint) {
    nodes.guestHint.classList.toggle("hidden", bt10WorkspaceState.authenticated);
  }

  if (nodes.actions) {
    nodes.actions.classList.toggle("hidden", !bt10WorkspaceState.authenticated);
  }

  if (nodes.projectSelect) {
    const currentValue = String(getBt10SelectedProjectId() || "");
    nodes.projectSelect.innerHTML = "";

    const defaultOption = document.createElement("option");
    defaultOption.value = "";
    defaultOption.textContent = "Sin proyecto";
    nodes.projectSelect.appendChild(defaultOption);

    bt10WorkspaceState.projects.forEach(function (project) {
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

    nodes.projectSelect.disabled = !bt10WorkspaceState.authenticated || bt10WorkspaceState.busy;
  }

  if (nodes.createProjectBtn) {
    nodes.createProjectBtn.disabled =
      !bt10WorkspaceState.ready ||
      !bt10WorkspaceState.authenticated ||
      bt10WorkspaceState.busy;
  }

  if (nodes.status) {
    nodes.status.textContent = bt10WorkspaceState.statusMessage || "";
    nodes.status.className = "note-text bt10-save-status";
    if (bt10WorkspaceState.statusTone) {
      nodes.status.classList.add("is-" + bt10WorkspaceState.statusTone);
    }
    nodes.status.classList.toggle("hidden", !bt10WorkspaceState.statusMessage);
  }

  if (nodes.saveScenarioBtn) {
    nodes.saveScenarioBtn.disabled =
      !bt10WorkspaceState.ready ||
      !bt10WorkspaceState.authenticated ||
      bt10WorkspaceState.busy;
  }

  if (nodes.saveCalculationBtn) {
    nodes.saveCalculationBtn.disabled =
      !bt10WorkspaceState.ready ||
      !bt10WorkspaceState.authenticated ||
      bt10WorkspaceState.busy ||
      !bt10WorkspaceState.latestResult ||
      !isBt10CurrentResultFresh();
  }

  renderBt10SavedList(
    bt10WorkspaceState.scenarios,
    "scenario",
    nodes.scenarioList,
    nodes.scenarioEmpty
  );
  renderBt10SavedList(
    bt10WorkspaceState.calculations,
    "calculation",
    nodes.calculationList,
    nodes.calculationEmpty
  );
}

function refreshBt10Projects() {
  if (!bt10WorkspaceState.authenticated) {
    bt10WorkspaceState.projects = [];
    bt10WorkspaceState.selectedProjectId = null;
    renderBt10Workspace();
    return Promise.resolve([]);
  }

  return fetchBt10Json(BT10_API_BASE + "/projects")
    .then(function (payload) {
      bt10WorkspaceState.projects = Array.isArray(payload && payload.items)
        ? payload.items
        : [];
      const selectedId = getBt10SelectedProjectId();
      const stillExists = selectedId != null && bt10WorkspaceState.projects.some(function (item) {
        return item.id === selectedId;
      });
      if (!stillExists) {
        bt10WorkspaceState.selectedProjectId = null;
      }
      renderBt10Workspace();
      return bt10WorkspaceState.projects;
    });
}

function refreshBt10SavedItems() {
  if (!bt10WorkspaceState.authenticated) {
    bt10WorkspaceState.scenarios = [];
    bt10WorkspaceState.calculations = [];
    renderBt10Workspace();
    return Promise.resolve([]);
  }

  const projectId = getBt10SelectedProjectId();
  const projectQuery = projectId ? "&project_id=" + encodeURIComponent(String(projectId)) : "";
  const scenarioUrl = BT10_API_BASE + "/scenarios?tool_id=" + encodeURIComponent(BT10_TOOL_ID) + projectQuery;
  const calculationUrl = BT10_API_BASE + "/calculations?tool_id=" + encodeURIComponent(BT10_TOOL_ID) + projectQuery;

  return Promise.all([
    fetchBt10Json(scenarioUrl),
    fetchBt10Json(calculationUrl),
  ]).then(function (responses) {
    bt10WorkspaceState.scenarios = Array.isArray(responses[0] && responses[0].items)
      ? responses[0].items
      : [];
    bt10WorkspaceState.calculations = Array.isArray(responses[1] && responses[1].items)
      ? responses[1].items
      : [];
    renderBt10Workspace();
    return responses;
  });
}

function setBt10SelectedProjectId(projectId) {
  bt10WorkspaceState.selectedProjectId = projectId;
  renderBt10Workspace();
  return refreshBt10SavedItems().catch(function () {
    setBt10WorkspaceStatus("No se pudieron refrescar los guardados del proyecto.", "warn");
  });
}

function createBt10Project() {
  if (!bt10WorkspaceState.authenticated || bt10WorkspaceState.busy) return;

  const name = window.prompt("Nombre del nuevo proyecto:");
  if (name == null) return;
  const trimmedName = name.trim();
  if (!trimmedName) {
    setBt10WorkspaceStatus("El proyecto necesita un nombre.", "warn");
    return;
  }

  bt10WorkspaceState.busy = true;
  renderBt10Workspace();
  fetchBt10Json(BT10_API_BASE + "/projects", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      name: trimmedName,
    }),
  })
    .then(function (payload) {
      const project = payload && payload.item ? payload.item : payload;
      bt10WorkspaceState.projects.unshift(project);
      bt10WorkspaceState.projects = bt10WorkspaceState.projects.filter(function (item, index, array) {
        return array.findIndex(function (candidate) { return candidate.id === item.id; }) === index;
      });
      bt10WorkspaceState.selectedProjectId = project.id;
      setBt10WorkspaceStatus("Proyecto creado y seleccionado.", "success");
      return refreshBt10SavedItems();
    })
    .catch(function (error) {
      setBt10WorkspaceStatus(
        (error && error.message) || "No se pudo crear el proyecto.",
        "error"
      );
    })
    .finally(function () {
      bt10WorkspaceState.busy = false;
      renderBt10Workspace();
    });
}

function saveBt10Scenario() {
  if (!bt10WorkspaceState.authenticated || bt10WorkspaceState.busy) return;

  const name = buildBt10SaveName("scenario");
  const nodes = getBt10WorkspaceNodes();
  if (nodes.saveName && !nodes.saveName.value.trim()) {
    nodes.saveName.value = name;
  }

  bt10WorkspaceState.busy = true;
  renderBt10Workspace();
  fetchBt10Json(BT10_API_BASE + "/scenarios", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      tool_id: BT10_TOOL_ID,
      project_id: getBt10SelectedProjectId(),
      name: name,
      state_payload: {
        form_state: collectBt10FormState(),
        engine_payload: deepCloneBt10(buildBt10Payload()),
      },
      context_signature: buildBt10ContextSignature(),
    }),
  })
    .then(function () {
      setBt10WorkspaceStatus("Escenario guardado en backend.", "success");
      return refreshBt10SavedItems();
    })
    .catch(function (error) {
      setBt10WorkspaceStatus(
        (error && error.message) || "No se pudo guardar el escenario.",
        "error"
      );
    })
    .finally(function () {
      bt10WorkspaceState.busy = false;
      renderBt10Workspace();
    });
}

function saveBt10Calculation() {
  if (!bt10WorkspaceState.authenticated || bt10WorkspaceState.busy) return;
  if (!bt10WorkspaceState.latestResult) {
    setBt10WorkspaceStatus("Calcula primero antes de guardar el resultado.", "warn");
    return;
  }
  if (!isBt10CurrentResultFresh()) {
    setBt10WorkspaceStatus("Has cambiado datos desde el ultimo calculo. Recalcula antes de guardar.", "warn");
    return;
  }

  const name = buildBt10SaveName("calculation");
  const nodes = getBt10WorkspaceNodes();
  if (nodes.saveName && !nodes.saveName.value.trim()) {
    nodes.saveName.value = name;
  }

  bt10WorkspaceState.busy = true;
  renderBt10Workspace();
  fetchBt10Json(BT10_API_BASE + "/calculations", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      tool_id: BT10_TOOL_ID,
      project_id: getBt10SelectedProjectId(),
      title: name,
      input_payload: {
        form_state: deepCloneBt10(bt10WorkspaceState.latestFormState),
        engine_payload: deepCloneBt10(bt10WorkspaceState.latestEnginePayload),
      },
      result_payload: deepCloneBt10(bt10WorkspaceState.latestResult),
      summary_text: bt10WorkspaceState.latestResult.summary_text || "Resultado guardado",
      is_pinned: false,
    }),
  })
    .then(function () {
      setBt10WorkspaceStatus("Calculo guardado en backend.", "success");
      return refreshBt10SavedItems();
    })
    .catch(function (error) {
      setBt10WorkspaceStatus(
        (error && error.message) || "No se pudo guardar el calculo.",
        "error"
      );
    })
    .finally(function () {
      bt10WorkspaceState.busy = false;
      renderBt10Workspace();
    });
}

function updateBt10SavedItem(type, itemId, updates) {
  const resource = type === "scenario" ? "scenarios" : "calculations";
  return fetchBt10Json(BT10_API_BASE + "/" + resource + "/" + itemId, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(updates),
  });
}

function deleteBt10SavedItem(type, itemId) {
  const resource = type === "scenario" ? "scenarios" : "calculations";
  return fetchBt10Json(BT10_API_BASE + "/" + resource + "/" + itemId, {
    method: "DELETE",
  });
}

function loadBt10SavedScenario(scenarioId) {
  const scenarioItem = bt10WorkspaceState.scenarios.find(function (item) {
    return item.id === scenarioId;
  });
  if (!scenarioItem) return;

  applyBt10FormState(scenarioItem.state_payload);
  const nodes = getBt10WorkspaceNodes();
  if (nodes.saveName) {
    nodes.saveName.value = scenarioItem.name || "";
  }
  setBt10WorkspaceStatus("Escenario cargado desde tu cuenta.", "success");
}

function loadBt10SavedCalculation(calculationId) {
  const calculationItem = bt10WorkspaceState.calculations.find(function (item) {
    return item.id === calculationId;
  });
  if (!calculationItem) return;

  const inputPayload = calculationItem.input_payload || {};
  applyBt10FormState(inputPayload, { skipCalculate: true });
  const nodes = getBt10WorkspaceNodes();
  if (nodes.saveName) {
    nodes.saveName.value = calculationItem.title || "";
  }

  bt10WorkspaceState.latestFormState = deepCloneBt10(inputPayload.form_state || inputPayload);
  bt10WorkspaceState.latestEnginePayload = deepCloneBt10(inputPayload.engine_payload || buildBt10Payload());
  bt10WorkspaceState.latestResult = deepCloneBt10(calculationItem.result_payload || null);

  const engineResult = calculationItem.result_payload && calculationItem.result_payload.engine_result;
  if (engineResult) {
    applyBt10RemoteResult(engineResult);
    renderBt10Workspace();
    setBt10WorkspaceStatus("Calculo recuperado desde tu cuenta.", "success");
    return;
  }

  const previousInteracted = bt10RemoteUserInteracted;
  bt10RemoteUserInteracted = false;
  recalculateBt10AllLocal();
  bt10RemoteUserInteracted = previousInteracted;
  setBt10WorkspaceStatus("Calculo recuperado y recalculado.", "success");
}

function renameBt10SavedScenario(scenarioId) {
  const scenarioItem = bt10WorkspaceState.scenarios.find(function (item) {
    return item.id === scenarioId;
  });
  if (!scenarioItem || bt10WorkspaceState.busy) return;

  const nextName = window.prompt("Nuevo nombre para el escenario:", scenarioItem.name || "");
  if (nextName == null) return;
  const trimmedName = nextName.trim();
  if (!trimmedName) {
    setBt10WorkspaceStatus("El escenario necesita un nombre.", "warn");
    return;
  }

  bt10WorkspaceState.busy = true;
  renderBt10Workspace();
  updateBt10SavedItem("scenario", scenarioId, { name: trimmedName })
    .then(function () {
      const nodes = getBt10WorkspaceNodes();
      if (nodes.saveName && nodes.saveName.value.trim() === (scenarioItem.name || "").trim()) {
        nodes.saveName.value = trimmedName;
      }
      setBt10WorkspaceStatus("Escenario renombrado.", "success");
      return refreshBt10SavedItems();
    })
    .catch(function (error) {
      setBt10WorkspaceStatus(
        (error && error.message) || "No se pudo renombrar el escenario.",
        "error"
      );
    })
    .finally(function () {
      bt10WorkspaceState.busy = false;
      renderBt10Workspace();
    });
}

function renameBt10SavedCalculation(calculationId) {
  const calculationItem = bt10WorkspaceState.calculations.find(function (item) {
    return item.id === calculationId;
  });
  if (!calculationItem || bt10WorkspaceState.busy) return;

  const nextName = window.prompt("Nuevo nombre para el calculo:", calculationItem.title || "");
  if (nextName == null) return;
  const trimmedName = nextName.trim();
  if (!trimmedName) {
    setBt10WorkspaceStatus("El calculo necesita un nombre.", "warn");
    return;
  }

  bt10WorkspaceState.busy = true;
  renderBt10Workspace();
  updateBt10SavedItem("calculation", calculationId, { title: trimmedName })
    .then(function () {
      const nodes = getBt10WorkspaceNodes();
      if (nodes.saveName && nodes.saveName.value.trim() === (calculationItem.title || "").trim()) {
        nodes.saveName.value = trimmedName;
      }
      setBt10WorkspaceStatus("Calculo renombrado.", "success");
      return refreshBt10SavedItems();
    })
    .catch(function (error) {
      setBt10WorkspaceStatus(
        (error && error.message) || "No se pudo renombrar el calculo.",
        "error"
      );
    })
    .finally(function () {
      bt10WorkspaceState.busy = false;
      renderBt10Workspace();
    });
}

function deleteBt10SavedScenarioById(scenarioId) {
  const scenarioItem = bt10WorkspaceState.scenarios.find(function (item) {
    return item.id === scenarioId;
  });
  if (!scenarioItem || bt10WorkspaceState.busy) return;
  if (!window.confirm('Vas a borrar el escenario "' + (scenarioItem.name || "sin nombre") + '".')) {
    return;
  }

  bt10WorkspaceState.busy = true;
  renderBt10Workspace();
  deleteBt10SavedItem("scenario", scenarioId)
    .then(function () {
      setBt10WorkspaceStatus("Escenario borrado.", "success");
      return refreshBt10SavedItems();
    })
    .catch(function (error) {
      setBt10WorkspaceStatus(
        (error && error.message) || "No se pudo borrar el escenario.",
        "error"
      );
    })
    .finally(function () {
      bt10WorkspaceState.busy = false;
      renderBt10Workspace();
    });
}

function deleteBt10SavedCalculationById(calculationId) {
  const calculationItem = bt10WorkspaceState.calculations.find(function (item) {
    return item.id === calculationId;
  });
  if (!calculationItem || bt10WorkspaceState.busy) return;
  if (!window.confirm('Vas a borrar el calculo "' + (calculationItem.title || "sin nombre") + '".')) {
    return;
  }

  bt10WorkspaceState.busy = true;
  renderBt10Workspace();
  deleteBt10SavedItem("calculation", calculationId)
    .then(function () {
      setBt10WorkspaceStatus("Calculo borrado.", "success");
      return refreshBt10SavedItems();
    })
    .catch(function (error) {
      setBt10WorkspaceStatus(
        (error && error.message) || "No se pudo borrar el calculo.",
        "error"
      );
    })
    .finally(function () {
      bt10WorkspaceState.busy = false;
      renderBt10Workspace();
    });
}

function bindBt10Workspace() {
  if (bt10WorkspaceState.workspaceBound) return;
  const nodes = getBt10WorkspaceNodes();
  if (!nodes.card) return;

  if (nodes.projectSelect) {
    nodes.projectSelect.addEventListener("change", function () {
      setBt10SelectedProjectId(normalizeBt10ProjectId(nodes.projectSelect.value));
    });
  }
  if (nodes.createProjectBtn) {
    nodes.createProjectBtn.addEventListener("click", createBt10Project);
  }
  if (nodes.saveScenarioBtn) {
    nodes.saveScenarioBtn.addEventListener("click", saveBt10Scenario);
  }
  if (nodes.saveCalculationBtn) {
    nodes.saveCalculationBtn.addEventListener("click", saveBt10Calculation);
  }

  nodes.card.addEventListener("click", function (event) {
    const loadScenarioTrigger = event.target.closest("[data-load-scenario-id]");
    if (loadScenarioTrigger) {
      event.preventDefault();
      loadBt10SavedScenario(parseInt(loadScenarioTrigger.getAttribute("data-load-scenario-id"), 10));
      return;
    }

    const renameScenarioTrigger = event.target.closest("[data-rename-scenario-id]");
    if (renameScenarioTrigger) {
      event.preventDefault();
      renameBt10SavedScenario(parseInt(renameScenarioTrigger.getAttribute("data-rename-scenario-id"), 10));
      return;
    }

    const deleteScenarioTrigger = event.target.closest("[data-delete-scenario-id]");
    if (deleteScenarioTrigger) {
      event.preventDefault();
      deleteBt10SavedScenarioById(parseInt(deleteScenarioTrigger.getAttribute("data-delete-scenario-id"), 10));
      return;
    }

    const loadCalculationTrigger = event.target.closest("[data-load-calculation-id]");
    if (loadCalculationTrigger) {
      event.preventDefault();
      loadBt10SavedCalculation(parseInt(loadCalculationTrigger.getAttribute("data-load-calculation-id"), 10));
      return;
    }

    const renameCalculationTrigger = event.target.closest("[data-rename-calculation-id]");
    if (renameCalculationTrigger) {
      event.preventDefault();
      renameBt10SavedCalculation(parseInt(renameCalculationTrigger.getAttribute("data-rename-calculation-id"), 10));
      return;
    }

    const deleteCalculationTrigger = event.target.closest("[data-delete-calculation-id]");
    if (deleteCalculationTrigger) {
      event.preventDefault();
      deleteBt10SavedCalculationById(parseInt(deleteCalculationTrigger.getAttribute("data-delete-calculation-id"), 10));
    }
  });

  bt10WorkspaceState.workspaceBound = true;
}

function initBt10Workspace() {
  const nodes = getBt10WorkspaceNodes();
  if (!nodes.card) return;

  bindBt10Workspace();
  bt10WorkspaceState.available = canUseBt10WorkspaceApi();
  renderBt10Workspace();

  if (!bt10WorkspaceState.available) {
    bt10WorkspaceState.ready = true;
    renderBt10Workspace();
    return;
  }

  fetchBt10Json(BT10_API_BASE + "/me")
    .then(function (payload) {
      bt10WorkspaceState.authenticated = !!(payload && payload.authenticated);
      bt10WorkspaceState.ready = true;
      renderBt10Workspace();
      if (!bt10WorkspaceState.authenticated) {
        return null;
      }
      return refreshBt10Projects().then(function () {
        return refreshBt10SavedItems();
      });
    })
    .catch(function () {
      bt10WorkspaceState.authenticated = false;
      bt10WorkspaceState.ready = true;
      setBt10WorkspaceStatus("No se pudo leer tu sesion de guardado.", "warn");
      renderBt10Workspace();
    });
}

function scheduleBt10RemoteCalculation() {
  if (!bt10RemoteUserInteracted || bt10RemoteApplying || !canUseBt10BackendEngine()) {
    return;
  }

  window.clearTimeout(bt10RemoteDebounceId);
  bt10RemoteDebounceId = window.setTimeout(function () {
    const payload = buildBt10Payload();
    const signature = JSON.stringify(payload);

    if (signature === bt10RemoteLastSignature) {
      return;
    }

    const requestId = ++bt10RemoteRequestSeq;
    fetchBt10Json(BT10_ENGINE_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    })
      .then(function (engineResponse) {
        if (requestId !== bt10RemoteRequestSeq) return;
        if (!engineResponse || !engineResponse.ok || !engineResponse.result) return;
        bt10RemoteLastSignature = signature;
        applyBt10RemoteResult(engineResponse.result);
        rememberBt10Result("backend", engineResponse.result);
      })
      .catch(function () {
        // El cálculo local sigue siendo la referencia si el backend no responde.
      });
  }, 180);
}

function updateResumen() {
  const pv = numFromSpan("pv");
  const asc = numFromSpan("pAscTotal");
  const gp = numFromSpan("gpResultado");
  const al = numFromSpan("pAlTotal");
  const lc = numFromSpan("pLcTotal");
  const g = numFromSpan("pGTotal");
  const ve = numFromSpan("pVeTotal");


  // formatear numeros
  const f = (v) => format2(v);

  const e1 = document.getElementById("rPV");
  if (e1) e1.textContent = f(pv);

  const e2 = document.getElementById("rAsc");
  if (e2) e2.textContent = f(asc);

  const e3 = document.getElementById("rGP");
  if (e3) e3.textContent = f(gp);

  const e4 = document.getElementById("rAL");
  if (e4) e4.textContent = f(al);

  const e5 = document.getElementById("rLC");
  if (e5) e5.textContent = f(lc);

  const e6 = document.getElementById("rG");
  if (e6) e6.textContent = f(g);

  const e7 = document.getElementById("rVE");
  if (e7) e7.textContent = f(ve);

  const total = pv + asc + gp + al + lc + g + ve;
  const e8 = document.getElementById("rTotal");
  if (e8) e8.textContent = f(total);
  try {
    window.localStorage.setItem("rebt_exam_total_prevision_carga", f(total));
  } catch (err) {
    // ignore
  }

  const resumenMap = {
    pv: pv,
    asc: asc,
    gp: gp,
    al: al,
    lc: lc,
    g: g,
    ve: ve,
    total: total,
  };

  document.querySelectorAll(".mini-res-val").forEach((el) => {
    const key = el.dataset.key;
    if (!key || !(key in resumenMap)) return;
    el.textContent = f(resumenMap[key]);
  });

  if (!bt10RemoteApplying && !bt10WorkspaceSyncing) {
    rememberBt10Result("local", null);
  }

  if (!bt10RemoteApplying && !bt10WorkspaceSyncing && bt10RemoteUserInteracted) {
    scheduleBt10RemoteCalculation();
  }
}

function toNumInput(value) {
  if (value === null || value === undefined) return 0;
  const txt = String(value).trim();
  if (!txt) return 0;
  return parseFloat(txt.replace(",", ".")) || 0;
}




//__________________________________________________________________________Card 1 - Viviendas__________________________________

function recalcularPV() {
  // viviendas

  const ksEl = document.getElementById("ks");
  let ks = 0;
  if (ksEl) {
    const ksRaw = (ksEl.value ?? ksEl.textContent ?? "").toString().trim();
    ks = toNumInput(ksRaw);
  }
  const gruposBasicos = document.querySelectorAll("#pvBasicList .pv-term");
  const gruposElevados = document.querySelectorAll("#pvElevatedList .pv-term");

  let Nb = 0;
  let Ne = 0;
  let sumaPotencias = 0;

  gruposBasicos.forEach((grupo) => {
    const cantidadEl = grupo.querySelector(".pv-count");
    const potenciaEl = grupo.querySelector(".pv-power");
    const cantidad = cantidadEl
      ? toNumInput(cantidadEl.textContent)
      : 0;
    const potencia = potenciaEl ? toNumInput(potenciaEl.value) : 0;

    Nb += cantidad;
    sumaPotencias += cantidad * potencia;
  });

  gruposElevados.forEach((grupo) => {
    const cantidadEl = grupo.querySelector(".pv-count");
    const potenciaEl = grupo.querySelector(".pv-power");
    const cantidad = cantidadEl
      ? toNumInput(cantidadEl.textContent)
      : 0;
    const potencia = potenciaEl ? toNumInput(potenciaEl.value) : 0;

    Ne += cantidad;
    sumaPotencias += cantidad * potencia;
  });


  const n = Nb + Ne;

  const nVivEl = document.getElementById("nViv");
  if (nVivEl) nVivEl.textContent = n;

  const ksFormulaLine = document.getElementById("ksFormulaLine");
  const ksFormulaN = document.getElementById("ksFormulaN");
  const ksFormulaValue = document.getElementById("ksFormulaValue");


  if (n > 21) {
    const ksCalculado = 15.3 + (n - 21) * 0.5;
    ks = ksCalculado;

    if (ksEl) {
      ksEl.textContent = formatCompact(ksCalculado);
      ksEl.dataset.autoKs = "true";
    }

    if (ksFormulaLine && ksFormulaN && ksFormulaValue) {
      ksFormulaN.textContent = formatCompact(n);
      ksFormulaValue.textContent = formatCompact(ksCalculado);
      ksFormulaLine.classList.remove("hidden");
    }
  } else {
    if (ksEl && ksEl.dataset.autoKs === "true") {
      ksEl.textContent = "0";
      delete ksEl.dataset.autoKs;
      ks = 0;
    }

    if (ksFormulaLine && ksFormulaN && ksFormulaValue) {
      ksFormulaLine.classList.add("hidden");
    }
  }

  if (n === 0) {
    document.getElementById("pMedia").textContent = format2(0);
    document.getElementById("pv").textContent = format2(0);
    updateResumen();
    return;
  }


  // media antes del ks
  const pMedia = sumaPotencias / n;
  // total viviendas
  const Pv = pMedia * ks;

  document.getElementById("pMedia").textContent = format2(pMedia);

  document.getElementById("pv").textContent = format2(Pv);

  updateResumen();
}


document.addEventListener("change", function (e) {
  if (e.target.classList.contains("pv-power")) {
    recalcularPV();
  }
});

function attachEditable(el) {
  el.addEventListener("click", () => openEditor(el));
}

document.querySelectorAll(".editable").forEach((el) => {
  attachEditable(el);
});

function setupKsTableTap() {
  const ksTable = document.querySelector(".viviendas-tablas-inner .tabla-coeficientes");
  if (!ksTable) return;

  const candidateCells = ksTable.querySelectorAll("tbody td:nth-child(2), tbody td:nth-child(4)");
  candidateCells.forEach((cell) => {
    const raw = cell.textContent.trim().replace(/\s+/g, "");
    if (!/^-?\d+(?:[.,]\d+)?$/.test(raw)) return;
    if (cell.querySelector(".ks-pick-btn")) return;

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "ks-pick-btn";
    btn.dataset.ks = raw.replace(",", ".");
    btn.textContent = cell.textContent.trim();
    btn.setAttribute("aria-label", "Seleccionar coeficiente ks " + btn.textContent);
    cell.textContent = "";
    cell.appendChild(btn);
  });

  ksTable.addEventListener("click", function (e) {
    const btn = e.target.closest(".ks-pick-btn");
    if (!btn) return;

    const ksValue = parseFloat(btn.dataset.ks || "");
    if (!Number.isFinite(ksValue)) return;

    const ksTarget = document.getElementById("ks");
    if (!ksTarget) return;

    if ("value" in ksTarget && ksTarget.tagName === "INPUT") {
      ksTarget.value = formatCompact(ksValue);
    } else {
      ksTarget.textContent = formatCompact(ksValue);
    }
    if (ksTarget.dataset) delete ksTarget.dataset.autoKs;
    recalcularPV();

    const cardsRow = ksTable.closest(".cards-row");
    if (cardsRow) {
      cardsRow.scrollTo({ left: 0, behavior: "smooth" });
    }
  });
}

document.addEventListener("DOMContentLoaded", setupKsTableTap);

function setupPvScrollAffordance() {
  const section = document.querySelector(".viviendas-inner .section");
  if (!section) return;

  const rows = Array.from(
    section.querySelectorAll(".pv-formula, .pv-result-formula")
  );
  if (!rows.length) return;

  if (!section.querySelector(".pv-swipe-hint")) {
    const hint = document.createElement("span");
    hint.className = "pv-swipe-hint";
    hint.textContent = "<-> Desliza";
    section.insertBefore(hint, rows[0]);
  }

  if (!section.querySelector(".pv-side-arrow.left")) {
    const left = document.createElement("span");
    left.className = "pv-side-arrow left";
    left.textContent = "<";
    section.appendChild(left);
  }

  if (!section.querySelector(".pv-side-arrow.right")) {
    const right = document.createElement("span");
    right.className = "pv-side-arrow right";
    right.textContent = ">";
    section.appendChild(right);
  }

  let interacted = false;

  function positionHint() {
    const firstRow = rows[0];
    if (!firstRow) return;
    const topBase = firstRow.offsetTop || 0;
    section.style.setProperty("--pv-hint-top", Math.max(34, topBase - 18) + "px");
    section.style.setProperty("--pv-arrow-top", Math.max(28, topBase - 18) + "px");
  }

  function updateRowState(row) {
    const max = Math.max(0, row.scrollWidth - row.clientWidth);
    const overflow = max > 2;
    const atStart = row.scrollLeft <= 2;
    const atEnd = row.scrollLeft >= max - 2;

    row.classList.toggle("pv-overflow", overflow);
    row.classList.toggle("pv-at-start", atStart);
    row.classList.toggle("pv-at-end", atEnd);
    return { overflow, canLeft: overflow && !atStart, canRight: overflow && !atEnd };
  }

  function updateAll() {
    positionHint();
    let anyOverflow = false;
    let canLeft = false;
    let canRight = false;

    rows.forEach((row) => {
      const s = updateRowState(row);
      anyOverflow = anyOverflow || s.overflow;
      canLeft = canLeft || s.canLeft;
      canRight = canRight || s.canRight;
    });

    section.classList.toggle("pv-show-arrows", anyOverflow);
    section.classList.toggle("pv-can-left", canLeft);
    section.classList.toggle("pv-can-right", canRight);
    section.classList.toggle("pv-show-hint", anyOverflow && !interacted);
  }

  rows.forEach((row) => {
    row.addEventListener(
      "scroll",
      function () {
        if (!interacted && row.scrollLeft > 3) {
          interacted = true;
        }
        updateAll();
      },
      { passive: true }
    );

    row.addEventListener(
      "pointerdown",
      function () {
        if (!interacted) {
          interacted = true;
          section.classList.remove("pv-show-hint");
        }
      },
      { passive: true }
    );
  });

  window.addEventListener("resize", updateAll);
  updateAll();
}

document.addEventListener("DOMContentLoaded", setupPvScrollAffordance);

function createMiniResumenCard() {
  const card = document.createElement("div");
  card.className = "content-card mini-resumen-card";
  card.innerHTML = `
    <div class="card-inner mini-resumen-inner">
      <div class="title-row">
        <h2>Resumen</h2>
      </div>
      <hr class="section-separator" />
      <div class="resumen-list">
        <div class="resumen-row"><span>Viviendas (P<sub>V</sub>)</span><strong><span class="mini-res-val" data-key="pv">0,00</span> W</strong></div>
        <hr class="section-separator" />
        <div class="resumen-row"><span>Ascensores (P<sub>SG</sub>)</span><strong><span class="mini-res-val" data-key="asc">0,00</span> W</strong></div>
        <hr class="section-separator" />
        <div class="resumen-row"><span>Grupo presión (P<sub>GP</sub>)</span><strong><span class="mini-res-val" data-key="gp">0,00</span> W</strong></div>
        <hr class="section-separator" />
        <div class="resumen-row"><span>Alumbrado (P<sub>AL</sub>)</span><strong><span class="mini-res-val" data-key="al">0,00</span> W</strong></div>
        <hr class="section-separator" />
        <div class="resumen-row"><span>Locales (P<sub>LC</sub>)</span><strong><span class="mini-res-val" data-key="lc">0,00</span> W</strong></div>
        <hr class="section-separator" />
        <div class="resumen-row"><span>Garaje (P<sub>G</sub>)</span><strong><span class="mini-res-val" data-key="g">0,00</span> W</strong></div>
        <hr class="section-separator" />
        <div class="resumen-row"><span>Recarga (P<sub>VE</sub>)</span><strong><span class="mini-res-val" data-key="ve">0,00</span> W</strong></div>
        <hr class="section-separator" />
        <div class="resumen-total"><span>TOTAL</span><strong><span class="mini-res-val" data-key="total">0,00</span> W</strong></div>
      </div>
    </div>
  `;
  return card;
}

function setupMiniResumenCards() {
  const rows = document.querySelectorAll(".vertical-page .cards-row");
  if (!rows.length) return;

  rows.forEach((row) => {
    if (row.querySelector(".mini-resumen-card")) return;
    if (row.querySelector("#rTotal")) return; // no duplicar en el card de resumen final

    const mini = createMiniResumenCard();
    row.insertBefore(mini, row.firstChild);

    const cards = row.querySelectorAll(".content-card");
    if (cards.length > 1) {
      requestAnimationFrame(() => {
        row.scrollLeft = cards[1].offsetLeft || 0; // arrancar en el card principal
      });
    }
  });

  updateResumen();
}

document.addEventListener("DOMContentLoaded", setupMiniResumenCards);

function setupHorizontalCardSnap() {
  const rows = document.querySelectorAll(".cards-row");
  if (!rows.length) return;

  rows.forEach((row) => {
    let timer = null;

    function snapNearestCard() {
      const cards = Array.from(row.querySelectorAll(".content-card"));
      if (!cards.length) return;

      const left = row.scrollLeft;
      let target = cards[0];
      let best = Math.abs((target.offsetLeft || 0) - left);

      for (let i = 1; i < cards.length; i++) {
        const d = Math.abs((cards[i].offsetLeft || 0) - left);
        if (d < best) {
          best = d;
          target = cards[i];
        }
      }

      row.scrollTo({ left: target.offsetLeft || 0, behavior: "smooth" });
    }

    row.addEventListener(
      "scroll",
      function () {
        clearTimeout(timer);
        timer = setTimeout(snapNearestCard, 90);
      },
      { passive: true }
    );

    if ("onscrollend" in row) {
      row.addEventListener("scrollend", snapNearestCard);
    }
  });
}

document.addEventListener("DOMContentLoaded", setupHorizontalCardSnap);

function setupRowSwipeIndicators() {
  const rows = document.querySelectorAll(".vertical-page .cards-row");
  if (!rows.length) return;

  rows.forEach((row) => {
    const cards = Array.from(row.querySelectorAll(".content-card"));
    if (!cards.length) return;

    let startIndex = cards.findIndex((c) => !c.classList.contains("mini-resumen-card"));
    if (startIndex < 0) startIndex = 0;

    const startCard = cards[startIndex];
    const leftCard = startIndex > 0 ? cards[startIndex - 1] : null;
    const rightCard = startIndex < cards.length - 1 ? cards[startIndex + 1] : null;
    if (!startCard) return;

    if (startCard.querySelector(".row-swipe-indicator-bar")) return;

    const noteStrong = startCard.querySelector(".note-text strong");
    let rightLabel = "+ Info";
    if (noteStrong) {
      const t = (noteStrong.textContent || "").trim();
      const m = t.match(/ver\s+(.+)$/i);
      if (m && m[1]) {
        rightLabel = m[1].replace(/\.$/, "");
        rightLabel = rightLabel.charAt(0).toUpperCase() + rightLabel.slice(1);
      }
      if (/^desliza a la derecha/i.test(t)) {
        const noteP = noteStrong.closest(".note-text");
        if (noteP) noteP.classList.add("swipe-note-replaced");
      }
    }

    if (startCard.querySelector(".garaje-inner")) {
      rightLabel = "Tabla de potencias";
    }

    const bar = document.createElement("div");
    bar.className = "row-swipe-indicator-bar";

    let leftIndicator = null;
    let rightIndicator = null;

    if (leftCard) {
      leftIndicator = document.createElement("span");
      leftIndicator.className = "row-swipe-indicator left";
      leftIndicator.textContent = "‹ Resumen";
      leftIndicator.setAttribute("role", "button");
      leftIndicator.tabIndex = 0;
      bar.appendChild(leftIndicator);
    }

    if (rightCard) {
      rightIndicator = document.createElement("span");
      rightIndicator.className = "row-swipe-indicator right";
      rightIndicator.textContent = rightLabel + " ›";
      rightIndicator.setAttribute("role", "button");
      rightIndicator.tabIndex = 0;
      bar.appendChild(rightIndicator);
    }

    if (leftIndicator || rightIndicator) {
      startCard.appendChild(bar);
    }

    function clamp01(v) {
      return Math.max(0, Math.min(1, v));
    }

    function getCardLeft(card, idx) {
      const off = card ? (card.offsetLeft || 0) : 0;
      if (off > 0) return off;
      return Math.max(0, idx) * (row.clientWidth || 1);
    }

    function bindIndicatorNav(indicator, targetCard, targetIdx) {
      if (!indicator || !targetCard) return;

      const goToTarget = function () {
        row.scrollTo({
          left: getCardLeft(targetCard, targetIdx),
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

    bindIndicatorNav(leftIndicator, leftCard, startIndex - 1);
    bindIndicatorNav(rightIndicator, rightCard, startIndex + 1);

    function updateIndicators() {
      const startLeft = getCardLeft(startCard, startIndex);

      if (leftIndicator && leftCard) {
        const leftLeft = getCardLeft(leftCard, startIndex - 1);
        const span = Math.max(1, startLeft - leftLeft);
        const progress = clamp01((startLeft - row.scrollLeft) / span);
        leftIndicator.style.opacity = String(1 - progress);
      }

      if (rightIndicator && rightCard) {
        const rightLeft = getCardLeft(rightCard, startIndex + 1);
        const span = Math.max(1, rightLeft - startLeft);
        const progress = clamp01((row.scrollLeft - startLeft) / span);
        rightIndicator.style.opacity = String(1 - progress);
      }
    }

    row.addEventListener("scroll", updateIndicators, { passive: true });
    if ("onscrollend" in row) {
      row.addEventListener("scrollend", updateIndicators);
    }
    window.addEventListener("resize", updateIndicators);
    requestAnimationFrame(updateIndicators);
    setTimeout(updateIndicators, 120);
    setTimeout(updateIndicators, 420);
  });
}

document.addEventListener("DOMContentLoaded", setupRowSwipeIndicators);


function openEditor(span) {
  if (span.querySelector("input")) return;

  const original = span.textContent.trim();
  const input = document.createElement("input");

  input.type = "number";
  input.value = original || 0;
  input.className = "inline-editor";
  if (span.id) input.id = span.id;

  input.style.width = span.offsetWidth + "px";
  input.style.height = span.offsetHeight + "px";

  span.replaceWith(input);
  input.focus();
  input.select();

  input.addEventListener("input", () => {
    recalcularPV();
  });


  function commit() {
    const newSpan = document.createElement("span");
    newSpan.className = span.className;
    if (span.id) newSpan.id = span.id;
    newSpan.textContent = input.value || 0;

    input.replaceWith(newSpan);

    attachEditable(newSpan);

    recalcularPV();
  }

  input.addEventListener("blur", commit);
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") commit();
    if (e.key === "Escape") {
      input.value = original;
      commit();
    }
  });
}


function addPvTerm(tipo) {
  const containerId = tipo === "basica" ? "pvBasicList" : "pvElevatedList";
  const container = document.getElementById(containerId);
  if (!container) return;


  const term = document.createElement("span");
  term.className = "pv-term";



  if (tipo === "basica") {
    term.innerHTML = `
      <span class="editable pv-count">0</span><strong>  · </strong>
      <select class="pv-power" data-tipo="basica">
        <option value="5750">5.750</option>
        <option value="7360">7.360</option>
      </select>
      <button type="button" class="pv-add-btn" data-tipo="basica">+</button>
    `;
  } else {
    term.innerHTML = `
      <span class="editable pv-count">0</span><strong>  · </strong>
      <select class="pv-power" data-tipo="elevada">
        <option value="9200">9.200</option>
        <option value="11500">11.500</option>
        <option value="14490">14.490</option>
      </select>
      <button type="button" class="pv-add-btn" data-tipo="elevada">+</button>
    `;
  }




  container.appendChild(term);

  const editable = term.querySelector(".editable");
  if (editable) {
    attachEditable(editable);
  }

  recalcularPV();
}

document.addEventListener("click", function (e) {
  if (e.target.classList.contains("pv-add-btn")) {
    addPvTerm(e.target.dataset.tipo);
  }
});

recalcularPV();






//____________________________________________________________CARD 2 - Ascensores______________________________________

document.addEventListener("DOMContentLoaded", () => {
  const ascTable = document.getElementById("ascTable");
  const addAscBtn = document.getElementById("addAsc");

  const ascItaEl = document.getElementById("ascIta");
  const ascSumEl = document.getElementById("ascSum");
  const ascSumExprEl = document.getElementById("ascSumExpr");
  const ascMaxEl = document.getElementById("ascMax");
  const ascMaxExprEl = document.getElementById("ascMaxExpr");
  const pAscTotalEl = document.getElementById("pAscTotal");

  const itaCatalog = [
    { tipo: "ITA-1", kw: 4.5 },
    { tipo: "ITA-2", kw: 7.5 },
    { tipo: "ITA-3", kw: 11.5 },
    { tipo: "ITA-4", kw: 18.5 },
    { tipo: "ITA-5", kw: 29.5 },
    { tipo: "ITA-6", kw: 46.0 },
  ];

  function detectItaTypeByKw(kw) {
    if (!(kw > 0)) return null;
    let closest = itaCatalog[0];
    for (let i = 1; i < itaCatalog.length; i++) {
      const cur = itaCatalog[i];
      if (Math.abs(cur.kw - kw) < Math.abs(closest.kw - kw)) {
        closest = cur;
      }
    }
    return closest;
  }

  function formatItaByAscIndex(kw, index) {
    const ascLabel = `A${index + 1}`;
    if (!(kw > 0)) return `${ascLabel}: -`;

    const detected = detectItaTypeByKw(kw);
    if (!detected) return `${ascLabel}: -`;

    const diff = Math.abs(kw - detected.kw);
    if (diff <= 0.35) {
      return `${ascLabel}: ${detected.tipo}`;
    }

    return `${ascLabel}: fuera (${formatCompact(kw)} kW)`;
  }


  function recalcAsc() {
    // ascensores
    const inputs = document.querySelectorAll(".asc-input");

    let sum = 0;
    let max = 0;
    const entered = [];
    const itaByAsc = [];

    for (let i = 0; i < inputs.length; i++) {
      let v = toNumInput(inputs[i].value);
      if (isNaN(v)) v = 0;
      sum += v;
      if (v > max) max = v;
      if (v > 0) entered.push(v);
      itaByAsc.push(formatItaByAscIndex(v, i));
    }

    // suma menos el mayor
    const base = sum - max;
    // mayor al 130%
    const totalKW = base + max * 1.3;
    const totalW = totalKW * 1000;

    const sumExpr = entered.length ? entered.map((v) => formatCompact(v)).join(" + ") : "0";
    const maxExpr = entered.length ? entered.map((v) => formatCompact(v)).join("; ") : "0";

    if (ascItaEl) {
      ascItaEl.textContent = itaByAsc.length ? itaByAsc.join(" · ") : "-";
    }

    if (ascSumExprEl) ascSumExprEl.textContent = sumExpr;
    ascSumEl.textContent = format2(sum);
    if (ascMaxExprEl) ascMaxExprEl.textContent = maxExpr;
    ascMaxEl.textContent = format2(max);
    pAscTotalEl.textContent = format2(totalW);
  }

  window.bt10RecalcAsc = recalcAsc;

  document.addEventListener("input", (e) => {
    if (e.target.classList.contains("asc-input")) {
      recalcAsc();
    }
    updateResumen();
  });


  addAscBtn.addEventListener("click", () => {
    const n = ascTable.children.length + 1;
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td class="border p-2">${n}</td>
      <td class="border p-2">
        <input type="number" step="0.1"
               class="input-full asc-input"
               placeholder="0">
      </td>
    
    `;
    ascTable.appendChild(tr);
    recalcAsc();
    updateResumen();
  });
  recalcAsc();
  updateResumen();
});





//________________________________________________________________________CARD 3 - Grupo de presion_________________________________

// grupo de presion
const gpTable = document.getElementById("gpTable");
const addGpBtn = document.getElementById("addGp");

// anadir fila
addGpBtn?.addEventListener("click", () => {
  const n = gpTable.children.length + 1;

  const tr = document.createElement("tr");

  tr.innerHTML = `
    <td>${n}</td>
    <td>
      <input type="number" step="0.1"
             class="input-full gpPower"
             placeholder="0">
    </td>
    <td>
      <select class="select-small gpUnit">
        <option value="w">W</option>
        <option value="cv">CV</option>
      </select>
    </td>
  `;

  gpTable.appendChild(tr);
});

function recalcularGP() {
  const powers = document.querySelectorAll(".gpPower");
  const units = document.querySelectorAll(".gpUnit");

  let suma = 0;
  let mayor = 0;
  let tieneAlgo = false;

  for (let i = 0; i < powers.length; i++) {
    let valor = toNumInput(powers[i].value);

    if (isNaN(valor)) valor = 0;

    if (units[i] && units[i].value === "cv") {
      // pasar CV a W
      valor = valor * 736;
    }

    suma += valor;
    if (!tieneAlgo || valor > mayor) mayor = valor;
    tieneAlgo = true;
  }

  if (!tieneAlgo) {
    document.getElementById("gpSuma").innerText = format2(0);
    document.getElementById("gpMayor").innerText = format2(0);
    document.getElementById("gpResultado").innerText = format2(0);
    updateResumen();
    return;
  }

  // +25% del mayor
  const resultado = suma + mayor * 0.25;

  document.getElementById("gpSuma").innerText = format2(suma);
  document.getElementById("gpMayor").innerText = format2(mayor);
  document.getElementById("gpResultado").innerText = format2(resultado);

  updateResumen();
}
// escuchar cambios
document.addEventListener("input", function (e) {
  if (
    e.target.classList.contains("gpPower") ||
    e.target.classList.contains("gpUnit")
  ) {
    recalcularGP();
  }
});

recalcularGP();



//________________________________________________________________CARD 4 - Alumbrado_________________________________

function calcAL() {
  // alumbrado
  const areas = document.querySelectorAll(".alArea");
  const coefs = document.querySelectorAll(".alCoef");
  const types = document.querySelectorAll(".alType");

  let potInc = 0;
  let potFluBase = 0;
  let potFluCoef = 0;

  areas.forEach((input, i) => {
    const area = toNumInput(input.value);
    const coef = toNumInput(coefs[i].value);
    const type = types[i].value;

    const base = area * coef;

    if (type === "descarga") {
      // descarga por un lado
      potFluBase += base;
      potFluCoef += base * 0.8;
    } else {
      potInc += base;
    }
  });

  // total alumbrado
  const total = potInc + potFluBase + potFluCoef;

  document.getElementById("pInc").textContent = format2(potInc);
  document.getElementById("pFluBase").textContent = format2(potFluBase);
  document.getElementById("pFluCoef").textContent = format2(potFluCoef);
  document.getElementById("pAlTotal").textContent = format2(total);

  const coefLine = document.getElementById("coefLine");
  if (coefLine) {
    coefLine.style.display = potFluCoef > 0 ? "block" : "none";
  }

  updateResumen();
}


const alTable = document.getElementById("alTable");
const addAlBtn = document.getElementById("addAl");

addAlBtn?.addEventListener("click", () => {
  const n = alTable.children.length + 1;

  const tr = document.createElement("tr");

  tr.innerHTML = `
    <td>${n}</td>
    <td>
      <input type="number" class="input-full alArea" placeholder="0">
    </td>
    <td>
      <input type="number" step="0.1" class="input-full alCoef" placeholder="0">
    </td>
    <td>
      <select class="select-small alType">
        <option value="normal">Incandescencia / hal\u00F3gena</option>
        <option value="descarga">Fluorescencia / LED</option>
      </select>
    </td>
  `;

  alTable.appendChild(tr);

  calcAL();
});


document.addEventListener("input", function (e) {
  if (
    e.target.classList.contains("alArea") ||
    e.target.classList.contains("alCoef")
  ) {
    calcAL();
  }
});

document.addEventListener("change", function (e) {
  if (e.target.classList.contains("alType")) {
    calcAL();
  }
});

document.addEventListener("DOMContentLoaded", calcAL);








//_____________________________________________________________________CARD 5 - Locales comerciales y oficinas__________

function recalcLC() {
  // locales
  const rows = document.querySelectorAll("#lcTable tr");
  let total = 0;

  rows.forEach((row) => {
    const areaEl = row.querySelector(".lc-area");
    const out = row.querySelector(".lc-out");

    const area = toNumInput(areaEl?.value);

    // 100 W/m2
    const raw = area * 100;
    let applied = raw;

    // minimo 3450 W
    if (raw > 0 && raw < 3450) {
      applied = 3450;

      out.innerHTML =
        '<span class="lc-raw">' +
        format2(raw) +
        " W</span>" +
        '<span class="lc-min">' +
        format2(applied) +
        " W</span>";
      out.title = "Aplicado m\u00EDnimo reglamentario (3.450 W)";
    } else if (raw > 0) {
      out.textContent = `${format2(raw)} W`;
      out.removeAttribute("title");
    } else {
      out.textContent = format2(0);
      out.removeAttribute("title");
    }

    total += applied > 0 ? applied : 0;
  });

  const totalEl = document.getElementById("pLcTotal");
  if (totalEl) totalEl.textContent = format2(total);

  updateResumen();
}

document.addEventListener("input", (e) => {
  if (
    e.target.classList.contains("lc-area") ||
    e.target.classList.contains("lc-coef")
  ) {
    recalcLC();
  }
  updateResumen();
});


document.getElementById("addLc")?.addEventListener("click", () => {
  const table = document.getElementById("lcTable");
  const n = table.children.length + 1;

  const tr = document.createElement("tr");
  tr.innerHTML = `
    <td>${n}</td>
    <td>
      <input type="number"
             class="input-full lc-area"
             placeholder="0">
    </td>
    <td>
      <span class ="coef-fijo">100 W/m</span>
    </td>
    <td>
      <span class="lc-out">0</span>
    </td>
  `;

  table.appendChild(tr);
  updateResumen();
});




recalcLC();





//_______________________________________________________________________CARD 6 - Garaje______________________________



const gTable = document.getElementById("gTable");
const addGBtn = document.getElementById("addG");

const gSumEl = document.getElementById("gSuperficie");
const gSumFEl = document.getElementById("gSuperficieF");
const gPotNatEl = document.getElementById("gPotNatural");
const gPotForEl = document.getElementById("gPotForzada");
const pGTotalEl = document.getElementById("pGTotal");

function calcG() {
  // natural / forzada
  const rows = document.querySelectorAll("#gTable tr");

  let total = 0;
  let supNatural = 0;
  let supForzada = 0;
  let potNatural = 0;
  let potForzada = 0;

  rows.forEach((row) => {
    const areaInput = row.querySelector(".g-input");
    const select = row.querySelector(".ventilation"); // tipo

    const area = toNumInput(areaInput?.value);
    const k = toNumInput(select?.value);

    const potencia = area * k;

    total += potencia;

    if (k === 10) {
      supNatural += area;
      potNatural += potencia;
    } else if (k === 20) {
      supForzada += area;
      potForzada += potencia;
    }
  });

  const min = 3450;
  // Respetar el minimo solo cuando existe una superficie real.
  const result = total > 0 ? Math.max(total, min) : 0;

  gSumEl.textContent = format2(supNatural);
  gSumFEl.textContent = format2(supForzada);
  gPotNatEl.textContent = format2(potNatural);
  gPotForEl.textContent = format2(potForzada);
  pGTotalEl.textContent = format2(result);

  updateResumen();
}


addGBtn?.addEventListener("click", () => {
  const n = gTable.children.length + 1;

  const tr = document.createElement("tr");

  tr.innerHTML = `
    <td>${n}</td>
    <td>
      <input type="number" class="input-full g-input" placeholder="0">
    </td>
    <td>
      <select class="select-small ventilation">
        <option value="10">Natural (10 W/m)</option>
        <option value="20">Forzada (20 W/m)</option>
      </select>
    </td>
  `;

  gTable.appendChild(tr);
});

document.addEventListener("input", (e) => {
  if (e.target.classList.contains("g-input")) {
    calcG();
  }
});

document.addEventListener("change", (e) => {
  if (e.target.classList.contains("ventilation")) {
    calcG();
  }
});


//___________________________________________________________________________CARD 7 - Vehiculos electricos______________




function calcVE() {
  // vehiculos electricos
  const plazas = toNumInput(document.getElementById("vePlazas")?.value);
  const mode = document.getElementById("veMode")?.value || "sin";

  // fs segun modo
  const FS = mode === "con" ? 0.3 : 1;


  // base por plazas
  const base = 0.1 * plazas * 3680; // W
  
  // total VE
  const total = base * FS;

  const fsEl = document.getElementById("veFs");

  const baseEl = document.getElementById("veBase");

  const totalEl = document.getElementById("pVeTotal");


  if (fsEl) {
    fsEl.textContent = format2(FS);
  }
  if (baseEl) baseEl.textContent = format2(base);

  if (totalEl) totalEl.textContent = format2(total);
  updateResumen();
}


document.addEventListener("input", (e) => {
  if (e.target.id === "vePlazas") {
    calcVE();
  }
});


document.getElementById("veMode")?.addEventListener("change", calcVE);


// primera carga

calcVE();


// Alinear inicio de cada card al cambiar de sección vertical (mobile snap)
document.addEventListener("DOMContentLoaded", function () {
  const slider = document.querySelector(".vertical-slider");
  if (!slider) return;

  const pages = Array.from(slider.querySelectorAll(".vertical-page"));
  if (!pages.length) return;

  let activePageIndex = -1;
  let scrollDebounce = null;

  function resetCardsToTop(pageIndex) {
    const page = pages[pageIndex];
    if (!page) return;

    page.querySelectorAll(".content-card").forEach((card) => {
      card.scrollTop = 0;
    });
  }

  function syncActivePage() {
    const sliderTop = slider.getBoundingClientRect().top;
    let nextIndex = 0;
    let bestDist = Number.POSITIVE_INFINITY;

    pages.forEach((page, idx) => {
      const top = page.getBoundingClientRect().top - sliderTop;
      const dist = Math.abs(top);
      if (dist < bestDist) {
        bestDist = dist;
        nextIndex = idx;
      }
    });

    if (nextIndex !== activePageIndex) {
      activePageIndex = nextIndex;
      resetCardsToTop(activePageIndex);
    }
  }

  slider.addEventListener(
    "scroll",
    function () {
      clearTimeout(scrollDebounce);
      scrollDebounce = setTimeout(syncActivePage, 120);
    },
    { passive: true }
  );

  if ("onscrollend" in slider) {
    slider.addEventListener("scrollend", syncActivePage);
  }

  syncActivePage();
});

function isBt10InteractiveTarget(target) {
  if (!target || !target.classList) return false;

  if (
    target.id === "vePlazas" ||
    target.id === "veMode" ||
    target.id === "ks" ||
    target.id === "addAsc" ||
    target.id === "addGp" ||
    target.id === "addAl" ||
    target.id === "addLc" ||
    target.id === "addG"
  ) {
    return true;
  }

  return (
    target.classList.contains("pv-power") ||
    target.classList.contains("pv-add-btn") ||
    target.classList.contains("ks-pick-btn") ||
    target.classList.contains("inline-editor") ||
    target.classList.contains("asc-input") ||
    target.classList.contains("gpPower") ||
    target.classList.contains("gpUnit") ||
    target.classList.contains("alArea") ||
    target.classList.contains("alCoef") ||
    target.classList.contains("alType") ||
    target.classList.contains("lc-area") ||
    target.classList.contains("g-input") ||
    target.classList.contains("ventilation")
  );
}

document.addEventListener("input", function (e) {
  if (isBt10InteractiveTarget(e.target)) {
    bt10RemoteUserInteracted = true;
  }
}, true);

document.addEventListener("change", function (e) {
  if (isBt10InteractiveTarget(e.target)) {
    bt10RemoteUserInteracted = true;
  }
}, true);

document.addEventListener("click", function (e) {
  if (isBt10InteractiveTarget(e.target)) {
    bt10RemoteUserInteracted = true;
  }
}, true);

initBt10Workspace();

