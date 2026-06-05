document.addEventListener("DOMContentLoaded", function () {
  const modeSelect = document.getElementById("modoOhm");
  const formulaShown = document.getElementById("formulaMostradaOhm");
  const resultValue = document.getElementById("resultadoOhm");
  const resultLabel = document.getElementById("resultadoLabelOhm");
  const resultUnit = document.getElementById("resultadoUnidadOhm");
  const explanation = document.getElementById("explicacionOhm");
  const explanationCard = document.getElementById("cardExplicacionOhm");

  const inputU = document.getElementById("inputUOhm");
  const inputI = document.getElementById("inputIOhm");
  const inputR = document.getElementById("inputROhm");

  const practiceLeft = document.getElementById("practiceLeftOhm");
  const practiceFraction = document.getElementById("practiceFractionOhm");
  const practiceNum = document.getElementById("practiceNumOhm");
  const practiceDen = document.getElementById("practiceDenOhm");
  const practiceProduct = document.getElementById("practiceProductOhm");

  const termU = document.getElementById("termUOhm");
  const termI = document.getElementById("termIOhm");
  const termR = document.getElementById("termROhm");

  const required = [
    modeSelect, formulaShown, resultValue, resultLabel, resultUnit, explanation, explanationCard,
    inputU, inputI, inputR, practiceLeft, practiceFraction, practiceNum, practiceDen, practiceProduct,
    termU, termI, termR,
  ];
  if (required.some(function (node) { return !node; })) return;

  const ENGINE_URL = "/api/v1/engines/ohm/run";
  let engineRequestSeq = 0;
  let engineDebounceId = 0;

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
            const error = new Error((payload && (payload.message || payload.error)) || ("HTTP " + response.status));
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

  function createDot() {
    const dot = document.createElement("span");
    dot.className = "practice-dot";
    dot.textContent = "\u00b7";
    return dot;
  }

  function emptyNode(node) {
    while (node.firstChild) node.removeChild(node.firstChild);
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

  function resetResult() {
    resultValue.textContent = "0";
    explanation.innerHTML = "";
    explanationCard.classList.add("hidden");
  }

  function showError(message) {
    resultValue.textContent = "0";
    explanation.innerHTML = "<p class='exp-highlight'>" + message + "</p>";
    explanationCard.classList.remove("hidden");
  }

  function renderPracticeFormula() {
    const mode = modeSelect.value;

    emptyNode(practiceNum);
    emptyNode(practiceDen);
    emptyNode(practiceProduct);

    if (mode === "tension") {
      practiceLeft.textContent = "U =";
      practiceFraction.classList.add("hidden");
      practiceProduct.classList.remove("hidden");
      practiceProduct.appendChild(termI);
      practiceProduct.appendChild(createDot());
      practiceProduct.appendChild(termR);
    } else if (mode === "intensidad") {
      practiceLeft.textContent = "I =";
      practiceFraction.classList.remove("hidden");
      practiceProduct.classList.add("hidden");
      practiceNum.appendChild(termU);
      practiceDen.appendChild(termR);
    } else {
      practiceLeft.textContent = "R =";
      practiceFraction.classList.remove("hidden");
      practiceProduct.classList.add("hidden");
      practiceNum.appendChild(termU);
      practiceDen.appendChild(termI);
    }
  }

  function renderShownFormula() {
    const mode = modeSelect.value;

    if (mode === "tension") {
      resultLabel.textContent = "Tensión";
      resultUnit.textContent = "V";
      formulaShown.innerHTML =
        '<span class="formula-prefix">Ley de Ohm (forma directa)</span>' +
        '<div class="math-line"><span class="formula-equation">U = I · R</span></div>';
    } else if (mode === "intensidad") {
      resultLabel.textContent = "Intensidad";
      resultUnit.textContent = "A";
      formulaShown.innerHTML =
        '<span class="formula-prefix">Ley de Ohm despejando intensidad</span>' +
        '<div class="math-line"><span class="math-label">I =</span><span class="formula-frac"><span class="num">U</span><span class="den">R</span></span></div>';
    } else {
      resultLabel.textContent = "Resistencia";
      resultUnit.textContent = "Ω";
      formulaShown.innerHTML =
        '<span class="formula-prefix">Ley de Ohm despejando resistencia</span>' +
        '<div class="math-line"><span class="math-label">R =</span><span class="formula-frac"><span class="num">U</span><span class="den">I</span></span></div>';
    }

    renderPracticeFormula();
    adjustFractions();
  }

  function buildPayload() {
    return {
      mode: modeSelect.value,
      voltage_v: toNumber(inputU.value),
      current_a: toNumber(inputI.value),
      resistance_ohm: toNumber(inputR.value),
    };
  }

  function buildLocalResult(payload) {
    let result = null;
    let formulaText = "";
    let substitutionText = "";
    let unit = "";
    let label = "";

    if (payload.mode === "tension") {
      if (payload.current_a == null || payload.resistance_ohm == null) {
        return { ok: false };
      }
      result = payload.current_a * payload.resistance_ohm;
      formulaText = "U = I · R";
      substitutionText = "U = " + formatValue(payload.current_a, 0, 4) + " · " + formatValue(payload.resistance_ohm, 0, 4);
      unit = "V";
      label = "Tensión";
    } else if (payload.mode === "intensidad") {
      if (payload.voltage_v == null || payload.resistance_ohm == null) {
        return { ok: false };
      }
      if (payload.resistance_ohm === 0) {
        return {
          ok: false,
          errorMessage: "No se puede dividir entre 0 para calcular la intensidad.",
        };
      }
      result = payload.voltage_v / payload.resistance_ohm;
      formulaText = "I = U / R";
      substitutionText = "I = " + formatValue(payload.voltage_v, 0, 4) + " / " + formatValue(payload.resistance_ohm, 0, 4);
      unit = "A";
      label = "Intensidad";
    } else {
      if (payload.voltage_v == null || payload.current_a == null) {
        return { ok: false };
      }
      if (payload.current_a === 0) {
        return {
          ok: false,
          errorMessage: "No se puede dividir entre 0 para calcular la resistencia.",
        };
      }
      result = payload.voltage_v / payload.current_a;
      formulaText = "R = U / I";
      substitutionText = "R = " + formatValue(payload.voltage_v, 0, 4) + " / " + formatValue(payload.current_a, 0, 4);
      unit = "Ω";
      label = "Resistencia";
    }

    return {
      ok: true,
      result: {
        mode: payload.mode,
        status: "ok",
        headline: label + " calculada",
        label: label,
        unit: unit,
        value: result,
        formula: {
          text: formulaText,
          substitution: substitutionText,
        },
      },
    };
  }

  function applyResult(result) {
    resultLabel.textContent = result.label;
    resultUnit.textContent = result.unit;
    resultValue.textContent = formatValue(result.value, 2, 4);
    explanation.innerHTML =
      "<p><strong>Fórmula aplicada:</strong></p>" +
      "<p class='math-line'>" + result.formula.text + "</p>" +
      "<p><strong>Sustitución:</strong></p>" +
      "<p class='math-line'>" + result.formula.substitution + "</p>" +
      "<p class='exp-highlight'>Resultado = " + formatValue(result.value, 2, 4) + " " + result.unit + "</p>";
    explanationCard.classList.remove("hidden");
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
        })
        .catch(function () {
          // Keep local result if backend revalidation is not available.
        });
    }, 120);
  }

  function calculate() {
    const payload = buildPayload();
    const local = buildLocalResult(payload);

    if (!local.ok) {
      cancelScheduledRemote();
      if (local.errorMessage) {
        showError(local.errorMessage);
      } else {
        resetResult();
      }
      return;
    }

    applyResult(local.result);
    scheduleRemoteCalculation(payload);
  }

  [inputU, inputI, inputR].forEach(function (input) {
    input.addEventListener("input", calculate);
  });

  modeSelect.addEventListener("change", function () {
    renderShownFormula();
    calculate();
  });

  renderShownFormula();
  calculate();
});
