document.addEventListener("DOMContentLoaded", function () {
  const modeSelect = document.getElementById("modoTierra");
  const terrainSelect = document.getElementById("terrenoTierra");
  const lightningSelect = document.getElementById("pararrayosTierra");
  const targetInput = document.getElementById("objetivoRtEntradaTierra");
  const targetAdoptedInput = document.getElementById("objetivoRtAdoptadoTierra");
  const targetCriteriaText = document.getElementById("criterioObjetivoTierra");
  const proPanel = document.getElementById("bloqueProTierra");
  const lengthInput = document.getElementById("longitudTierra");
  const formulaShown = document.getElementById("formulaMostradaTierra");
  const resultValue = document.getElementById("resultadoTierra");
  const resultLabel = document.getElementById("resultadoLabelTierra");
  const resultUnit = document.getElementById("resultadoUnidadTierra");
  const realLengthValue = document.getElementById("valorLongitudRealTierra");
  const tableLengthValue = document.getElementById("valorLongitudTablaTierra");
  const compareState = document.getElementById("estadoComparacionTierra");
  const summaryCard = document.getElementById("resumenTierra");
  const summaryLengthLabel = document.getElementById("labelLongitudMinimaTierra");
  const summaryTargetLabel = document.getElementById("labelObjetivoRtTierra");
  const minimumLength = document.getElementById("longitudMinimaTierra");
  const extraLength = document.getElementById("longitudExtraTierra");
  const targetRt = document.getElementById("objetivoRtTierra");
  const appliedRow = document.getElementById("filaAplicadaTierra");
  const diagnosticCard = document.getElementById("cardDiagnosticoTierra");
  const diagnosticState = document.getElementById("estadoDiagnosticoTierra");
  const diagnosticMargin = document.getElementById("margenLongitudTierra");
  const diagnosticSeverity = document.getElementById("severidadTierra");
  const diagnosticReading = document.getElementById("lecturaDiagnosticoTierra");
  const alertCard = document.getElementById("avisoTierra");
  const alertTitle = document.getElementById("avisoTituloTierra");
  const alertText = document.getElementById("avisoTextoTierra");
  const proposalCard = document.getElementById("cardPropuestaTierra");
  const proposalList = document.getElementById("propuestaListaTierra");
  const alternativesCard = document.getElementById("cardAlternativasTierra");
  const alternativesGrid = document.getElementById("alternativasGridTierra");
  const explanationCard = document.getElementById("cardExplicacionTierra");
  const explanation = document.getElementById("explicacionTierra");
  const tableCells = Array.from(document.querySelectorAll(".earth-table [data-terrain][data-mode]"));
  const tableRows = Array.from(document.querySelectorAll(".earth-table tbody tr[data-picas]"));

  const required = [
    modeSelect,
    terrainSelect,
    lightningSelect,
    targetInput,
    targetAdoptedInput,
    targetCriteriaText,
    proPanel,
    lengthInput,
    formulaShown,
    resultValue,
    resultLabel,
    resultUnit,
    realLengthValue,
    tableLengthValue,
    compareState,
    summaryCard,
    summaryLengthLabel,
    summaryTargetLabel,
    minimumLength,
    extraLength,
    targetRt,
    appliedRow,
    diagnosticCard,
    diagnosticState,
    diagnosticMargin,
    diagnosticSeverity,
    diagnosticReading,
    alertCard,
    alertTitle,
    alertText,
    proposalCard,
    proposalList,
    alternativesCard,
    alternativesGrid,
    explanationCard,
    explanation,
  ];
  if (required.some(function (node) { return !node; })) return;

  const tableData = {
    organico: {
      label: "Terrenos org\u00e1nicos, arcillas y margas",
      sin: [
        { picas: 0, length: 25, terminal: true },
      ],
      con: [
        { picas: 0, length: 34 },
        { picas: 1, length: 30 },
        { picas: 2, length: 26, terminal: true },
      ],
    },
    arena: {
      label: "Arenas arcillosas y graveras",
      sin: [
        { picas: 0, length: 28 },
        { picas: 1, length: 25, terminal: true },
      ],
      con: [
        { picas: 0, length: 67 },
        { picas: 1, length: 63 },
        { picas: 2, length: 59 },
        { picas: 3, length: 55 },
        { picas: 4, length: 51 },
        { picas: 5, length: 47 },
        { picas: 6, length: 43 },
        { picas: 7, length: 39 },
        { picas: 8, length: 35, terminal: true },
      ],
    },
    caliza: {
      label: "Calizas agrietadas y rocas eruptivas",
      sin: [
        { picas: 0, length: 54 },
        { picas: 1, length: 50 },
        { picas: 2, length: 46 },
        { picas: 3, length: 42 },
        { picas: 4, length: 38 },
        { picas: 5, length: 34 },
        { picas: 6, length: 30, terminal: true },
      ],
      con: [
        { picas: 0, length: 134 },
        { picas: 1, length: 130 },
        { picas: 2, length: 126 },
        { picas: 3, length: 122 },
        { picas: 4, length: 118 },
        { picas: 5, length: 114 },
        { picas: 6, length: 110 },
        { picas: 7, length: 106 },
        { picas: 8, length: 105 },
        { picas: 9, length: 98 },
        { picas: 10, length: 94 },
        { picas: 15, length: 74, terminal: true },
      ],
    },
    grava: {
      label: "Grava y arena sil\u00edcea",
      sin: [
        { picas: 0, length: 162 },
        { picas: 1, length: 158 },
        { picas: 2, length: 154 },
        { picas: 3, length: 150 },
        { picas: 4, length: 146 },
        { picas: 5, length: 142 },
        { picas: 6, length: 138 },
        { picas: 7, length: 134 },
        { picas: 8, length: 130 },
        { picas: 9, length: 126 },
        { picas: 10, length: 122 },
        { picas: 15, length: 102 },
        { picas: 20, length: 82, terminal: true },
      ],
      con: [
        { picas: 0, length: 400 },
        { picas: 1, length: 396 },
        { picas: 2, length: 392 },
        { picas: 3, length: 388 },
        { picas: 4, length: 384 },
        { picas: 5, length: 380 },
        { picas: 6, length: 376 },
        { picas: 7, length: 372 },
        { picas: 8, length: 368 },
        { picas: 9, length: 364 },
        { picas: 10, length: 360 },
        { picas: 15, length: 340 },
        { picas: 20, length: 320 },
        { picas: 30, length: 280 },
        { picas: 40, length: 240 },
        { picas: 50, length: 200, terminal: true },
      ],
    },
  };

  const API_BASE = "/api/v1";
  const TOOL_ID = "PuestaTierra";
  const ENGINE_URL = "/api/v1/engines/tierra/run";
  let lastSuggestedTarget = null;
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
    if (value == null || String(value).trim() === "") return null;
    const parsed = parseFloat(String(value).replace(",", "."));
    return Number.isFinite(parsed) ? parsed : null;
  }

  function formatValue(value, minDigits, maxDigits) {
    return Number(value).toLocaleString("es-ES", {
      minimumFractionDigits: minDigits,
      maximumFractionDigits: maxDigits,
    });
  }

  function formatMeters(value) {
    return formatValue(value, 0, 2) + " m";
  }

  function formatRtText(value) {
    return "< " + formatValue(value, 0, 2) + " \u03a9";
  }

  function getMode() {
    return modeSelect.value === "verificacion" ? "verificacion" : "pro";
  }

  function getStandardRt() {
    return lightningSelect.value === "con" ? 15 : 37;
  }

  function getSelectedSeries() {
    const terrain = tableData[terrainSelect.value];
    if (!terrain) return null;
    return {
      terrain: terrain,
      mode: lightningSelect.value,
      rows: terrain[lightningSelect.value] || [],
    };
  }

  function getTargetContext() {
    const standardRt = getStandardRt();
    const requestedTarget = toNumber(targetInput.value);
    const normalizedRequested = requestedTarget == null ? standardRt : requestedTarget;
    const adoptedTarget = normalizedRequested > standardRt ? standardRt : normalizedRequested;
    const factor = standardRt / adoptedTarget;
    const relaxed = normalizedRequested > standardRt;
    const stricter = adoptedTarget < standardRt;

    return {
      standardRt: standardRt,
      requestedTarget: normalizedRequested,
      adoptedTarget: adoptedTarget,
      factor: factor,
      relaxed: relaxed,
      stricter: stricter,
    };
  }

  function updateProPanel() {
    const isPro = getMode() === "pro";
    const targetContext = getTargetContext();
    proPanel.classList.toggle("hidden", !isPro);
    targetAdoptedInput.value = formatRtText(targetContext.adoptedTarget);

    if (targetContext.relaxed) {
      targetCriteriaText.textContent =
        "El Rt introducido es menos exigente que el reglamentario. Se adopta el objetivo legal " +
        formatRtText(targetContext.standardRt) + ".";
    } else if (targetContext.stricter) {
      targetCriteriaText.textContent =
        "Se aplica un ajuste conservador con factor f = " + formatValue(targetContext.factor, 2, 2) +
        " para aproximar un objetivo m\u00e1s exigente que la tabla base.";
    } else {
      targetCriteriaText.textContent =
        "Se usa directamente el objetivo reglamentario de la tabla para esta combinaci\u00f3n.";
    }
  }

  function buildEnginePayload() {
    return {
      mode: getMode(),
      terrain: terrainSelect.value || "organico",
      lightning_mode: lightningSelect.value || "sin",
      length: toNumber(lengthInput.value),
      target_rt: toNumber(targetInput.value),
    };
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

  function getWorkspaceNodes() {
    return {
      card: document.getElementById("tierraWorkspaceCard"),
      meta: document.getElementById("tierraWorkspaceMeta"),
      guestHint: document.getElementById("tierraGuestHint"),
      actions: document.getElementById("tierraWorkspaceActions"),
      projectSelect: document.getElementById("tierraProjectSelect"),
      createProjectBtn: document.getElementById("tierraCreateProjectBtn"),
      saveName: document.getElementById("tierraSaveName"),
      saveScenarioBtn: document.getElementById("tierraSaveScenarioBtn"),
      saveCalculationBtn: document.getElementById("tierraSaveCalculationBtn"),
      status: document.getElementById("tierraSaveStatus"),
      scenarioList: document.getElementById("tierraScenarioList"),
      scenarioEmpty: document.getElementById("tierraScenarioEmpty"),
      calculationList: document.getElementById("tierraCalculationList"),
      calculationEmpty: document.getElementById("tierraCalculationEmpty"),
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
      mode: modeSelect ? (modeSelect.value || "verificacion") : "verificacion",
      terrain: terrainSelect ? (terrainSelect.value || "organico") : "organico",
      lightning_mode: lightningSelect ? (lightningSelect.value || "sin") : "sin",
      target_rt: targetInput ? (targetInput.value || "") : "",
      length: lengthInput ? (lengthInput.value || "") : "",
    };
  }

  function applyFormState(statePayload, options) {
    const settings = options || {};
    const formState = (statePayload && statePayload.form_state) || statePayload || {};

    if (modeSelect && Object.prototype.hasOwnProperty.call(formState, "mode")) {
      modeSelect.value = formState.mode || "verificacion";
    }
    if (terrainSelect && Object.prototype.hasOwnProperty.call(formState, "terrain")) {
      terrainSelect.value = formState.terrain || "organico";
    }
    if (lightningSelect && Object.prototype.hasOwnProperty.call(formState, "lightning_mode")) {
      lightningSelect.value = formState.lightning_mode || "sin";
    }
    if (targetInput && Object.prototype.hasOwnProperty.call(formState, "target_rt")) {
      targetInput.value = formState.target_rt == null ? "" : String(formState.target_rt);
    }
    if (lengthInput && Object.prototype.hasOwnProperty.call(formState, "length")) {
      lengthInput.value = formState.length == null ? "" : String(formState.length);
    }

    syncSuggestedTarget(false);
    updateProPanel();
    renderFormula();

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
    const payload = buildEnginePayload();
    return [
      TOOL_ID,
      payload.mode || "-",
      payload.terrain || "-",
      payload.lightning_mode || "-",
      payload.target_rt == null ? "-" : String(payload.target_rt),
      payload.length == null ? "-" : String(payload.length),
    ].join("|");
  }

  function buildSaveName(kind) {
    const nodes = getWorkspaceNodes();
    const typed = nodes.saveName && nodes.saveName.value.trim();
    if (typed) return typed;

    const currentValue = (resultValue && resultValue.textContent || "").trim();
    if (currentValue && currentValue !== "-") {
      return (kind === "calculation" ? "Calculo " : "Escenario ") + "Tierra " + currentValue + " picas";
    }

    return kind === "calculation" ? "Calculo Tierra" : "Escenario Tierra";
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
    return {
      source: source,
      rendered: {
        result_label_text: resultLabel ? (resultLabel.textContent || "") : "",
        result_value_text: resultValue ? (resultValue.textContent || "") : "",
        result_unit_text: resultUnit ? (resultUnit.textContent || "") : "",
        real_length_text: realLengthValue ? (realLengthValue.textContent || "") : "",
        required_length_text: tableLengthValue ? (tableLengthValue.textContent || "") : "",
        compare_state_text: compareState ? (compareState.textContent || "") : "",
        summary_hidden: summaryCard ? summaryCard.classList.contains("hidden") : true,
        summary_length_label_text: summaryLengthLabel ? (summaryLengthLabel.textContent || "") : "",
        summary_target_label_text: summaryTargetLabel ? (summaryTargetLabel.textContent || "") : "",
        minimum_length_text: minimumLength ? (minimumLength.textContent || "") : "",
        extra_length_text: extraLength ? (extraLength.textContent || "") : "",
        target_rt_text: targetRt ? (targetRt.textContent || "") : "",
        applied_row_text: appliedRow ? (appliedRow.textContent || "") : "",
        diagnostic_hidden: diagnosticCard ? diagnosticCard.classList.contains("hidden") : true,
        diagnostic_state_text: diagnosticState ? (diagnosticState.textContent || "") : "",
        diagnostic_state_class: diagnosticState ? (diagnosticState.className || "tierra-status-badge") : "tierra-status-badge",
        diagnostic_margin_text: diagnosticMargin ? (diagnosticMargin.textContent || "") : "",
        diagnostic_severity_text: diagnosticSeverity ? (diagnosticSeverity.textContent || "") : "",
        diagnostic_reading_text: diagnosticReading ? (diagnosticReading.textContent || "") : "",
        alert_hidden: alertCard ? alertCard.classList.contains("hidden") : true,
        alert_class: alertCard ? (alertCard.className || "detail-card tierra-alert") : "detail-card tierra-alert",
        alert_title_text: alertTitle ? (alertTitle.textContent || "") : "",
        alert_text_text: alertText ? (alertText.textContent || "") : "",
        proposal_hidden: proposalCard ? proposalCard.classList.contains("hidden") : true,
        proposal_html: proposalList ? (proposalList.innerHTML || "") : "",
        alternatives_hidden: alternativesCard ? alternativesCard.classList.contains("hidden") : true,
        alternatives_html: alternativesGrid ? (alternativesGrid.innerHTML || "") : "",
        explanation_hidden: explanationCard ? explanationCard.classList.contains("hidden") : true,
        explanation_html: explanation ? (explanation.innerHTML || "") : "",
        active_picas: engineResponse && engineResponse.result && engineResponse.result.recommendation
          ? engineResponse.result.recommendation.picas
          : null,
      },
      summary_text: (
        "Tierra "
        + ((resultValue && resultValue.textContent) || "-")
        + " "
        + ((resultUnit && resultUnit.textContent) || "picas")
      ).trim(),
      engine_response: deepClone(engineResponse || null),
      captured_at: new Date().toISOString(),
    };
  }

  function restoreRenderedResult(resultPayload) {
    const rendered = resultPayload && resultPayload.rendered;
    if (!rendered) return false;

    if (resultLabel) resultLabel.textContent = rendered.result_label_text || "Picas";
    if (resultValue) resultValue.textContent = rendered.result_value_text || "-";
    if (resultUnit) resultUnit.textContent = rendered.result_unit_text || "picas";
    if (realLengthValue) realLengthValue.textContent = rendered.real_length_text || "-";
    if (tableLengthValue) tableLengthValue.textContent = rendered.required_length_text || "-";
    if (compareState) compareState.textContent = rendered.compare_state_text || "";

    if (summaryLengthLabel) summaryLengthLabel.textContent = rendered.summary_length_label_text || "Longitud minima segun tabla";
    if (summaryTargetLabel) summaryTargetLabel.textContent = rendered.summary_target_label_text || "Objetivo Rt";
    if (minimumLength) minimumLength.textContent = rendered.minimum_length_text || "-";
    if (extraLength) extraLength.textContent = rendered.extra_length_text || "-";
    if (targetRt) targetRt.textContent = rendered.target_rt_text || "-";
    if (appliedRow) appliedRow.textContent = rendered.applied_row_text || "-";
    if (summaryCard) summaryCard.classList.toggle("hidden", !!rendered.summary_hidden);

    if (diagnosticState) {
      diagnosticState.textContent = rendered.diagnostic_state_text || "-";
      diagnosticState.className = rendered.diagnostic_state_class || "tierra-status-badge";
    }
    if (diagnosticMargin) diagnosticMargin.textContent = rendered.diagnostic_margin_text || "-";
    if (diagnosticSeverity) diagnosticSeverity.textContent = rendered.diagnostic_severity_text || "-";
    if (diagnosticReading) diagnosticReading.textContent = rendered.diagnostic_reading_text || "-";
    if (diagnosticCard) diagnosticCard.classList.toggle("hidden", !!rendered.diagnostic_hidden);

    if (alertCard) {
      alertCard.className = rendered.alert_class || "detail-card tierra-alert";
      alertCard.classList.toggle("hidden", !!rendered.alert_hidden);
    }
    if (alertTitle) alertTitle.textContent = rendered.alert_title_text || "Aviso";
    if (alertText) alertText.textContent = rendered.alert_text_text || "";

    if (proposalList) proposalList.innerHTML = rendered.proposal_html || "";
    if (proposalCard) proposalCard.classList.toggle("hidden", !!rendered.proposal_hidden);

    if (alternativesGrid) alternativesGrid.innerHTML = rendered.alternatives_html || "";
    if (alternativesCard) alternativesCard.classList.toggle("hidden", !!rendered.alternatives_hidden);

    if (explanation) explanation.innerHTML = rendered.explanation_html || "";
    if (explanationCard) explanationCard.classList.toggle("hidden", !!rendered.explanation_hidden);

    updateTableHighlights(getSelectedSeries(), rendered.active_picas == null ? null : { picas: String(rendered.active_picas) });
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
      wrapper.className = "tierra-saved-item";

      const copy = document.createElement("div");
      copy.className = "tierra-saved-copy";

      const title = document.createElement("strong");
      title.className = "tierra-saved-title";
      title.textContent = type === "scenario" ? item.name : item.title;

      const meta = document.createElement("span");
      meta.className = "tierra-saved-meta";
      meta.textContent = formatSavedTime(item.updated_at || item.created_at);

      copy.appendChild(title);
      copy.appendChild(meta);

      if (type === "calculation" && item.summary_text) {
        const summary = document.createElement("span");
        summary.className = "tierra-saved-summary";
        summary.textContent = item.summary_text;
        copy.appendChild(summary);
      }

      const actions = document.createElement("div");
      actions.className = "tierra-saved-actions";

      const openButton = document.createElement("button");
      openButton.type = "button";
      openButton.className = "tierra-saved-open";
      openButton.textContent = "Abrir";
      openButton.disabled = !!workspaceState.busy;
      openButton.setAttribute(
        type === "scenario" ? "data-load-scenario-id" : "data-load-calculation-id",
        String(item.id)
      );

      const renameButton = document.createElement("button");
      renameButton.type = "button";
      renameButton.className = "tierra-saved-action";
      renameButton.textContent = "Renombrar";
      renameButton.disabled = !!workspaceState.busy;
      renameButton.setAttribute(
        type === "scenario" ? "data-rename-scenario-id" : "data-rename-calculation-id",
        String(item.id)
      );

      const deleteButton = document.createElement("button");
      deleteButton.type = "button";
      deleteButton.className = "tierra-saved-action is-danger";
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
      nodes.status.className = "practice-help tierra-save-status";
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

  function syncSuggestedTarget(force) {
    const nextStandardRt = getStandardRt();
    const currentValue = toNumber(targetInput.value);
    if (force || currentValue == null || currentValue === lastSuggestedTarget) {
      targetInput.value = String(nextStandardRt);
    }
    lastSuggestedTarget = nextStandardRt;
    updateProPanel();
  }

  function renderFormula() {
    const mode = getMode();
    const targetContext = getTargetContext();

    if (mode === "verificacion") {
      formulaShown.innerHTML =
        '<span class="formula-prefix">Tabla A reglamentaria</span>' +
        '<div class="math-line"><span class="math-label">L<sub>real</sub> \u2265 L<sub>tabla</sub>(n)</span></div>' +
        '<div class="math-line"><span class="formula-prefix">Se elige la menor fila de picas que cumpla el criterio.</span></div>';
      return;
    }

    formulaShown.innerHTML =
      '<span class="formula-prefix">Predimensionado conservador</span>' +
      '<div class="math-line"><span class="math-label">L<sub>disp</sub> \u2265 L<sub>tabla</sub>(n) \u00b7 f</span></div>' +
      '<div class="math-line"><span class="formula-prefix">f = Rt<sub>reg</sub> / Rt<sub>adoptado</sub> = ' +
      formatValue(targetContext.factor, 2, 2) + '</span></div>';
  }

  function updateTableHighlights(series, recommendation) {
    const activeTerrain = series ? terrainSelect.value : null;
    const activeMode = series ? series.mode : null;
    const activePicas = recommendation ? String(recommendation.picas) : null;

    tableCells.forEach(function (cell) {
      const isCurrentColumn = cell.dataset.terrain === activeTerrain && cell.dataset.mode === activeMode;
      const row = cell.closest("tr");
      const isCurrentCell = isCurrentColumn && row && row.dataset.picas === activePicas;
      cell.classList.toggle("is-active-col", isCurrentColumn);
      cell.classList.toggle("is-current-cell", !!isCurrentCell);
    });

    tableRows.forEach(function (row) {
      row.classList.toggle("is-active-row", row.dataset.picas === activePicas);
    });
  }

  function resetAlert() {
    alertCard.classList.add("hidden");
    alertCard.classList.remove("is-soft", "is-strong");
    alertTitle.textContent = "Aviso";
    alertText.textContent = "";
  }

  function resetDiagnostic() {
    diagnosticCard.classList.add("hidden");
    diagnosticState.textContent = "-";
    diagnosticState.className = "tierra-status-badge";
    diagnosticMargin.textContent = "-";
    diagnosticSeverity.textContent = "-";
    diagnosticReading.textContent = "-";
  }

  function resetProposal() {
    while (proposalList.firstChild) proposalList.removeChild(proposalList.firstChild);
    proposalCard.classList.add("hidden");
  }

  function resetAlternatives() {
    while (alternativesGrid.firstChild) alternativesGrid.removeChild(alternativesGrid.firstChild);
    alternativesCard.classList.add("hidden");
  }

  function resetResult() {
    const series = getSelectedSeries();
    const isPro = getMode() === "pro";
    resultLabel.textContent = isPro ? "Picas propuestas" : "Picas m\u00ednimas";
    resultValue.textContent = "-";
    resultUnit.textContent = "picas";
    realLengthValue.textContent = "0 m";
    tableLengthValue.textContent = "-";
    compareState.textContent = isPro
      ? "Introduce la longitud disponible y el Rt objetivo para predimensionar una soluci\u00f3n orientativa."
      : "Selecciona el terreno e introduce la longitud para buscar la fila m\u00ednima aplicable.";
    summaryLengthLabel.textContent = isPro ? "Longitud equivalente requerida" : "Longitud m\u00ednima seg\u00fan tabla";
    summaryTargetLabel.textContent = isPro ? "Rt adoptado" : "Objetivo Rt";
    minimumLength.textContent = "-";
    extraLength.textContent = "-";
    targetRt.textContent = "-";
    appliedRow.textContent = "-";
    summaryCard.classList.add("hidden");
    resetDiagnostic();
    resetAlert();
    resetProposal();
    resetAlternatives();
    explanation.innerHTML = "";
    explanationCard.classList.add("hidden");
    updateTableHighlights(series, null);
  }

  function showError(message, realLengthText) {
    const series = getSelectedSeries();
    resultValue.textContent = "-";
    realLengthValue.textContent = realLengthText || "0 m";
    tableLengthValue.textContent = "-";
    compareState.textContent = message;
    minimumLength.textContent = "-";
    extraLength.textContent = "-";
    targetRt.textContent = "-";
    appliedRow.textContent = "-";
    summaryCard.classList.add("hidden");
    resetDiagnostic();
    resetAlert();
    resetProposal();
    resetAlternatives();
    explanation.innerHTML = "<p class='exp-highlight'>" + message + "</p>";
    explanationCard.classList.remove("hidden");
    updateTableHighlights(series, null);
  }

  function resolveRecommendation(series, availableLength, targetContext) {
    const mode = getMode();
    for (let index = 0; index < series.rows.length; index += 1) {
      const row = series.rows[index];
      const adjustedLength = mode === "pro" ? row.length * targetContext.factor : row.length;
      if (availableLength >= adjustedLength) {
        return {
          mode: mode,
          picas: row.picas,
          baseRequiredLength: row.length,
          requiredLength: adjustedLength,
          extraLength: 0,
          terminal: !!row.terminal,
          factor: targetContext.factor,
          standardRt: targetContext.standardRt,
          requestedTargetRt: targetContext.requestedTarget,
          adoptedTargetRt: targetContext.adoptedTarget,
          relaxedTarget: targetContext.relaxed,
          stricterTarget: targetContext.stricter,
        };
      }
    }

    const terminalRow = series.rows[series.rows.length - 1];
    const adjustedTerminalLength = mode === "pro"
      ? terminalRow.length * targetContext.factor
      : terminalRow.length;

    return {
      mode: mode,
      picas: terminalRow.picas,
      baseRequiredLength: terminalRow.length,
      requiredLength: adjustedTerminalLength,
      extraLength: Math.max(0, adjustedTerminalLength - availableLength),
      terminal: true,
      factor: targetContext.factor,
      standardRt: targetContext.standardRt,
      requestedTargetRt: targetContext.requestedTarget,
      adoptedTargetRt: targetContext.adoptedTarget,
      relaxedTarget: targetContext.relaxed,
      stricterTarget: targetContext.stricter,
    };
  }

  function buildAlert(series, recommendation) {
    const terrainLabel = series.terrain.label.toLowerCase();
    const withLightning = series.mode === "con";
    const isStrong = recommendation.picas >= 20 || recommendation.requiredLength >= 200 || recommendation.factor >= 1.8;
    const isSoft = recommendation.terminal || recommendation.extraLength > 0 || recommendation.factor > 1;

    if (isStrong) {
      return {
        level: "strong",
        title: "Caso extremo de tabla",
        text:
          "La fila aplicada entra en una soluci\u00f3n muy exigente para " + terrainLabel + " " +
          (withLightning ? "con" : "sin") + " pararrayos. T\u00f3malo como orientaci\u00f3n conservadora y revisa en proyecto alternativas como mayor anillo, tierra de cimentaci\u00f3n, malla o electrodos m\u00e1s profundos."
      };
    }

    if (isSoft) {
      return {
        level: "soft",
        title: "Fila l\u00edmite",
        text:
          "La recomendaci\u00f3n cae en una fila terminal o requiere afinar la geometr\u00eda del electrodo. Conviene revisar ejecuci\u00f3n, medici\u00f3n real del terreno y margen de dise\u00f1o antes de darla por cerrada."
      };
    }

    return null;
  }

  function buildDiagnostic(recommendation, availableLength) {
    const margin = availableLength - recommendation.requiredLength;
    if (recommendation.extraLength > 0) {
      return {
        status: "No viable",
        statusClass: "status-alert",
        severity: "Alta",
        marginText: "-" + formatMeters(recommendation.extraLength),
        reading: "La longitud disponible no alcanza la geometría mínima necesaria."
      };
    }

    if (recommendation.picas >= 20 || recommendation.requiredLength >= 200 || recommendation.factor >= 1.8) {
      return {
        status: "Viable con revisión",
        statusClass: "status-alert",
        severity: "Alta",
        marginText: "+" + formatMeters(margin),
        reading: "La solución entra en una zona extrema de tabla y debe revisarse en proyecto."
      };
    }

    if (recommendation.terminal || recommendation.factor > 1.15 || margin < 5) {
      return {
        status: "Viable ajustado",
        statusClass: "status-warn",
        severity: "Media",
        marginText: "+" + formatMeters(margin),
        reading: "Cumple, pero con poco margen o en una fila límite de la tabla."
      };
    }

    return {
      status: "Viable",
      statusClass: "status-ok",
      severity: "Baja",
      marginText: "+" + formatMeters(margin),
      reading: "La solución cae en una zona razonable de tabla y conserva margen de diseño."
    };
  }

  function renderDiagnostic(diagnostic) {
    diagnosticState.textContent = diagnostic.status;
    diagnosticState.className = "tierra-status-badge " + diagnostic.statusClass;
    diagnosticMargin.textContent = diagnostic.marginText;
    diagnosticSeverity.textContent = diagnostic.severity;
    diagnosticReading.textContent = diagnostic.reading;
    diagnosticCard.classList.remove("hidden");
  }

  function buildRecommendations(series, recommendation, availableLength) {
    const items = [];
    const isRingOnly = recommendation.picas === 0;

    if (recommendation.extraLength > 0) {
      items.push("Aumenta el anillo enterrado en " + formatMeters(recommendation.extraLength) + " para alcanzar la fila propuesta.");
    } else if (isRingOnly) {
      items.push("La tabla permite resolverlo solo con anillo; centra la ejecuci\u00f3n en continuidad, uniones y protecci\u00f3n anticorrosiva.");
    } else {
      items.push("La combinaci\u00f3n propuesta es " + recommendation.picas + " picas con un anillo equivalente de " + formatMeters(recommendation.requiredLength) + ".");
    }

    if (recommendation.mode === "pro" && recommendation.stricterTarget) {
      items.push("El Rt objetivo pedido es m\u00e1s exigente que el reglamentario; valida el resultado con medici\u00f3n de resistividad y replanteo de proyecto.");
    }

    if (recommendation.relaxedTarget) {
      items.push("El objetivo introducido era menos exigente que el reglamentario, por eso el predimensionado se ha hecho con el l\u00edmite legal aplicable.");
    }

    if (recommendation.picas >= 20 || recommendation.requiredLength >= 200) {
      items.push("Valora soluciones m\u00e1s profesionales que la Tabla A pura: tierra de cimentaci\u00f3n, malla enterrada o electrodos m\u00e1s profundos.");
      items.push("En terrenos muy desfavorables conviene complementar este predimensionado con estudio del terreno y medici\u00f3n real de Rt tras la ejecuci\u00f3n.");
    } else if (!isRingOnly) {
      items.push("Mant\u00e9n las picas repartidas de forma uniforme a lo largo del anillo para no penalizar el comportamiento del electrodo.");
    }

    if (recommendation.extraLength === 0 && availableLength - recommendation.requiredLength > 10) {
      items.push("Dispones de margen de anillo suficiente; puedes mantener la fila propuesta como soluci\u00f3n conservadora.");
    }

    return items;
  }

  function createScenarioFromRow(row, recommendation, availableLength, role, title) {
    const requiredLength = row.length * recommendation.factor;
    const margin = availableLength - requiredLength;
    return {
      title: title,
      role: role,
      picas: row.picas,
      requiredLength: requiredLength,
      margin: margin,
    };
  }

  function buildAlternativeScenarios(series, recommendation, availableLength) {
    const rows = series.rows;
    const currentIndex = rows.findIndex(function (row) { return row.picas === recommendation.picas; });
    if (currentIndex < 0) return [];

    const scenarios = [];
    scenarios.push(createScenarioFromRow(rows[currentIndex], recommendation, availableLength, "primary", "Solución adoptada"));

    if (currentIndex > 0) {
      scenarios.push(createScenarioFromRow(rows[currentIndex - 1], recommendation, availableLength, "warn", "Menos picas"));
    }

    if (currentIndex < rows.length - 1) {
      scenarios.push(createScenarioFromRow(rows[currentIndex + 1], recommendation, availableLength, "normal", "Más picas"));
    }

    return scenarios;
  }

  function renderAlternatives(scenarios) {
    while (alternativesGrid.firstChild) alternativesGrid.removeChild(alternativesGrid.firstChild);

    if (!scenarios.length) {
      alternativesCard.classList.add("hidden");
      return;
    }

    scenarios.forEach(function (scenario) {
      const card = document.createElement("div");
      card.className = "tierra-alt-card";
      if (scenario.role === "primary") {
        card.classList.add("is-primary");
      } else if (scenario.role === "warn") {
        card.classList.add("is-warn");
      }

      const marginText = scenario.margin >= 0
        ? "+" + formatMeters(scenario.margin)
        : "-" + formatMeters(Math.abs(scenario.margin));
      const picasText = scenario.picas === 0
        ? "0 picas (solo anillo)"
        : scenario.picas + (scenario.picas === 1 ? " pica" : " picas");

      card.innerHTML =
        '<h4 class="tierra-alt-title">' + scenario.title + '</h4>' +
        '<p><strong>Configuración:</strong> ' + picasText + '</p>' +
        '<p><strong>L requerida:</strong> ' + formatMeters(scenario.requiredLength) + '</p>' +
        '<p><strong>Margen:</strong> ' + marginText + '</p>';

      alternativesGrid.appendChild(card);
    });

    alternativesCard.classList.remove("hidden");
  }

  function renderProposal(items) {
    while (proposalList.firstChild) proposalList.removeChild(proposalList.firstChild);
    if (!items.length) {
      proposalCard.classList.add("hidden");
      return;
    }

    items.forEach(function (item) {
      const li = document.createElement("li");
      li.textContent = item;
      proposalList.appendChild(li);
    });

    proposalCard.classList.remove("hidden");
  }

  function buildExplanation(series, recommendation, availableLength) {
    const terrainLabel = series.terrain.label.toLowerCase();
    const withLightning = series.mode === "con";
    const conductorText = formatMeters(availableLength);
    const requiredText = formatMeters(recommendation.requiredLength);
    const baseText = formatMeters(recommendation.baseRequiredLength);
    const picasText = recommendation.picas === 0
      ? "solo anillo"
      : recommendation.picas + (recommendation.picas === 1 ? " pica" : " picas");

    if (recommendation.mode === "pro") {
      const intro =
        "<p><strong>M\u00e9todo aplicado:</strong></p>" +
        "<p class='math-line'>L equivalente = L tabla \u00b7 f = " + baseText + " \u00b7 " +
        formatValue(recommendation.factor, 2, 2) + " = " + requiredText + "</p>";
      const targetNote = recommendation.relaxedTarget
        ? "<p>El Rt solicitado era menos exigente que el reglamentario, por eso se ha adoptado " + formatRtText(recommendation.adoptedTargetRt) + ".</p>"
        : "<p>El predimensionado se ha hecho para Rt adoptado " + formatRtText(recommendation.adoptedTargetRt) + ".</p>";

      if (recommendation.extraLength > 0) {
        return (
          intro +
          targetNote +
          "<p>Con " + conductorText + " disponibles no alcanzas la fila propuesta de " + picasText + " para " +
          terrainLabel + " " + (withLightning ? "con" : "sin") + " pararrayos.</p>" +
          "<p>Necesitas reforzar el anillo en <span class='exp-highlight'>" + formatMeters(recommendation.extraLength) + "</span>.</p>"
        );
      }

      return (
        intro +
        targetNote +
        "<p>La primera fila que satisface el predimensionado para " + terrainLabel + " " +
        (withLightning ? "con" : "sin") + " pararrayos es <span class='exp-highlight'>" + picasText + "</span>.</p>" +
        "<p>La longitud disponible " + conductorText + " supera la requerida " + requiredText + ".</p>"
      );
    }

    if (recommendation.extraLength > 0) {
      return (
        "<p><strong>Criterio aplicado:</strong></p>" +
        "<p class='math-line'>L real = " + conductorText + " &lt; L tabla = " + requiredText + "</p>" +
        "<p>Para " + terrainLabel + " " + (withLightning ? "con" : "sin") + " pararrayos, la tabla agota su fila util en " + picasText + ".</p>" +
        "<p>Con la longitud actual no llegas a esa fila minima, as\u00ed que debes aumentar el anillo en <span class='exp-highlight'>" + formatMeters(recommendation.extraLength) + "</span>.</p>" +
        "<p><strong>Objetivo orientativo:</strong> Rt " + formatRtText(recommendation.standardRt) + ".</p>"
      );
    }

    return (
      "<p><strong>Criterio aplicado:</strong></p>" +
      "<p class='math-line'>L real = " + conductorText + " \u2265 L tabla = " + requiredText + "</p>" +
      "<p>La primera fila que cumple para " + terrainLabel + " " + (withLightning ? "con" : "sin") + " pararrayos es la de <span class='exp-highlight'>" + picasText + "</span>.</p>" +
      "<p>Con esa combinaci\u00f3n, la tabla orienta a un objetivo de <strong>Rt " + formatRtText(recommendation.standardRt) + "</strong>.</p>"
    );
  }

  function applyRemoteResult(engineResponse) {
    if (!engineResponse || !engineResponse.ok || !engineResponse.result) return;

    const result = engineResponse.result;
    const calculation = result.calculation || {};
    const recommendation = result.recommendation || {};
    const diagnostic = result.diagnostic || null;
    const alert = result.alert || null;
    const alternatives = Array.isArray(result.alternatives) ? result.alternatives.map(function (scenario) {
      return {
        title: scenario.title,
        role: scenario.role,
        picas: scenario.picas,
        requiredLength: scenario.required_length,
        margin: scenario.margin,
      };
    }) : [];

    resultLabel.textContent = calculation.result_label || "Picas";
    resultValue.textContent = calculation.result_value == null ? "-" : String(calculation.result_value);
    resultUnit.textContent = calculation.result_unit || "picas";
    realLengthValue.textContent = calculation.real_length_text || "-";
    tableLengthValue.textContent = calculation.required_length_text || "-";
    compareState.textContent = calculation.compare_state_text || engineResponse.summary || "";
    summaryLengthLabel.textContent = calculation.summary_length_label || "Longitud minima segun tabla";
    summaryTargetLabel.textContent = calculation.summary_target_label || "Objetivo Rt";
    minimumLength.textContent = calculation.minimum_length_text || "-";
    extraLength.textContent = calculation.extra_length_text || "-";
    targetRt.textContent = calculation.target_rt_text || "-";
    appliedRow.textContent = calculation.applied_row_text || "-";
    summaryCard.classList.remove("hidden");

    if (diagnostic) {
      renderDiagnostic({
        status: diagnostic.status,
        statusClass: diagnostic.status_class,
        marginText: diagnostic.margin_text,
        severity: diagnostic.severity,
        reading: diagnostic.reading,
      });
    } else {
      resetDiagnostic();
    }

    if (alert) {
      alertCard.classList.remove("hidden", "is-soft", "is-strong");
      alertCard.classList.add(alert.level === "strong" ? "is-strong" : "is-soft");
      alertTitle.textContent = alert.title;
      alertText.textContent = alert.text;
    } else {
      resetAlert();
    }

    renderProposal(Array.isArray(result.proposals) ? result.proposals : []);
    renderAlternatives(alternatives);
    explanation.innerHTML = result.explanation_html || "";
    explanationCard.classList.toggle("hidden", !result.explanation_html);
    updateTableHighlights(getSelectedSeries(), { picas: String(recommendation.picas) });
    rememberRenderedResult("backend", engineResponse);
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

  function calculateLocal() {
    const availableLength = toNumber(lengthInput.value);
    const series = getSelectedSeries();
    const mode = getMode();
    const targetContext = getTargetContext();

    updateProPanel();
    renderFormula();

    if (!series) {
      resetResult();
      return buildEnginePayload();
    }

    if (availableLength == null) {
      resetResult();
      return buildEnginePayload();
    }

    if (availableLength < 0) {
      showError("La longitud del conductor enterrado no puede ser negativa.", formatMeters(availableLength));
      return buildEnginePayload();
    }

    if (mode === "pro" && (targetContext.requestedTarget <= 0 || targetContext.adoptedTarget <= 0)) {
      showError("El Rt objetivo debe ser mayor que 0.", formatMeters(availableLength));
      return buildEnginePayload();
    }

    const recommendation = resolveRecommendation(series, availableLength, targetContext);
    const isRingOnly = recommendation.picas === 0;
    const effectiveRtText = formatRtText(
      recommendation.mode === "pro" ? recommendation.adoptedTargetRt : recommendation.standardRt
    );

    resultLabel.textContent = recommendation.mode === "pro" ? "Picas propuestas" : "Picas m\u00ednimas";
    resultValue.textContent = String(recommendation.picas);
    resultUnit.textContent = recommendation.picas === 1 ? "pica" : "picas";
    realLengthValue.textContent = formatMeters(availableLength);
    tableLengthValue.textContent = formatMeters(recommendation.requiredLength);
    summaryLengthLabel.textContent = recommendation.mode === "pro" ? "Longitud equivalente requerida" : "Longitud m\u00ednima seg\u00fan tabla";
    summaryTargetLabel.textContent = recommendation.mode === "pro" ? "Rt adoptado" : "Objetivo Rt";

    if (recommendation.mode === "pro") {
      if (recommendation.extraLength > 0) {
        compareState.textContent = "Con el Rt adoptado y la longitud disponible, la propuesta todav\u00eda necesita reforzar el anillo.";
      } else {
        compareState.textContent = "La longitud disponible permite una propuesta orientativa coherente con el Rt adoptado.";
      }
    } else if (recommendation.extraLength > 0 && isRingOnly) {
      compareState.textContent = "En esta combinaci\u00f3n la tabla sigue indicando solo anillo, pero necesitas aumentar su longitud para que sea v\u00e1lido.";
    } else if (recommendation.extraLength > 0) {
      compareState.textContent = "La tabla exige m\u00e1s anillo enterrado para que esa fila de picas sea v\u00e1lida.";
    } else if (isRingOnly) {
      compareState.textContent = "Con esta longitud, la tabla permite resolverlo solo con el anillo, sin picas adicionales.";
    } else {
      compareState.textContent = "La longitud disponible ya cumple con la primera fila m\u00ednima aplicable de la tabla.";
    }

    minimumLength.textContent = formatMeters(recommendation.requiredLength);
    extraLength.textContent = recommendation.extraLength > 0 ? formatMeters(recommendation.extraLength) : "0 m";
    targetRt.textContent = "Rt " + effectiveRtText;
    appliedRow.textContent = isRingOnly
      ? "0 picas (solo anillo)"
      : recommendation.picas + (recommendation.picas === 1 ? " pica de 2 m" : " picas de 2 m");
    summaryCard.classList.remove("hidden");
    renderDiagnostic(buildDiagnostic(recommendation, availableLength));

    const alert = buildAlert(series, recommendation);
    if (alert) {
      alertCard.classList.remove("hidden", "is-soft", "is-strong");
      alertCard.classList.add(alert.level === "strong" ? "is-strong" : "is-soft");
      alertTitle.textContent = alert.title;
      alertText.textContent = alert.text;
    } else {
      resetAlert();
    }

    renderProposal(buildRecommendations(series, recommendation, availableLength));
    renderAlternatives(buildAlternativeScenarios(series, recommendation, availableLength));
    explanation.innerHTML = buildExplanation(series, recommendation, availableLength);
    explanationCard.classList.remove("hidden");
    updateTableHighlights(series, recommendation);
    return buildEnginePayload();
  }

  function calculate() {
    const payload = calculateLocal();
    rememberRenderedResult("local", null);
    scheduleRemoteCalculation(payload);
  }

  modeSelect.addEventListener("change", function () {
    updateProPanel();
    calculate();
  });

  terrainSelect.addEventListener("change", calculate);

  lightningSelect.addEventListener("change", function () {
    syncSuggestedTarget(false);
    calculate();
  });

  targetInput.addEventListener("input", function () {
    updateProPanel();
    calculate();
  });

  lengthInput.addEventListener("input", calculate);

  syncSuggestedTarget(true);
  renderFormula();
  resetResult();
  initWorkspace();
});
