document.addEventListener("DOMContentLoaded", function () {
  const methodSelect = document.getElementById("metodoIcc");
  const systemSelect = document.getElementById("sistemaIcc");
  const sccBlock = document.getElementById("bloqueScc");
  const sccValueInput = document.getElementById("sccValor");
  const sccUnitSelect = document.getElementById("sccUnidad");
  const sccVoltageTriInput = document.getElementById("tensionIccScc");
  const sccVoltageMonoInput = document.getElementById("tensionIccSccMono");
  const zeqBlock = document.getElementById("bloqueZeq");
  const zeqValueTriInput = document.getElementById("zeqValor");
  const zeqUnitTriSelect = document.getElementById("zeqUnidad");
  const zeqValueMonoInput = document.getElementById("zeqValorMono");
  const zeqUnitMonoSelect = document.getElementById("zeqUnidadMono");
  const zeqVoltageInput = document.getElementById("tensionIccZeq");
  const resultKa = document.getElementById("resultadoIcc");
  const resultA = document.getElementById("resultadoIccA");
  const detail = document.getElementById("detalleIcc");
  const formula = document.getElementById("formulaIcc");

  const required = [
    methodSelect,
    systemSelect,
    sccBlock,
    sccValueInput,
    sccUnitSelect,
    sccVoltageTriInput,
    sccVoltageMonoInput,
    zeqBlock,
    zeqValueTriInput,
    zeqUnitTriSelect,
    zeqValueMonoInput,
    zeqUnitMonoSelect,
    zeqVoltageInput,
    resultKa,
    resultA,
    detail,
    formula,
  ];
  if (required.some(function (node) { return !node; })) return;

  const API_BASE = "/api/v1";
  const TOOL_ID = "Cortocircuito";
  const ENGINE_URL = "/api/v1/engines/cortocircuito/run";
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
            const error = new Error(
              (payload && (payload.message || payload.error)) || ("HTTP " + response.status)
            );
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
    if (value == null) return null;
    const raw = String(value).trim().replace(/\s/g, "");
    if (!raw) return null;

    if (raw.includes(",") && raw.includes(".")) {
      if (raw.lastIndexOf(",") > raw.lastIndexOf(".")) {
        const parsedEs = parseFloat(raw.replace(/\./g, "").replace(",", "."));
        return Number.isFinite(parsedEs) ? parsedEs : null;
      }
      const parsedEn = parseFloat(raw.replace(/,/g, ""));
      return Number.isFinite(parsedEn) ? parsedEn : null;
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
    return formatNumber(value, 0, 0) + " A";
  }

  function formatKa(valueA) {
    const valueKa = valueA / 1000;
    return formatNumber(valueKa, 2, 2) + " kA";
  }

  function formatVoltage(value) {
    return formatNumber(value, 0, 2) + " V";
  }

  function formatOhm(value) {
    return formatNumber(value, 4, 4) + " ohm";
  }

  function formatVa(value) {
    return formatNumber(value, 0, 0) + " VA";
  }

  function getFormulaPreviewHtml(method, system) {
    if (method === "scc") {
      return system === "tri"
        ? '<span class="formula-prefix">Metodo por Scc (trifasico)</span><div class="math-line"><span class="math-label">Icc =</span><span class="formula-frac"><span class="num">Scc</span><span class="den">&radic;3 &middot; U</span></span></div>'
        : '<span class="formula-prefix">Metodo por Scc (monofasico)</span><div class="math-line"><span class="math-label">Icc =</span><span class="formula-frac"><span class="num">Scc</span><span class="den">U</span></span></div>';
    }

    return system === "tri"
      ? '<span class="formula-prefix">Metodo por Zeq (trifasico)</span><div class="math-line"><span class="math-label">Icc =</span><span class="formula-frac"><span class="num">U</span><span class="den">&radic;3 &middot; Zeq</span></span></div>'
      : '<span class="formula-prefix">Metodo por Zeq (monofasico)</span><div class="math-line"><span class="math-label">Icc =</span><span class="formula-frac"><span class="num">U</span><span class="den">Zeq</span></span></div>';
  }

  function normalizeSourceValue(payload) {
    if (payload.method === "scc") {
      if (payload.source_unit === "mva") return payload.source_value * 1000000;
      if (payload.source_unit === "kva") return payload.source_value * 1000;
      return payload.source_value;
    }

    if (payload.source_unit === "mohm") return payload.source_value / 1000;
    return payload.source_value;
  }

  function buildPayload() {
    const method = methodSelect.value;
    const system = systemSelect.value;

    if (method === "scc") {
      return {
        method: method,
        system: system,
        source_value: toNumber(sccValueInput.value),
        source_unit: sccUnitSelect.value,
        voltage: system === "tri"
          ? toNumber(sccVoltageTriInput.value)
          : toNumber(sccVoltageMonoInput.value),
      };
    }

    return {
      method: method,
      system: system,
      source_value: system === "tri"
        ? toNumber(zeqValueTriInput.value)
        : toNumber(zeqValueMonoInput.value),
      source_unit: system === "tri" ? zeqUnitTriSelect.value : zeqUnitMonoSelect.value,
      voltage: toNumber(zeqVoltageInput.value),
    };
  }

  function hasAnyRelevantInput(payload) {
    return payload.source_value != null || payload.voltage != null;
  }

  function buildLocalResult(payload) {
    if (!hasAnyRelevantInput(payload)) {
      return {
        ok: false,
        message: "Completa los datos para calcular.",
      };
    }

    if (!(payload.voltage > 0)) {
      return {
        ok: false,
        message: "Introduce una tension valida mayor que 0.",
      };
    }

    if (!(payload.source_value > 0)) {
      return {
        ok: false,
        message: payload.method === "scc"
          ? "Introduce una potencia de cortocircuito Scc valida."
          : "Introduce una impedancia Zeq valida mayor que 0.",
      };
    }

    const normalizedValue = normalizeSourceValue(payload);
    const currentA = payload.method === "scc"
      ? (
        payload.system === "tri"
          ? normalizedValue / (Math.sqrt(3) * payload.voltage)
          : normalizedValue / payload.voltage
      )
      : (
        payload.system === "tri"
          ? payload.voltage / (Math.sqrt(3) * normalizedValue)
          : payload.voltage / normalizedValue
      );

    return {
      ok: true,
      result: {
        mode: "cortocircuito",
        method: payload.method,
        system: payload.system,
        status: "ok",
        headline: "Cortocircuito calculado",
        current: {
          a: currentA,
          ka: currentA / 1000,
        },
        formula: {
          text: payload.method === "scc"
            ? (payload.system === "tri" ? "Icc = Scc / (sqrt(3) * U)" : "Icc = Scc / U")
            : (payload.system === "tri" ? "Icc = U / (sqrt(3) * Zeq)" : "Icc = U / Zeq"),
          method_label: payload.method === "scc" ? "Potencia de cortocircuito" : "Impedancia equivalente",
          system_label: payload.system === "tri" ? "Trifasico" : "Monofasico",
        },
        inputs: {
          voltage_v: payload.voltage,
          source_value: payload.source_value,
          source_unit: payload.source_unit,
          normalized_value: normalizedValue,
          normalized_unit: payload.method === "scc" ? "VA" : "ohm",
        },
      },
    };
  }

  function buildDetailHtml(result) {
    const method = result.method;
    const formulaText = result.formula ? result.formula.text : "";
    const voltageText = formatVoltage(result.inputs.voltage_v);

    if (method === "scc") {
      return [
        "<p><strong>Metodo:</strong> " + result.formula.method_label + ".</p>",
        "<p><strong>Formula:</strong> " + formulaText + "</p>",
        "<p><strong>Datos:</strong> Scc = " + formatVa(result.inputs.normalized_value) + ", U = " + voltageText + ".</p>",
      ].join("");
    }

    return [
      "<p><strong>Metodo:</strong> " + result.formula.method_label + ".</p>",
      "<p><strong>Formula:</strong> " + formulaText + "</p>",
      "<p><strong>Datos:</strong> U = " + voltageText + ", Zeq = " + formatOhm(result.inputs.normalized_value) + ".</p>",
    ].join("");
  }

  function applyResult(result) {
    resultKa.textContent = formatKa(result.current.a);
    resultA.textContent = formatAmp(result.current.a);
    detail.innerHTML = buildDetailHtml(result);
  }

  function clearResult(message) {
    resultKa.textContent = "0";
    resultA.textContent = "0 A";
    detail.innerHTML = message || "";
  }

  function getWorkspaceNodes() {
    return {
      card: document.getElementById("iccWorkspaceCard"),
      meta: document.getElementById("iccWorkspaceMeta"),
      guestHint: document.getElementById("iccGuestHint"),
      actions: document.getElementById("iccWorkspaceActions"),
      projectSelect: document.getElementById("iccProjectSelect"),
      createProjectBtn: document.getElementById("iccCreateProjectBtn"),
      saveName: document.getElementById("iccSaveName"),
      saveScenarioBtn: document.getElementById("iccSaveScenarioBtn"),
      saveCalculationBtn: document.getElementById("iccSaveCalculationBtn"),
      status: document.getElementById("iccSaveStatus"),
      scenarioList: document.getElementById("iccScenarioList"),
      scenarioEmpty: document.getElementById("iccScenarioEmpty"),
      calculationList: document.getElementById("iccCalculationList"),
      calculationEmpty: document.getElementById("iccCalculationEmpty"),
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
      method: methodSelect ? (methodSelect.value || "") : "",
      system: systemSelect ? (systemSelect.value || "") : "",
      scc_value: sccValueInput ? (sccValueInput.value || "") : "",
      scc_unit: sccUnitSelect ? (sccUnitSelect.value || "") : "",
      scc_voltage_tri: sccVoltageTriInput ? (sccVoltageTriInput.value || "") : "",
      scc_voltage_mono: sccVoltageMonoInput ? (sccVoltageMonoInput.value || "") : "",
      zeq_value_tri: zeqValueTriInput ? (zeqValueTriInput.value || "") : "",
      zeq_unit_tri: zeqUnitTriSelect ? (zeqUnitTriSelect.value || "") : "",
      zeq_value_mono: zeqValueMonoInput ? (zeqValueMonoInput.value || "") : "",
      zeq_unit_mono: zeqUnitMonoSelect ? (zeqUnitMonoSelect.value || "") : "",
      zeq_voltage: zeqVoltageInput ? (zeqVoltageInput.value || "") : "",
    };
  }

  function applyFormState(statePayload, options) {
    const settings = options || {};
    const formState = (statePayload && statePayload.form_state) || statePayload || {};

    if (methodSelect && Object.prototype.hasOwnProperty.call(formState, "method")) {
      methodSelect.value = formState.method == null ? "scc" : String(formState.method);
    }
    if (systemSelect && Object.prototype.hasOwnProperty.call(formState, "system")) {
      systemSelect.value = formState.system == null ? "tri" : String(formState.system);
    }
    if (sccValueInput && Object.prototype.hasOwnProperty.call(formState, "scc_value")) {
      sccValueInput.value = formState.scc_value == null ? "" : String(formState.scc_value);
    }
    if (sccUnitSelect && Object.prototype.hasOwnProperty.call(formState, "scc_unit")) {
      sccUnitSelect.value = formState.scc_unit == null ? "kva" : String(formState.scc_unit);
    }
    if (sccVoltageTriInput && Object.prototype.hasOwnProperty.call(formState, "scc_voltage_tri")) {
      sccVoltageTriInput.value = formState.scc_voltage_tri == null ? "" : String(formState.scc_voltage_tri);
    }
    if (sccVoltageMonoInput && Object.prototype.hasOwnProperty.call(formState, "scc_voltage_mono")) {
      sccVoltageMonoInput.value = formState.scc_voltage_mono == null ? "" : String(formState.scc_voltage_mono);
    }
    if (zeqValueTriInput && Object.prototype.hasOwnProperty.call(formState, "zeq_value_tri")) {
      zeqValueTriInput.value = formState.zeq_value_tri == null ? "" : String(formState.zeq_value_tri);
    }
    if (zeqUnitTriSelect && Object.prototype.hasOwnProperty.call(formState, "zeq_unit_tri")) {
      zeqUnitTriSelect.value = formState.zeq_unit_tri == null ? "ohm" : String(formState.zeq_unit_tri);
    }
    if (zeqValueMonoInput && Object.prototype.hasOwnProperty.call(formState, "zeq_value_mono")) {
      zeqValueMonoInput.value = formState.zeq_value_mono == null ? "" : String(formState.zeq_value_mono);
    }
    if (zeqUnitMonoSelect && Object.prototype.hasOwnProperty.call(formState, "zeq_unit_mono")) {
      zeqUnitMonoSelect.value = formState.zeq_unit_mono == null ? "ohm" : String(formState.zeq_unit_mono);
    }
    if (zeqVoltageInput && Object.prototype.hasOwnProperty.call(formState, "zeq_voltage")) {
      zeqVoltageInput.value = formState.zeq_voltage == null ? "" : String(formState.zeq_voltage);
    }

    showMethodBlock();
    toggleSystemDenominators();
    updateFormulaPreview();

    if (!settings.skipCalculate) {
      recalculate();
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
    return [
      TOOL_ID,
      formState.method || "-",
      formState.system || "-",
      formState.scc_value || formState.zeq_value_tri || formState.zeq_value_mono || "-",
    ].join("|");
  }

  function buildSaveName(kind) {
    const nodes = getWorkspaceNodes();
    const typed = nodes.saveName && nodes.saveName.value.trim();
    if (typed) return typed;

    const currentValue = (resultKa && resultKa.textContent || "").trim();
    if (currentValue && currentValue !== "0" && currentValue !== "0,00 kA") {
      return (kind === "calculation" ? "Calculo " : "Escenario ") + "Icc " + currentValue;
    }

    return kind === "calculation"
      ? "Calculo Cortocircuito"
      : "Escenario Cortocircuito";
  }

  function isCurrentResultFresh() {
    if (!workspaceState.latestFormState) return false;
    try {
      return JSON.stringify(collectFormState()) === JSON.stringify(workspaceState.latestFormState);
    } catch (_error) {
      return false;
    }
  }

  function captureRenderedResult(source, engineResponse) {
    const kaText = (resultKa && resultKa.textContent || "").trim();
    return {
      source: source,
      rendered: {
        result_ka_text: resultKa ? (resultKa.textContent || "") : "",
        result_a_text: resultA ? (resultA.textContent || "") : "",
        detail_html: detail ? (detail.innerHTML || "") : "",
      },
      summary_text: kaText && kaText !== "0" ? ("Icc " + kaText) : "Resultado guardado",
      engine_response: deepClone(engineResponse || null),
      captured_at: new Date().toISOString(),
    };
  }

  function restoreRenderedResult(resultPayload) {
    const rendered = resultPayload && resultPayload.rendered;
    if (!rendered) return false;

    if (resultKa) resultKa.textContent = rendered.result_ka_text || "0";
    if (resultA) resultA.textContent = rendered.result_a_text || "0 A";
    if (detail) detail.innerHTML = rendered.detail_html || "";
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
      wrapper.className = "icc-saved-item";

      const copy = document.createElement("div");
      copy.className = "icc-saved-copy";

      const title = document.createElement("strong");
      title.className = "icc-saved-title";
      title.textContent = type === "scenario" ? item.name : item.title;

      const meta = document.createElement("span");
      meta.className = "icc-saved-meta";
      meta.textContent = formatSavedTime(item.updated_at || item.created_at);

      copy.appendChild(title);
      copy.appendChild(meta);

      if (type === "calculation" && item.summary_text) {
        const summary = document.createElement("span");
        summary.className = "icc-saved-summary";
        summary.textContent = item.summary_text;
        copy.appendChild(summary);
      }

      const actions = document.createElement("div");
      actions.className = "icc-saved-actions";

      const openButton = document.createElement("button");
      openButton.type = "button";
      openButton.className = "icc-saved-open";
      openButton.textContent = "Abrir";
      openButton.disabled = !!workspaceState.busy;
      openButton.setAttribute(
        type === "scenario" ? "data-load-scenario-id" : "data-load-calculation-id",
        String(item.id)
      );

      const renameButton = document.createElement("button");
      renameButton.type = "button";
      renameButton.className = "icc-saved-action";
      renameButton.textContent = "Renombrar";
      renameButton.disabled = !!workspaceState.busy;
      renameButton.setAttribute(
        type === "scenario" ? "data-rename-scenario-id" : "data-rename-calculation-id",
        String(item.id)
      );

      const deleteButton = document.createElement("button");
      deleteButton.type = "button";
      deleteButton.className = "icc-saved-action is-danger";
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
      nodes.status.className = "practice-help icc-save-status";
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
    workspaceState.latestEnginePayload = deepClone(buildPayload());
    workspaceState.latestResult = captureRenderedResult(source, engineResponse);
    renderWorkspace();
  }

  function markWorkspaceDirty() {
    workspaceState.latestFormState = deepClone(collectFormState());
    workspaceState.latestEnginePayload = deepClone(buildPayload());
    workspaceState.latestResult = null;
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
      .then(function (payload) {
        const project = payload && payload.item ? payload.item : null;
        if (project) {
          workspaceState.selectedProjectId = project.id;
        }
        setWorkspaceStatus("Proyecto creado y seleccionado.", "success");
        return refreshProjects().then(function () {
          return refreshSavedItems();
        });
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
          engine_payload: deepClone(buildPayload()),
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
    workspaceState.latestEnginePayload = deepClone(inputPayload.engine_payload || buildPayload());
    workspaceState.latestResult = deepClone(calculationItem.result_payload || null);

    if (restoreRenderedResult(calculationItem.result_payload || null)) {
      renderWorkspace();
      setWorkspaceStatus("Calculo recuperado desde tu cuenta.", "success");
      return;
    }

    const engineResponse = calculationItem.result_payload && calculationItem.result_payload.engine_response;
    if (engineResponse && engineResponse.result) {
      applyResult(engineResponse.result);
      rememberRenderedResult("backend", engineResponse);
      setWorkspaceStatus("Calculo recuperado desde tu cuenta.", "success");
      return;
    }

    recalculate();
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

  function cancelScheduledRemote() {
    engineRequestSeq += 1;
    if (engineDebounceId) {
      window.clearTimeout(engineDebounceId);
      engineDebounceId = 0;
    }
  }

  function scheduleRemoteCalculation(payload) {
    if (!canUseBackendEngine()) return;

    const requestId = ++engineRequestSeq;
    if (engineDebounceId) window.clearTimeout(engineDebounceId);

    engineDebounceId = window.setTimeout(function () {
      fetchJson(ENGINE_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      })
        .then(function (responsePayload) {
          if (requestId !== engineRequestSeq) return;
          if (!responsePayload || !responsePayload.ok || !responsePayload.result) return;
          applyResult(responsePayload.result);
          rememberRenderedResult("backend", responsePayload);
        })
        .catch(function () {
          // El fallback local ya esta pintado; aqui solo evitamos romper la UI.
        });
    }, 120);
  }

  function toggleSystemDenominators() {
    const tri = systemSelect.value === "tri";
    document.querySelectorAll(".tri-only").forEach(function (node) {
      node.classList.toggle("hidden", !tri);
    });
    document.querySelectorAll(".mono-only").forEach(function (node) {
      node.classList.toggle("hidden", tri);
    });
  }

  function showMethodBlock() {
    if (methodSelect.value === "scc") {
      sccBlock.classList.remove("hidden");
      zeqBlock.classList.add("hidden");
    } else {
      sccBlock.classList.add("hidden");
      zeqBlock.classList.remove("hidden");
    }
  }

  function updateFormulaPreview() {
    formula.innerHTML = getFormulaPreviewHtml(methodSelect.value, systemSelect.value);
  }

  function recalculate() {
    const payload = buildPayload();
    const local = buildLocalResult(payload);

    if (!local.ok) {
      cancelScheduledRemote();
      clearResult(local.message);
      markWorkspaceDirty();
      return;
    }

    applyResult(local.result);
    rememberRenderedResult("local", local);
    scheduleRemoteCalculation(payload);
  }

  methodSelect.addEventListener("change", function () {
    showMethodBlock();
    updateFormulaPreview();
    recalculate();
  });

  systemSelect.addEventListener("change", function () {
    toggleSystemDenominators();
    updateFormulaPreview();
    recalculate();
  });

  [
    sccValueInput,
    sccUnitSelect,
    sccVoltageTriInput,
    sccVoltageMonoInput,
    zeqValueTriInput,
    zeqUnitTriSelect,
    zeqValueMonoInput,
    zeqUnitMonoSelect,
    zeqVoltageInput,
  ].forEach(function (node) {
    node.addEventListener("input", recalculate);
    node.addEventListener("change", recalculate);
  });

  showMethodBlock();
  toggleSystemDenominators();
  updateFormulaPreview();
  clearResult("Completa los datos para calcular.");
  initWorkspace();
});
