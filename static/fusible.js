document.addEventListener("DOMContentLoaded", function () {
  const ibInput = document.getElementById("ib");
  const inInput = document.getElementById("in");
  const izInput = document.getElementById("iz");

  const fusibleResultado = document.getElementById("fusibleResultado");
  const seccionResultado = document.getElementById("seccionResultado");
  const diametroTuboResultado = document.getElementById("diametroTuboResultado");
  const verificacion = document.getElementById("verificacion");
  const detalle = document.getElementById("detalle");
  const inCalc = document.getElementById("inCalc");
  const ibHint = document.getElementById("ibHint");
  const inHint = document.getElementById("inHint");
  const izHint = document.getElementById("izHint");
  const schemeEstado = document.getElementById("schemeEstado");
  const cuToggle = document.getElementById("fuseCuToggle");
  const cuDrawer = document.getElementById("fuseCuDrawer");
  const alToggle = document.getElementById("fuseAlToggle");
  const alDrawer = document.getElementById("fuseAlDrawer");
  const d12Toggle = document.getElementById("fuseD12Toggle");
  const d12Drawer = document.getElementById("fuseD12Drawer");
  const point3Legend = document.getElementById("fusePoint3Legend");
  const point3CuSlot = document.getElementById("fusePoint3CuSlot");
  const point3AlSlot = document.getElementById("fusePoint3AlSlot");
  const tableFrame = document.querySelector(".fuse-table-frame");
  const cardsRow = document.querySelector(".cards-row");
  const tableCard = document.querySelector(".fuse-table-card");
  const mainCalcCard = Array.from(document.querySelectorAll(".cards-row .content-card")).find(function (card) {
    const title = card.querySelector(".title-row h2");
    if (!title) return false;
    const normalizedTitle = (title.textContent || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .trim();
    return /calculo de fusible/i.test(normalizedTitle);
  }) || null;

  const calibresComerciales = [2, 4, 6, 10, 16, 20, 25, 32, 40, 50, 63, 80, 100, 125, 160, 200, 250, 315, 400, 500, 630];
  const seccionRefCuA1_3xXLPE = [
    { section: 1.5, iz: 15.5 },
    { section: 2.5, iz: 20 },
    { section: 4, iz: 28 },
    { section: 6, iz: 36 },
    { section: 10, iz: 49 },
    { section: 16, iz: 66 },
    { section: 25, iz: 86 },
    { section: 35, iz: 106 },
    { section: 50, iz: 128 },
    { section: 70, iz: 162 },
    { section: 95, iz: 196 },
    { section: 120, iz: 226 },
    { section: 150, iz: 259 },
    { section: 185, iz: 294 },
    { section: 240, iz: 345 },
  ];
  const seccionRefAlA1_3xXLPE = [
    { section: 2.5, iz: 16.5 },
    { section: 4, iz: 22 },
    { section: 6, iz: 29 },
    { section: 10, iz: 40 },
    { section: 16, iz: 52 },
    { section: 25, iz: 66 },
    { section: 35, iz: 81 },
    { section: 50, iz: 100 },
    { section: 70, iz: 127 },
    { section: 95, iz: 154 },
    { section: 120, iz: 179 },
    { section: 150, iz: 205 },
    { section: 185, iz: 232 },
    { section: 240, iz: 273 },
  ];
  const diametroTuboLgaBySection = {
    25: 110,
    35: 110,
    50: 125,
    70: 140,
    95: 140,
    120: 160,
    150: 160,
    185: 180,
    240: 200,
  };
  const instalacionRefLabel = "A1, 3 conductores XLPE";
  const ibSigla = "<em>I<sub>b</sub></em>";
  const inSigla = "<em>I<sub>n</sub></em>";
  const izSigla = "<em>I<sub>z</sub></em>";
  const factorFusibleGg = 0.91;
  const izLimSigla = "0,91&middot;" + izSigla;
  const introMsg = "Para empezar el cálculo introduce el valor de intensidad de circuito (" + ibSigla + ") y utiliza las tablas para verificar la intensidad del conductor (" + izSigla + ").";
  const examMode = new URLSearchParams(window.location.search).get("exam") === "1";
  const API_BASE = "/api/v1";
  const TOOL_ID = "Fusible";
  const ENGINE_URL = "/api/v1/engines/fusible/run";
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

  function deepClone(value) {
    return value == null ? value : JSON.parse(JSON.stringify(value));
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

  function toNumber(value) {
    if (!value) return 0;
    const raw = String(value).trim().replace(/\s/g, "");
    if (!raw) return 0;

    if (raw.includes(",") && raw.includes(".")) {
      if (raw.lastIndexOf(",") > raw.lastIndexOf(".")) {
        return parseFloat(raw.replace(/\./g, "").replace(",", ".")) || 0;
      }
      return parseFloat(raw.replace(/,/g, "")) || 0;
    }

    return parseFloat(raw.replace(",", ".")) || 0;
  }

  function formatA(value) {
    return value.toLocaleString("es-ES", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }) + " A";
  }

  function formatOrDash(value) {
    return value > 0 ? formatA(value) : "-";
  }

  function formatSectionMm2(value) {
    return value.toLocaleString("es-ES", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 1,
    }) + " mm<sup>2</sup>";
  }

  function formatDiameterMm(value) {
    return value.toLocaleString("es-ES", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }) + " mm";
  }

  function getTubeDiameterBySection(section) {
    if (!(section > 0)) return null;
    if (section <= 16) return 75;
    const normalized = Math.round(section);
    return diametroTuboLgaBySection[normalized] || null;
  }

  function setExamValue(key, value) {
    if (!examMode) return;
    try {
      if (value === null || value === undefined || value === "") {
        window.localStorage.removeItem(key);
      } else {
        window.localStorage.setItem(key, String(value));
      }
    } catch (err) {
      // ignore
    }
  }

  function syncExamSummaryStore() {
    if (!examMode) return;
    const fusibleTxt = (fusibleResultado?.textContent || "").trim();
    if (!fusibleTxt || fusibleTxt === "-" || /no v[áa]lido|no disponible/i.test(fusibleTxt)) {
      setExamValue("rebt_exam_total_fusible", null);
    } else {
      setExamValue("rebt_exam_total_fusible", fusibleTxt);
    }

    const diametroTxt = (diametroTuboResultado?.textContent || "").replace(/\s+/g, " ").trim();
    if (!diametroTxt || diametroTxt === "-") {
      setExamValue("rebt_exam_diametro_tubo", null);
    } else {
      setExamValue("rebt_exam_diametro_tubo", diametroTxt);
    }
  }

  function setDetalle(content, state) {
    detalle.classList.remove("ok", "warn");
    if (state === "ok") {
      detalle.classList.add("ok");
    } else if (state === "warn") {
      detalle.classList.add("warn");
    }
    detalle.innerHTML = content;
  }

  function setInCalc(content, state) {
    if (inCalc) {
      inCalc.classList.remove("ok", "warn");
      if (state === "ok") inCalc.classList.add("ok");
      if (state === "warn") inCalc.classList.add("warn");
      inCalc.innerHTML = content;
    }

    if (inHint) {
      inHint.classList.remove("ok", "warn");
      if (state === "ok") inHint.classList.add("ok");
      if (state === "warn") inHint.classList.add("warn");
      inHint.innerHTML = content;
    }
  }

  function buildMarginInfo(inValor, limiteValor) {
    if (!(inValor > 0) || !(limiteValor > 0)) return null;
    const diff = limiteValor - inValor;
    const abs = Math.abs(diff);
    const pct = (abs / limiteValor) * 100;
    return {
      acceptable: diff >= 0,
      valueTxt: formatA(abs),
      pctTxt: pct.toLocaleString("es-ES", { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + "%",
    };
  }

  function buildInCalcContent(limiteTxt, recoTxt, recoTipo, margenInfo, recoGreen) {
    const recoClassAttr = recoGreen ? ' class="reco-green"' : "";
    const recoTipoLabel = recoTipo === "basico" ? "básico" : recoTipo;
    let html =
      '<span class="calc-label">Cálculo:</span><br>' +
      izSigla + " × 0,91 = <strong>" + limiteTxt + "</strong><br>" +
      '<span class="calc-label">Fusible recomendado (' + recoTipoLabel + '):</span><br><strong' + recoClassAttr + ">" + recoTxt + "</strong>";

    if (margenInfo) {
      const marginClass = margenInfo.acceptable ? "margin-green" : "margin-red";
      html +=
        '<br><span class="calc-label">Margen gG:</span><br><span class="' + marginClass + '"><strong>' +
        margenInfo.valueTxt + " (" + margenInfo.pctTxt + ")</strong></span>";
    }

    return html;
  }

  function relationOk(ib, inn, iz) {
    if (ib <= 0 || inn <= 0 || iz <= 0) return false;
    return inn >= ib && inn <= factorFusibleGg * iz;
  }

  function buildEnginePayload(ib, innManual, iz) {
    return {
      ib: ib > 0 ? ib : null,
      in: innManual > 0 ? innManual : null,
      iz: iz > 0 ? iz : null,
    };
  }

  function buildMarginInfoFromEngine(margin) {
    if (!margin || typeof margin !== "object") return null;
    if (!(margin.absolute_difference > 0) && !margin.difference_label) return null;
    return {
      acceptable: !!margin.acceptable,
      valueTxt: margin.difference_label || formatA(margin.absolute_difference || 0),
      pctTxt: typeof margin.percent_difference === "number"
        ? margin.percent_difference.toLocaleString("es-ES", { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + "%"
        : "-",
    };
  }

  function buildSectionLineFromEngine(conductor) {
    if (!conductor) return "-";
    const cuTxt = "CU: " + (((conductor.copper || {}).section_label) || "fuera de rango");
    const alTxt = "AL: " + (((conductor.aluminum || {}).section_label) || "fuera de rango");

    if (conductor.material_code === "CU") return cuTxt;
    if (conductor.material_code === "AL") return alTxt;
    return cuTxt + " / " + alTxt;
  }

  function buildTubeLineFromEngine(conductor) {
    if (!conductor) return "-";
    const cuTxt = "CU: " + (((conductor.copper || {}).tube_label) || "fuera de tabla");
    const alTxt = "AL: " + (((conductor.aluminum || {}).tube_label) || "fuera de tabla");

    if (conductor.material_code === "CU") return ((conductor.copper || {}).tube_label) || "fuera de tabla";
    if (conductor.material_code === "AL") return ((conductor.aluminum || {}).tube_label) || "fuera de tabla";
    return cuTxt + " / " + alTxt;
  }

  function applyToneClass(node, tone) {
    if (!node) return;
    node.classList.remove("ok", "warn");
    if (tone === "ok") {
      node.classList.add("ok");
    } else if (tone === "warn" || tone === "bad") {
      node.classList.add("warn");
    }
  }

  function applyRemoteResult(engineResponse) {
    if (!engineResponse || !engineResponse.result) return;

    const result = engineResponse.result;
    const conductor = result.conductor || {};
    const fuse = result.fuse || {};
    const messages = result.messages || {};
    const detailMessage = (messages.detail || {}).text || introMsg;
    const detailTone = (messages.detail || {}).tone || "";
    const verificationMessage = (messages.verification || {}).text || "-";
    const verificationTone = (messages.verification || {}).tone || "";
    const schemeMessage = messages.scheme || {};
    const marginInfo = buildMarginInfoFromEngine(fuse.margin);
    const recommendationType = fuse.recommended_type || "basico";
    const recommendationLabel = fuse.recommended_label || "-";
    const limitLabel = fuse.gg_limit_label || "-";
    const calcTone =
      fuse.manual_state === "valido"
        ? "ok"
        : (fuse.manual_state === "basico" || fuse.manual_state === "invalido" || result.status === "warn" || result.status === "bad")
          ? "warn"
          : "";

    fusibleResultado.textContent = result.headline || recommendationLabel || "-";
    seccionResultado.innerHTML = buildSectionLineFromEngine(conductor);
    diametroTuboResultado.innerHTML = buildTubeLineFromEngine(conductor);

    setInCalc(
      buildInCalcContent(limitLabel, recommendationLabel, recommendationType, marginInfo, !!((result.checks || {}).manual_basic_relation)),
      calcTone
    );

    verificacion.textContent = verificationMessage;
    verificacion.className = "";
    if (verificationTone === "ok") {
      verificacion.classList.add("ok");
    } else if (verificationTone === "warn" || verificationTone === "bad") {
      verificacion.classList.add("warn");
    }

    setDetalle(detailMessage, detailTone === "ok" ? "ok" : (detailTone === "warn" || detailTone === "bad" ? "warn" : ""));
    schemeEstado.textContent = schemeMessage.text || "";
    applyToneClass(schemeEstado, schemeMessage.tone || "");
    syncExamSummaryStore();
    rememberRenderedResult("backend", engineResponse);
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

  function scheduleRemoteCalculation(payload) {
    if (!canUseBackendEngine()) return;

    const requestId = ++engineRequestSeq;
    if (engineDebounceId) {
      window.clearTimeout(engineDebounceId);
    }

    engineDebounceId = window.setTimeout(function () {
      fetchEngineResult(payload)
        .then(function (engineResponse) {
          if (requestId !== engineRequestSeq) return;
          applyRemoteResult(engineResponse);
        })
        .catch(function () {
          // Keep local result if backend revalidation is not available.
        });
    }, 180);
  }

  function getWorkspaceNodes() {
    return {
      card: document.getElementById("fusibleWorkspaceCard"),
      meta: document.getElementById("fusibleWorkspaceMeta"),
      guestHint: document.getElementById("fusibleGuestHint"),
      actions: document.getElementById("fusibleWorkspaceActions"),
      projectSelect: document.getElementById("fusibleProjectSelect"),
      createProjectBtn: document.getElementById("fusibleCreateProjectBtn"),
      saveName: document.getElementById("fusibleSaveName"),
      saveScenarioBtn: document.getElementById("fusibleSaveScenarioBtn"),
      saveCalculationBtn: document.getElementById("fusibleSaveCalculationBtn"),
      status: document.getElementById("fusibleSaveStatus"),
      scenarioList: document.getElementById("fusibleScenarioList"),
      scenarioEmpty: document.getElementById("fusibleScenarioEmpty"),
      calculationList: document.getElementById("fusibleCalculationList"),
      calculationEmpty: document.getElementById("fusibleCalculationEmpty"),
    };
  }

  function setWorkspaceStatus(message, tone) {
    workspaceState.statusMessage = message || "";
    workspaceState.statusTone = tone || "";
    renderWorkspace();
  }

  function normalizeProjectId(value) {
    const parsed = parseInt(value, 10);
    return Number.isInteger(parsed) ? parsed : null;
  }

  function getSelectedProjectId() {
    return Number.isInteger(workspaceState.selectedProjectId)
      ? workspaceState.selectedProjectId
      : null;
  }

  function collectFormState() {
    return {
      ib: ibInput ? (ibInput.value || "") : "",
      in: inInput ? (inInput.value || "") : "",
      iz: izInput ? (izInput.value || "") : "",
    };
  }

  function applyFormState(statePayload, options) {
    const settings = options || {};
    const formState = (statePayload && statePayload.form_state) || statePayload || {};

    if (ibInput && Object.prototype.hasOwnProperty.call(formState, "ib")) {
      ibInput.value = formState.ib == null ? "" : String(formState.ib);
    }
    if (inInput && Object.prototype.hasOwnProperty.call(formState, "in")) {
      inInput.value = formState.in == null ? "" : String(formState.in);
    }
    if (izInput && Object.prototype.hasOwnProperty.call(formState, "iz")) {
      izInput.value = formState.iz == null ? "" : String(formState.iz);
    }

    if (!settings.skipCalculate) {
      calculate();
    }
  }

  function formatSavedTime(value) {
    if (!value) return "Sin fecha";
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) return "Sin fecha";
    return parsed.toLocaleString("es-ES", {
      dateStyle: "short",
      timeStyle: "short",
    });
  }

  function buildContextSignature() {
    const formState = collectFormState();
    return [TOOL_ID, formState.ib || "-", formState.in || "-", formState.iz || "-"].join("|");
  }

  function buildSaveName(kind) {
    const nodes = getWorkspaceNodes();
    const typed = nodes.saveName && nodes.saveName.value.trim();
    if (typed) return typed;

    const currentFuse = (fusibleResultado && fusibleResultado.textContent || "").trim();
    if (currentFuse && currentFuse !== "-" && !/no v[áa]lido|no disponible/i.test(currentFuse)) {
      return (kind === "calculation" ? "Calculo " : "Escenario ") + "Fusible " + currentFuse;
    }

    return kind === "calculation" ? "Calculo Fusible" : "Escenario Fusible";
  }

  function isCurrentResultFresh() {
    if (!workspaceState.latestFormState) return false;
    try {
      return JSON.stringify(collectFormState()) === JSON.stringify(workspaceState.latestFormState);
    } catch (error) {
      return false;
    }
  }

  function captureRenderedResult(source, engineResponse) {
    const fuseText = (fusibleResultado && fusibleResultado.textContent || "").trim();
    return {
      source: source,
      rendered: {
        fusible_text: fusibleResultado ? (fusibleResultado.textContent || "") : "",
        seccion_html: seccionResultado ? (seccionResultado.innerHTML || "") : "",
        diametro_html: diametroTuboResultado ? (diametroTuboResultado.innerHTML || "") : "",
        verificacion_html: verificacion ? (verificacion.innerHTML || "") : "",
        verificacion_class: verificacion ? (verificacion.className || "") : "",
        detalle_html: detalle ? (detalle.innerHTML || "") : "",
        detalle_class: detalle ? (detalle.className || "explain-box") : "explain-box",
        ib_hint_html: ibHint ? (ibHint.innerHTML || "") : "",
        ib_hint_class: ibHint ? (ibHint.className || "scheme-hint") : "scheme-hint",
        in_hint_html: inHint ? (inHint.innerHTML || "") : "",
        in_hint_class: inHint ? (inHint.className || "scheme-hint") : "scheme-hint",
        iz_hint_html: izHint ? (izHint.innerHTML || "") : "",
        iz_hint_class: izHint ? (izHint.className || "scheme-hint") : "scheme-hint",
        scheme_html: schemeEstado ? (schemeEstado.innerHTML || "") : "",
        scheme_class: schemeEstado ? (schemeEstado.className || "scheme-status") : "scheme-status",
      },
      summary_text: fuseText && fuseText !== "-" ? ("Fusible " + fuseText) : "Resultado guardado",
      engine_response: deepClone(engineResponse || null),
      captured_at: new Date().toISOString(),
    };
  }

  function restoreRenderedResult(resultPayload) {
    const rendered = resultPayload && resultPayload.rendered;
    if (!rendered) return false;

    if (fusibleResultado) fusibleResultado.textContent = rendered.fusible_text || "-";
    if (seccionResultado) seccionResultado.innerHTML = rendered.seccion_html || "-";
    if (diametroTuboResultado) diametroTuboResultado.innerHTML = rendered.diametro_html || "-";
    if (verificacion) {
      verificacion.innerHTML = rendered.verificacion_html || "-";
      verificacion.className = rendered.verificacion_class || "";
    }
    if (detalle) {
      detalle.innerHTML = rendered.detalle_html || "";
      detalle.className = rendered.detalle_class || "explain-box";
    }
    if (ibHint) {
      ibHint.innerHTML = rendered.ib_hint_html || "";
      ibHint.className = rendered.ib_hint_class || "scheme-hint";
    }
    if (inHint) {
      inHint.innerHTML = rendered.in_hint_html || "";
      inHint.className = rendered.in_hint_class || "scheme-hint";
    }
    if (izHint) {
      izHint.innerHTML = rendered.iz_hint_html || "";
      izHint.className = rendered.iz_hint_class || "scheme-hint";
    }
    if (schemeEstado) {
      schemeEstado.innerHTML = rendered.scheme_html || "";
      schemeEstado.className = rendered.scheme_class || "scheme-status";
    }
    syncExamSummaryStore();
    return true;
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
      wrapper.className = "fusible-saved-item";

      const copy = document.createElement("div");
      copy.className = "fusible-saved-copy";

      const title = document.createElement("strong");
      title.className = "fusible-saved-title";
      title.textContent = type === "scenario" ? item.name : item.title;

      const meta = document.createElement("span");
      meta.className = "fusible-saved-meta";
      meta.textContent = formatSavedTime(item.updated_at || item.created_at);

      copy.appendChild(title);
      copy.appendChild(meta);

      if (type === "calculation" && item.summary_text) {
        const summary = document.createElement("span");
        summary.className = "fusible-saved-summary";
        summary.textContent = item.summary_text;
        copy.appendChild(summary);
      }

      const actions = document.createElement("div");
      actions.className = "fusible-saved-actions";

      const openButton = document.createElement("button");
      openButton.type = "button";
      openButton.className = "fusible-saved-open";
      openButton.textContent = "Abrir";
      openButton.disabled = !!workspaceState.busy;
      openButton.setAttribute(
        type === "scenario" ? "data-load-scenario-id" : "data-load-calculation-id",
        String(item.id)
      );

      const renameButton = document.createElement("button");
      renameButton.type = "button";
      renameButton.className = "fusible-saved-action";
      renameButton.textContent = "Renombrar";
      renameButton.disabled = !!workspaceState.busy;
      renameButton.setAttribute(
        type === "scenario" ? "data-rename-scenario-id" : "data-rename-calculation-id",
        String(item.id)
      );

      const deleteButton = document.createElement("button");
      deleteButton.type = "button";
      deleteButton.className = "fusible-saved-action is-danger";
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
      nodes.status.className = "practice-help fusible-save-status";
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
    workspaceState.latestEnginePayload = deepClone(
      buildEnginePayload(
        toNumber(ibInput ? ibInput.value : 0),
        toNumber(inInput ? inInput.value : 0),
        toNumber(izInput ? izInput.value : 0)
      )
    );
    workspaceState.latestResult = captureRenderedResult(source, engineResponse);
    renderWorkspace();
  }

  function refreshProjects() {
    if (!workspaceState.authenticated) {
      workspaceState.projects = [];
      workspaceState.selectedProjectId = null;
      renderWorkspace();
      return Promise.resolve([]);
    }

    return fetchJson(API_BASE + "/projects")
      .then(function (payload) {
        workspaceState.projects = Array.isArray(payload && payload.items)
          ? payload.items
          : [];

        const selectedId = getSelectedProjectId();
        const stillExists = selectedId != null && workspaceState.projects.some(function (item) {
          return item.id === selectedId;
        });
        if (!stillExists) {
          workspaceState.selectedProjectId = null;
        }
        renderWorkspace();
        return workspaceState.projects;
      });
  }

  function refreshSavedItems() {
    if (!workspaceState.authenticated) {
      workspaceState.scenarios = [];
      workspaceState.calculations = [];
      renderWorkspace();
      return Promise.resolve([]);
    }

    const projectId = getSelectedProjectId();
    const projectQuery = projectId ? "&project_id=" + encodeURIComponent(String(projectId)) : "";
    const scenarioUrl = API_BASE + "/scenarios?tool_id=" + encodeURIComponent(TOOL_ID) + projectQuery;
    const calculationUrl = API_BASE + "/calculations?tool_id=" + encodeURIComponent(TOOL_ID) + projectQuery;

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
      return responses;
    });
  }

  function setSelectedProjectId(projectId) {
    workspaceState.selectedProjectId = projectId;
    renderWorkspace();
    return refreshSavedItems();
  }

  function createProject() {
    if (!workspaceState.authenticated || workspaceState.busy) return;

    const name = window.prompt("Nombre del nuevo proyecto:");
    if (name == null) return;
    const trimmedName = name.trim();
    if (!trimmedName) {
      setWorkspaceStatus("El proyecto necesita un nombre.", "warn");
      return;
    }

    workspaceState.busy = true;
    renderWorkspace();
    fetchJson(API_BASE + "/projects", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name: trimmedName,
      }),
    })
      .then(function (project) {
        workspaceState.projects.unshift(project);
        workspaceState.projects = workspaceState.projects.filter(function (item, index, array) {
          return array.findIndex(function (candidate) { return candidate.id === item.id; }) === index;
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
          engine_payload: deepClone(
            buildEnginePayload(
              toNumber(ibInput ? ibInput.value : 0),
              toNumber(inInput ? inInput.value : 0),
              toNumber(izInput ? izInput.value : 0)
            )
          ),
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
    workspaceState.latestEnginePayload = deepClone(
      inputPayload.engine_payload || buildEnginePayload(
        toNumber(ibInput ? ibInput.value : 0),
        toNumber(inInput ? inInput.value : 0),
        toNumber(izInput ? izInput.value : 0)
      )
    );
    workspaceState.latestResult = deepClone(calculationItem.result_payload || null);

    if (restoreRenderedResult(calculationItem.result_payload || null)) {
      renderWorkspace();
      setWorkspaceStatus("Calculo recuperado desde tu cuenta.", "success");
      return;
    }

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

  function getSectionRefByIz(tableData, izValue) {
    if (izValue <= 0) return null;
    const exact = tableData.find(function (row) {
      return Math.abs(row.iz - izValue) < 0.01;
    });
    if (exact) return exact;
    return tableData.find(function (row) {
      return row.iz >= izValue;
    }) || null;
  }

  function getMaterialCodeByIz(izValue) {
    if (!(izValue > 0)) return "NONE";
    const inCu = seccionRefCuA1_3xXLPE.some(function (row) {
      return Math.abs(row.iz - izValue) < 0.01;
    });
    const inAl = seccionRefAlA1_3xXLPE.some(function (row) {
      return Math.abs(row.iz - izValue) < 0.01;
    });

    if (inCu && !inAl) return "CU";
    if (!inCu && inAl) return "AL";
    if (inCu && inAl) return "BOTH";
    return "UNKNOWN";
  }

  function getMaterialLabel(materialCode) {
    if (materialCode === "CU") return "COBRE";
    if (materialCode === "AL") return "ALUMINIO";
    if (materialCode === "BOTH") return "COBRE / ALUMINIO";
    if (materialCode === "UNKNOWN") return "No identificable";
    return "-";
  }

  function updateSectionAndTubeLine(iz, materialCode) {
    if (!seccionResultado || !diametroTuboResultado) return;

    if (!(iz > 0)) {
      seccionResultado.innerHTML = "-";
      diametroTuboResultado.innerHTML = "-";
      return;
    }

    const refCu = getSectionRefByIz(seccionRefCuA1_3xXLPE, iz);
    const refAl = getSectionRefByIz(seccionRefAlA1_3xXLPE, iz);

    const cuSectionTxt = refCu ? formatSectionMm2(refCu.section) : "fuera de rango";
    const alSectionTxt = refAl ? formatSectionMm2(refAl.section) : "fuera de rango";

    const cuDiam = refCu ? getTubeDiameterBySection(refCu.section) : null;
    const alDiam = refAl ? getTubeDiameterBySection(refAl.section) : null;
    const cuDiamTxt = cuDiam ? formatDiameterMm(cuDiam) : "fuera de tabla";
    const alDiamTxt = alDiam ? formatDiameterMm(alDiam) : "fuera de tabla";

    if (materialCode === "CU") {
      seccionResultado.innerHTML = "CU: " + cuSectionTxt;
      diametroTuboResultado.innerHTML = cuDiamTxt;
      return;
    }

    if (materialCode === "AL") {
      seccionResultado.innerHTML = "AL: " + alSectionTxt;
      diametroTuboResultado.innerHTML = alDiamTxt;
      return;
    }

    seccionResultado.innerHTML = "CU: " + cuSectionTxt + " / AL: " + alSectionTxt;
    diametroTuboResultado.innerHTML = "CU: " + cuDiamTxt + " / AL: " + alDiamTxt;
  }

  function buildSectionTargetText(izObjetivo, materialCode) {
    if (!(izObjetivo > 0)) return "-";
    const seccionObjetivoCu = getSectionRefByIz(seccionRefCuA1_3xXLPE, izObjetivo);
    const seccionObjetivoAl = getSectionRefByIz(seccionRefAlA1_3xXLPE, izObjetivo);
    const cuTxt = "CU: " + (seccionObjetivoCu ? seccionObjetivoCu.section.toLocaleString("es-ES") + " mm<sup>2</sup>" : "fuera de rango");
    const alTxt = "AL: " + (seccionObjetivoAl ? seccionObjetivoAl.section.toLocaleString("es-ES") + " mm<sup>2</sup>" : "fuera de rango");

    if (materialCode === "CU") return cuTxt;
    if (materialCode === "AL") return alTxt;
    return cuTxt + " | " + alTxt;
  }

  function updateHints(ib, iz, inRef, candidato, candidatoBasico, manualState) {
    const inMaxByIz = iz > 0 ? factorFusibleGg * iz : 0;
    const ibMax = inRef > 0 && inMaxByIz > 0 ? Math.min(inRef, inMaxByIz) : inMaxByIz;
    const izMinFromIb = ib > 0 ? ib / factorFusibleGg : 0;
    const izMinFromIn = inRef > 0 ? inRef / factorFusibleGg : 0;
    const izMin = Math.max(izMinFromIb, izMinFromIn);

    if (ibHint) {
      ibHint.innerHTML = "Máx. recomendado: " + formatOrDash(ibMax);
    }
    if (izHint) {
      izHint.classList.toggle("section-yellow", manualState === "basico");
      const izRecomendada = izMin > 0 ? formatA(izMin) : "-";
      const refBase = iz > 0 ? iz : izMin;
      const materialCode = getMaterialCodeByIz(iz);
      const materialDetectado = getMaterialLabel(materialCode);
      if (refBase > 0) {
        const refCu = getSectionRefByIz(seccionRefCuA1_3xXLPE, refBase);
        const refAl = getSectionRefByIz(seccionRefAlA1_3xXLPE, refBase);
        const cuTxt = refCu
          ? "CU: " + refCu.section.toLocaleString("es-ES") + " mm<sup>2</sup>"
          : "CU: fuera de rango";
        const alTxt = refAl
          ? "AL: " + refAl.section.toLocaleString("es-ES") + " mm<sup>2</sup>"
          : "AL: fuera de rango";
        let seccionTxt = cuTxt + "<br>" + alTxt;
        if (materialCode === "CU") seccionTxt = cuTxt;
        if (materialCode === "AL") seccionTxt = alTxt;
        izHint.innerHTML =
          "Intensidad recomendada:<br><strong>≥ " + izRecomendada + "</strong>" +
          "<br>Ref. Instalación:<br><strong>" + instalacionRefLabel + "</strong>" +
          "<br>Material detectado:<br><strong>" + materialDetectado + "</strong>" +
          "<br>Sección:<br><strong class=\"iz-section-value\">" + seccionTxt + "</strong>";
      } else {
        izHint.innerHTML = "Intensidad recomendada:<br><strong>-</strong><br>Ref. Instalación:<br><strong>-</strong><br>Material detectado:<br><strong>-</strong><br>Sección:<br><strong class=\"iz-section-value\">-</strong>";
      }
    }
    // El texto bajo In se sincroniza con setInCalc(...)
  }

  function updateScheme(ib, iz, inn, manualState) {
    const inMaxByIz = factorFusibleGg * iz;
    const materialLabel = getMaterialLabel(getMaterialCodeByIz(iz));
    schemeEstado.classList.remove("ok", "warn");
    if (ib <= 0 || iz <= 0) {
      schemeEstado.innerHTML = "";
      return;
    }

    if (inn <= 0) {
      schemeEstado.innerHTML = "No hay " + inSigla + " para evaluar la relación.";
      schemeEstado.classList.add("warn");
      return;
    }

    if (manualState === "valido") {
      schemeEstado.innerHTML = "Manual válido (" + materialLabel + "): " + ibSigla + " ≤ " + inSigla + " ≤ " + izLimSigla + ".";
      schemeEstado.classList.add("ok");
      return;
    }

    if (manualState === "basico") {
      schemeEstado.innerHTML = "Cumple básico (" + materialLabel + "): " + ibSigla + " ≤ " + inSigla + " ≤ " + izSigla + ", pero supera " + izLimSigla + ".";
      schemeEstado.classList.add("warn");
      return;
    }

    if (manualState === "invalido") {
      schemeEstado.innerHTML = "Manual no válido: no cumple " + ibSigla + " ≤ " + inSigla + " ≤ " + izLimSigla + ".";
      schemeEstado.classList.add("warn");
      return;
    }

    if (relationOk(ib, inn, iz)) {
      schemeEstado.innerHTML = "Cumple: " + ibSigla + " ≤ " + inSigla + " ≤ " + izLimSigla + " (" + formatA(inMaxByIz) + ").";
      schemeEstado.classList.add("ok");
    } else {
      schemeEstado.innerHTML = "No cumple la relación " + ibSigla + " ≤ " + inSigla + " ≤ " + izLimSigla + ".";
      schemeEstado.classList.add("warn");
    }
  }

  function calcularLocal() {
    const ib = toNumber(ibInput.value);
    const innManual = toNumber(inInput.value);
    const iz = toNumber(izInput.value);
    const payload = buildEnginePayload(ib, innManual, iz);
    const materialCode = getMaterialCodeByIz(iz);
    const materialLabel = getMaterialLabel(materialCode);
    const materialExplain =
      materialCode === "CU" ? "cobre"
      : materialCode === "AL" ? "aluminio"
      : materialCode === "BOTH" ? "cobre / aluminio"
      : "no identificable";
    updateSectionAndTubeLine(iz, materialCode);
    const hasIb = ib > 0;
    const hasIz = iz > 0;
    const hasInManual = innManual > 0;
    const inMaxByIz = hasIz ? factorFusibleGg * iz : 0;
    const manualState = hasInManual
      ? (!hasIb || !hasIz
        ? "pendiente"
        : (relationOk(ib, innManual, iz)
          ? "valido"
          : (innManual >= ib && innManual <= iz ? "basico" : "invalido")))
      : "none";

    let candidatoBasico = null;
    if (hasIb && hasIz && ib <= iz) {
      candidatoBasico = calibresComerciales.find(function (inominal) {
        return inominal >= ib && inominal <= iz;
      }) || null;
    }

    let candidato = null;
    if (hasIb && hasIz && ib <= iz && ib <= inMaxByIz) {
      candidato = calibresComerciales.find(function (inominal) {
        return inominal >= ib && inominal <= inMaxByIz;
      }) || null;
    }

    const inRefHints = hasInManual ? innManual : (candidato || candidatoBasico || 0);
    const inEvaluar = hasInManual ? innManual : 0;
    updateHints(ib, iz, inRefHints, candidato, candidatoBasico, manualState);

    if (!hasIb || !hasIz) {
      setInCalc(buildInCalcContent("-", "-", "basico", null), "");
    } else {
      const limiteTxt = formatA(inMaxByIz);
      const recoBasicoTxt = candidatoBasico ? formatA(candidatoBasico) : "no disponible";
      const recoGgTxt = candidato ? formatA(candidato) : "no disponible";
      const recoTxt = candidato ? recoGgTxt : recoBasicoTxt;
      const recoTipo = candidato ? "gG" : "basico";
      if (hasInManual) {
        const okManual = relationOk(ib, innManual, iz);
        const relacionIntensidadesOk = innManual >= ib && innManual <= iz;
        const margenManual = buildMarginInfo(innManual, inMaxByIz);
        setInCalc(buildInCalcContent(limiteTxt, recoTxt, recoTipo, margenManual, relacionIntensidadesOk), okManual ? "ok" : "warn");
      } else {
        if (candidatoBasico) {
          const inRefForMargin = candidato ? candidato : candidatoBasico;
          const margenGg = buildMarginInfo(inRefForMargin, inMaxByIz);
          setInCalc(buildInCalcContent(limiteTxt, recoTxt, recoTipo, margenGg), candidato ? "ok" : "warn");
        } else {
          setInCalc(buildInCalcContent(limiteTxt, recoTxt, recoTipo, null), candidatoBasico ? "ok" : "warn");
        }
      }
    }

    if (!hasIb || !hasIz) {
      fusibleResultado.textContent = "-";
      verificacion.textContent = "-";
      verificacion.className = "";
      if (hasInManual) {
        setDetalle(
          "Has introducido " + inSigla + " = " + formatA(innManual) +
          ", pero faltan " + ibSigla + " e/o " + izSigla + " para validar."
        );
      } else {
        setDetalle(introMsg);
      }
      updateScheme(ib, iz, inEvaluar, manualState);
      syncExamSummaryStore();
      return payload;
    }

    if (ib > iz) {
      fusibleResultado.textContent = "No válido";
      verificacion.textContent = "-";
      verificacion.className = "";
      setDetalle("Intensidad del conductor debe ser mayor que la del circuito (I<sub>b</sub> > I<sub>z</sub>).", "warn");
      updateScheme(ib, iz, inEvaluar, manualState);
      syncExamSummaryStore();
      return payload;
    }

    fusibleResultado.textContent = candidato ? formatA(candidato) : (candidatoBasico ? formatA(candidatoBasico) : "No disponible");

    if (hasInManual) {
      const izNecesaria = innManual / factorFusibleGg;
      const seccionObjetivoTxt = buildSectionTargetText(izNecesaria, materialCode);

      if (manualState === "valido") {
        verificacion.innerHTML = "Material: " + materialExplain + ".<br>Relación de intensidades correcta: " + izLimSigla + " ≥ " + inSigla + " ≥ " + ibSigla + ".";
        verificacion.className = "ok";
        setDetalle(
          "La relación de intensidades es correcta.",
          "ok"
        );
      } else if (manualState === "basico") {
        verificacion.innerHTML = "Material: " + materialExplain + ".<br>Cumple relación de intensidades (I<sub>z</sub> ≥ I<sub>n</sub> ≥ I<sub>b</sub>).<br>No cumple criterio gG en cálculo de coeficiente (I<sub>z</sub> x 0,91).";
        verificacion.className = "ok";
        setDetalle(
          "La relación de intensidades es correcta (I<sub>z</sub> ≥ I<sub>n</sub> ≥ I<sub>b</sub>), pero para cumplir el criterio de protección con fusible gG (sobrecarga y cortocircuito), se debe aumentar la sección del conductor.",
          "warn"
        );
      } else {
        verificacion.innerHTML = "Material: " + materialExplain + ".<br>Relación de intensidades incorrecta: no cumple I<sub>z</sub> ≥ I<sub>n</sub> ≥ I<sub>b</sub>.";
        verificacion.className = "warn";
        if (innManual > inMaxByIz) {
          setDetalle(
            "Relación de intensidades incorrecta. Debes subir sección de conductor para que " + izSigla + " alcance al menos " + formatA(izNecesaria) + ". " +
            "Referencia A1 3xXLPE: " + seccionObjetivoTxt + ".",
            "warn"
          );
        } else {
          setDetalle(
            "Relación de intensidades incorrecta porque " + inSigla + " es menor que " + ibSigla + ". " +
            "Con sección de conductor no se corrige este caso: sube " + inSigla + " o reduce " + ibSigla + ".",
            "warn"
          );
        }
      }
      updateScheme(ib, iz, inEvaluar, manualState);
      syncExamSummaryStore();
      return payload;
    }

    verificacion.innerHTML = "Material: " + materialExplain + ".";
    verificacion.className = "";
    if (candidatoBasico) {
      setDetalle(
        '<span class="detalle-centered">Introduce el calibre de intensidad de fusible (I<sub>n</sub>) para verificar si es adecuado.</span>',
        ""
      );
    } else {
      setDetalle("Sin calibre comercial recomendado con los datos actuales.", "warn");
    }
    schemeEstado.classList.remove("ok", "warn");
    schemeEstado.innerHTML = "Introduce Intensidad de fusible (" + inSigla + ") para verificar (" + materialLabel + ").";
    syncExamSummaryStore();
    return payload;
  }

  function calcular() {
    const payload = calcularLocal();
    rememberRenderedResult("local", null);
    scheduleRemoteCalculation(payload);
  }

  [ibInput, inInput, izInput].forEach(function (el) {
    el.addEventListener("input", calcular);
  });

  function setDrawerOpen(toggle, drawer, open) {
    if (!toggle || !drawer) return;
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    drawer.setAttribute("aria-hidden", open ? "false" : "true");
    drawer.style.maxHeight = open ? drawer.scrollHeight + "px" : "0px";

    const actionText = toggle.querySelector(".fuse-toggle-action");
    if (actionText) {
      const openText = actionText.getAttribute("data-open-text") || "Ocultar tabla";
      const closedText = actionText.getAttribute("data-closed-text") || "Mostrar tabla";
      actionText.textContent = open ? openText : closedText;
    }

    syncFrameContentWidth();
  }

  function syncFrameContentWidth() {
    if (!tableFrame) return;
    let maxWidth = 0;
    const widthSources = tableFrame.querySelectorAll(
      ".fuse-met-table, .fuse-int-table, .fuse-d12-table"
    );

    widthSources.forEach(function (el) {
      const w = el.scrollWidth || 0;
      if (w > maxWidth) maxWidth = w;
    });

    if (maxWidth > 0) {
      tableFrame.style.setProperty("--fuse-content-w", maxWidth + "px");
    }
  }

  function resetTableFrameScroll() {
    if (!tableFrame) return;
    tableFrame.scrollLeft = 0;
  }

  function getCardsRowPaddingLeft() {
    if (!cardsRow) return 0;
    const styles = window.getComputedStyle(cardsRow);
    const padLeft = parseFloat(styles.paddingLeft || "0");
    return Number.isFinite(padLeft) ? padLeft : 0;
  }

  function focusMainCalcCard() {
    if (!cardsRow || !mainCalcCard) return;
    const targetLeft = Math.max(0, mainCalcCard.offsetLeft - getCardsRowPaddingLeft());
    cardsRow.scrollLeft = targetLeft;
  }

  function setupMainCardIndicators() {
    if (!cardsRow || !mainCalcCard) return;
    if (mainCalcCard.querySelector(".row-swipe-indicator-bar")) return;

    const leftCard = mainCalcCard.previousElementSibling;
    const rightCard = mainCalcCard.nextElementSibling;
    if (!leftCard && !rightCard) return;

    const bar = document.createElement("div");
    bar.className = "row-swipe-indicator-bar";

    let leftIndicator = null;
    let rightIndicator = null;

    if (leftCard) {
      leftIndicator = document.createElement("span");
      leftIndicator.className = "row-swipe-indicator left";
      leftIndicator.textContent = "‹ Tablas adjuntas";
      leftIndicator.setAttribute("role", "button");
      leftIndicator.tabIndex = 0;
      bar.appendChild(leftIndicator);
    }

    if (rightCard) {
      rightIndicator = document.createElement("span");
      rightIndicator.className = "row-swipe-indicator right";
      rightIndicator.textContent = "Tablas de referencia ›";
      rightIndicator.setAttribute("role", "button");
      rightIndicator.tabIndex = 0;
      bar.appendChild(rightIndicator);
    }

    mainCalcCard.appendChild(bar);

    function clamp01(value) {
      return Math.max(0, Math.min(1, value));
    }

    function getCardLeft(card, fallbackIndex) {
      if (card && card.offsetLeft > 0) return card.offsetLeft;
      return Math.max(0, fallbackIndex) * (cardsRow.clientWidth || 1);
    }

    function getCardScrollLeft(card, fallbackIndex) {
      return Math.max(0, getCardLeft(card, fallbackIndex) - getCardsRowPaddingLeft());
    }

    function bindIndicatorNav(indicator, targetCard, targetIdx) {
      if (!indicator || !targetCard) return;
      const goToTarget = function () {
        cardsRow.scrollTo({
          left: getCardScrollLeft(targetCard, targetIdx),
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

    const cards = Array.from(cardsRow.querySelectorAll(".content-card"));
    const mainIndex = cards.indexOf(mainCalcCard);
    const leftIndex = cards.indexOf(leftCard);
    const rightIndex = cards.indexOf(rightCard);

    bindIndicatorNav(leftIndicator, leftCard, leftIndex >= 0 ? leftIndex : mainIndex - 1);
    bindIndicatorNav(rightIndicator, rightCard, rightIndex >= 0 ? rightIndex : mainIndex + 1);

    function updateIndicators() {
      const startLeft = getCardScrollLeft(mainCalcCard, mainIndex);

      if (leftIndicator && leftCard) {
        const leftLeft = getCardScrollLeft(leftCard, mainIndex - 1);
        const span = Math.max(1, startLeft - leftLeft);
        const progress = clamp01((startLeft - cardsRow.scrollLeft) / span);
        leftIndicator.style.opacity = String(1 - progress);
      }

      if (rightIndicator && rightCard) {
        const rightLeft = getCardScrollLeft(rightCard, mainIndex + 1);
        const span = Math.max(1, rightLeft - startLeft);
        const progress = clamp01((cardsRow.scrollLeft - startLeft) / span);
        rightIndicator.style.opacity = String(1 - progress);
      }
    }

    cardsRow.addEventListener("scroll", updateIndicators, { passive: true });
    if ("onscrollend" in cardsRow) {
      cardsRow.addEventListener("scrollend", updateIndicators);
    }
    window.addEventListener("resize", updateIndicators);
    requestAnimationFrame(updateIndicators);
    setTimeout(updateIndicators, 120);
    setTimeout(updateIndicators, 420);
  }

  function initDrawer(toggle, drawer, startOpen) {
    if (!toggle || !drawer) return;
    setDrawerOpen(toggle, drawer, startOpen);

    toggle.addEventListener("click", function () {
      const isOpen = toggle.getAttribute("aria-expanded") === "true";
      setDrawerOpen(toggle, drawer, !isOpen);
      syncPoint3Legend();
      resetTableFrameScroll();
    });
  }

  function syncPoint3Legend() {
    if (!point3Legend) return;
    const cuOpen = cuToggle && cuToggle.getAttribute("aria-expanded") === "true";
    const alOpen = alToggle && alToggle.getAttribute("aria-expanded") === "true";

    if (!cuOpen && !alOpen) {
      point3Legend.hidden = true;
      return;
    }

    const targetSlot = alOpen ? point3AlSlot : point3CuSlot;
    if (targetSlot && point3Legend.parentElement !== targetSlot) {
      targetSlot.appendChild(point3Legend);
    }
    point3Legend.hidden = false;
  }

  initDrawer(cuToggle, cuDrawer, false);
  initDrawer(alToggle, alDrawer, false);
  initDrawer(d12Toggle, d12Drawer, false);
  if (cardsRow) {
    cardsRow.style.scrollBehavior = "auto";
  }
  focusMainCalcCard();
  resetTableFrameScroll();
  if (cardsRow) {
    setTimeout(function () {
      cardsRow.style.scrollBehavior = "";
    }, 0);
  }
  setupMainCardIndicators();
  syncPoint3Legend();
  syncFrameContentWidth();

  if (cardsRow && tableCard) {
    let snapTimer = null;
    cardsRow.addEventListener("scroll", function () {
      if (snapTimer) clearTimeout(snapTimer);
      snapTimer = setTimeout(function () {
        const rowRect = cardsRow.getBoundingClientRect();
        const cardRect = tableCard.getBoundingClientRect();
        const overlap = Math.min(rowRect.right, cardRect.right) - Math.max(rowRect.left, cardRect.left);
        const visible = overlap > (rowRect.width * 0.55);
        if (visible) {
          resetTableFrameScroll();
        }
      }, 90);
    });
  }

  window.addEventListener("resize", function () {
    if (cuToggle && cuDrawer && cuToggle.getAttribute("aria-expanded") === "true") {
      cuDrawer.style.maxHeight = cuDrawer.scrollHeight + "px";
    }
    if (alToggle && alDrawer && alToggle.getAttribute("aria-expanded") === "true") {
      alDrawer.style.maxHeight = alDrawer.scrollHeight + "px";
    }
    if (d12Toggle && d12Drawer && d12Toggle.getAttribute("aria-expanded") === "true") {
      d12Drawer.style.maxHeight = d12Drawer.scrollHeight + "px";
    }
    syncFrameContentWidth();
  });

  calcular();
  initWorkspace();
});




