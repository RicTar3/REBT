document.addEventListener("DOMContentLoaded", function () {
  const Pinput = document.getElementById("intP");
  const Iinput = document.getElementById("intI");
  const Uinput = document.getElementById("intU");
  const sistema = document.getElementById("sistema");
  const modoCalculo = document.getElementById("modoCalculo");
  const formulaMostrada = document.getElementById("formulaMostrada");
  const resultado = document.getElementById("resultadoI");
  const explicacion = document.getElementById("explicacionI");
  const cardExplicacion = document.getElementById("cardExplicacion");
  const resultadoLabel = document.getElementById("resultadoLabel");
  const resultadoUnidad = document.getElementById("resultadoUnidad");

  const cosInput = document.getElementById("cosphi");
  const etaInput = document.getElementById("rendimiento");
  const incluirEta = document.getElementById("incluirEta");

  const tipoCarga = document.getElementById("tipoCarga");
  const metodoInstalacion = document.getElementById("metodoInstalacion");
  const agrupamientoInput = document.getElementById("agrupamiento");

  const toggleOtrosBtn = document.getElementById("toggleOtrosBtn");
  const bloqueOtros = document.getElementById("bloqueOtros");

  const practiceLeft = document.getElementById("practiceLeft");
  const practiceFraction = document.getElementById("practiceFraction");
  const practiceNum = document.getElementById("practiceNum");
  const practiceDen = document.getElementById("practiceDen");
  const practiceProduct = document.getElementById("practiceProduct");

  const termP = document.getElementById("termP");
  const termI = document.getElementById("termI");
  const termU = document.getElementById("termU");
  const termCos = document.getElementById("campoCos");
  const termEta = document.getElementById("termEta");
  const termSqrt3 = document.getElementById("termSqrt3");

  const required = [
    Pinput, Iinput, Uinput, sistema, modoCalculo, formulaMostrada, resultado, explicacion, cardExplicacion,
    resultadoLabel, resultadoUnidad, cosInput, etaInput, incluirEta, tipoCarga, metodoInstalacion,
    agrupamientoInput, practiceLeft, practiceFraction, practiceNum, practiceDen,
    practiceProduct, termP, termI, termU, termCos, termEta, termSqrt3,
  ];
  if (required.some(function (el) { return !el; })) return;

  const examMode = new URLSearchParams(window.location.search).get("exam") === "1";
  const examIntensityKey = "rebt_exam_total_intensidad";
  const ENGINE_URL = "/api/v1/engines/intensidad/run";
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

  function setExamIntensity(value) {
    if (!examMode) return;
    try {
      if (value === null || value === undefined || value === "") {
        window.localStorage.removeItem(examIntensityKey);
      } else {
        window.localStorage.setItem(examIntensityKey, String(value));
      }
    } catch (_err) {
      // ignore
    }
  }

  function toNumber(value) {
    if (!value) return 0;
    return parseFloat(String(value).replace(",", ".")) || 0;
  }

  function toPositiveOrDefault(value, defaultValue) {
    if (!(value > 0)) return defaultValue;
    return value;
  }

  function usaOtrosParametros() {
    return !!(bloqueOtros && !bloqueOtros.classList.contains("hidden"));
  }

  function tipoCargaEfectiva() {
    return usaOtrosParametros() ? tipoCarga.value : "resistiva";
  }

  function usaEta() {
    return tipoCargaEfectiva() !== "resistiva" && incluirEta.checked;
  }

  function obtenerFactorAgrupamiento(n) {
    if (n <= 1) return 1;
    if (n === 2) return 0.8;
    if (n === 3) return 0.7;
    if (n <= 6) return 0.65;
    return 0.6;
  }

  function obtenerFactoresInstalacion() {
    if (!usaOtrosParametros()) return { usado: false, Fm: 1, Fa: 1, K: 1 };
    const factoresMetodo = { A: 0.9, B: 1, C: 1.15 };
    const Fm = factoresMetodo[metodoInstalacion.value] || 1;
    const agrup = parseInt(agrupamientoInput.value, 10) || 1;
    const Fa = obtenerFactorAgrupamiento(agrup);
    return { usado: true, Fm: Fm, Fa: Fa, K: Fm * Fa };
  }

  function crearDot() {
    const dot = document.createElement("span");
    dot.className = "practice-dot";
    dot.textContent = "\u00b7";
    return dot;
  }

  function vaciarNodo(node) {
    while (node.firstChild) node.removeChild(node.firstChild);
  }

  function actualizarEstadoOtros() {
    const activo = usaOtrosParametros();
    [metodoInstalacion, agrupamientoInput, tipoCarga].forEach(function (el) {
      el.disabled = !activo;
      el.classList.toggle("input-disabled", !activo);
    });
  }

  function actualizarEstadoEta() {
    const activo = usaEta();
    incluirEta.disabled = tipoCargaEfectiva() === "resistiva";
    etaInput.disabled = !activo;
    etaInput.classList.toggle("input-disabled", !activo);
  }

  function ajustarFracciones() {
    document.querySelectorAll(".formula-frac, .practice-frac").forEach(function (frac) {
      const num = frac.querySelector(".num");
      const den = frac.querySelector(".den");
      if (!num || !den) return;
      num.style.minWidth = "0";
      den.style.minWidth = "0";
      const ancho = Math.max(num.scrollWidth, den.scrollWidth);
      num.style.minWidth = ancho + "px";
      den.style.minWidth = ancho + "px";
    });
  }

  function renderFormulaPractica() {
    const esIntensidad = modoCalculo.value === "intensidad";
    const esTri = sistema.value === "tri";
    const incluirRend = usaEta();
    const esPotenciaTri = !esIntensidad && esTri;

    vaciarNodo(practiceNum);
    vaciarNodo(practiceDen);
    vaciarNodo(practiceProduct);
    practiceProduct.classList.toggle("compact-tri-power", esPotenciaTri);

    if (esIntensidad) {
      practiceLeft.textContent = "I =";
      practiceFraction.classList.remove("hidden");
      practiceProduct.classList.add("hidden");

      practiceNum.appendChild(termP);
      if (esTri) {
        practiceDen.appendChild(termSqrt3);
        practiceDen.appendChild(crearDot());
      }
      practiceDen.appendChild(termU);
      practiceDen.appendChild(crearDot());
      practiceDen.appendChild(termCos);
      if (incluirRend) {
        practiceDen.appendChild(crearDot());
        practiceDen.appendChild(termEta);
      }
    } else {
      practiceLeft.textContent = "P =";
      practiceFraction.classList.add("hidden");
      practiceProduct.classList.remove("hidden");

      if (esTri) {
        practiceProduct.appendChild(termSqrt3);
        practiceProduct.appendChild(crearDot());
      }
      practiceProduct.appendChild(termU);
      practiceProduct.appendChild(crearDot());
      practiceProduct.appendChild(termI);
      practiceProduct.appendChild(crearDot());
      practiceProduct.appendChild(termCos);
      if (incluirRend) {
        practiceProduct.appendChild(crearDot());
        practiceProduct.appendChild(termEta);
      }
    }
  }

  function actualizarFormulaVisual() {
    const prefijo = sistema.value === "mono" ? "Monofásico:" : "Trifásico:";
    const terminos = usaEta() ? " · cosφ · η" : " · cosφ";

    if (modoCalculo.value === "intensidad") {
      resultadoLabel.textContent = "Intensidad";
      resultadoUnidad.textContent = "A";
      if (sistema.value === "mono") {
        formulaMostrada.innerHTML =
          '<span class="formula-prefix">' + prefijo + "</span>" +
          '<span class="formula-equation">I = </span>' +
          '<span class="formula-frac"><span class="num">P</span><span class="den">U' + terminos + "</span></span>";
      } else {
        formulaMostrada.innerHTML =
          '<span class="formula-prefix">' + prefijo + "</span>" +
          '<span class="formula-equation">I = </span>' +
          '<span class="formula-frac"><span class="num">P</span><span class="den">√3 · U' + terminos + "</span></span>";
      }
    } else {
      resultadoLabel.textContent = "Potencia";
      resultadoUnidad.textContent = "W";
      if (sistema.value === "mono") {
        formulaMostrada.innerHTML =
          '<span class="formula-prefix">' + prefijo + "</span>" +
          '<span class="formula-equation">P = U · I' + terminos + "</span>";
      } else {
        formulaMostrada.innerHTML =
          '<span class="formula-prefix">' + prefijo + "</span>" +
          '<span class="formula-equation">P = √3 · U · I' + terminos + "</span>";
      }
    }

    renderFormulaPractica();
    ajustarFracciones();
  }

  function buildPayload() {
    return {
      mode: modoCalculo.value,
      system: sistema.value,
      power_w: toNumber(Pinput.value),
      current_a: toNumber(Iinput.value),
      voltage_v: toNumber(Uinput.value),
      cos_phi: toNumber(cosInput.value),
      efficiency: toNumber(etaInput.value),
      include_efficiency: !!incluirEta.checked,
      advanced_enabled: usaOtrosParametros(),
      load_type: tipoCarga.value,
      installation_method: metodoInstalacion.value,
      grouping: parseInt(agrupamientoInput.value, 10) || 1,
    };
  }

  function resolveNormalizedPayload(payload) {
    const advancedEnabled = !!payload.advanced_enabled;
    const loadType = advancedEnabled ? payload.load_type : "resistiva";
    const includeEfficiency = advancedEnabled && loadType !== "resistiva" && !!payload.include_efficiency;
    const cosPhi = toPositiveOrDefault(payload.cos_phi, 1);
    const efficiency = includeEfficiency ? toPositiveOrDefault(payload.efficiency, 0.9) : 1;
    const methodFactor = advancedEnabled
      ? ({ A: 0.9, B: 1, C: 1.15 }[payload.installation_method] || 1)
      : 1;
    const grouping = advancedEnabled ? (parseInt(payload.grouping, 10) || 1) : 1;
    const groupingFactor = advancedEnabled ? obtenerFactorAgrupamiento(grouping) : 1;

    return {
      mode: payload.mode,
      system: payload.system,
      power_w: payload.power_w,
      current_a: payload.current_a,
      voltage_v: payload.voltage_v,
      cos_phi: cosPhi,
      efficiency: efficiency,
      include_efficiency: includeEfficiency,
      advanced_enabled: advancedEnabled,
      load_type: loadType,
      installation_method: advancedEnabled ? payload.installation_method : "B",
      grouping: grouping,
      method_factor: methodFactor,
      grouping_factor: groupingFactor,
      combined_factor: advancedEnabled ? methodFactor * groupingFactor : 1,
      phase_factor: payload.system === "tri" ? Math.sqrt(3) : 1,
      phase_label: payload.system === "tri" ? "1,73" : "",
    };
  }

  function buildFormulaParts(resolved) {
    const factorSuffix =
      resolved.advanced_enabled
        ? (resolved.mode === "intensidad" ? " / (Fm · Fa)" : " · Fm · Fa")
        : "";

    let text = "";
    let substitution = "";

    if (resolved.mode === "intensidad") {
      if (resolved.system === "mono") {
        text = "I = P / (U · cosφ" + (resolved.include_efficiency ? " · η" : "") + ")";
        substitution =
          "I = " +
          resolved.power_w +
          " / (" +
          resolved.voltage_v +
          " · " +
          resolved.cos_phi;
        if (resolved.include_efficiency) {
          substitution += " · " + resolved.efficiency;
        }
        substitution += ")";
      } else {
        text = "I = P / (√3 · U · cosφ" + (resolved.include_efficiency ? " · η" : "") + ")";
        substitution =
          "I = " +
          resolved.power_w +
          " / (" +
          resolved.phase_label +
          " · " +
          resolved.voltage_v +
          " · " +
          resolved.cos_phi;
        if (resolved.include_efficiency) {
          substitution += " · " + resolved.efficiency;
        }
        substitution += ")";
      }
    } else if (resolved.system === "mono") {
      text = "P = U · I · cosφ" + (resolved.include_efficiency ? " · η" : "");
      substitution =
        "P = " +
        resolved.voltage_v +
        " · " +
        resolved.current_a +
        " · " +
        resolved.cos_phi;
      if (resolved.include_efficiency) {
        substitution += " · " + resolved.efficiency;
      }
    } else {
      text = "P = √3 · U · I · cosφ" + (resolved.include_efficiency ? " · η" : "");
      substitution =
        "P = " +
        resolved.phase_label +
        " · " +
        resolved.voltage_v +
        " · " +
        resolved.current_a +
        " · " +
        resolved.cos_phi;
      if (resolved.include_efficiency) {
        substitution += " · " + resolved.efficiency;
      }
    }

    if (resolved.advanced_enabled) {
      substitution += resolved.mode === "intensidad"
        ? " / (" + resolved.method_factor + " · " + resolved.grouping_factor + ")"
        : " · " + resolved.method_factor + " · " + resolved.grouping_factor;
    }

    return {
      text: text + factorSuffix,
      substitution: substitution,
    };
  }

  function buildLocalResult(payload) {
    if (!(payload.voltage_v > 0)) {
      return { ok: false };
    }

    if (payload.mode === "intensidad" && !(payload.power_w > 0)) {
      return { ok: false };
    }

    if (payload.mode === "potencia" && !(payload.current_a > 0)) {
      return { ok: false };
    }

    const resolved = resolveNormalizedPayload(payload);
    const denominator =
      resolved.phase_factor *
      resolved.voltage_v *
      resolved.cos_phi *
      resolved.efficiency;

    let value = 0;
    let label = "";
    let unit = "";
    let headline = "";

    if (resolved.mode === "intensidad") {
      value = resolved.power_w / denominator;
      if (resolved.advanced_enabled) {
        value = value / resolved.combined_factor;
      }
      label = "Intensidad";
      unit = "A";
      headline = "Intensidad calculada";
    } else {
      value = denominator * resolved.current_a;
      if (resolved.advanced_enabled) {
        value = value * resolved.combined_factor;
      }
      label = "Potencia";
      unit = "W";
      headline = "Potencia calculada";
    }

    return {
      ok: true,
      result: {
        mode: resolved.mode,
        system: resolved.system,
        status: "ok",
        headline: headline,
        label: label,
        unit: unit,
        value: value,
        formula: buildFormulaParts(resolved),
        factors: {
          advanced_enabled: resolved.advanced_enabled,
          installation_method: resolved.installation_method,
          grouping: resolved.grouping,
          method_factor: resolved.method_factor,
          grouping_factor: resolved.grouping_factor,
          combined_factor: resolved.combined_factor,
          label: resolved.advanced_enabled
            ? "Fm = " + resolved.method_factor + " ; Fa = " + resolved.grouping_factor
            : "No aplicados",
        },
        inputs: {
          power_w: resolved.power_w,
          current_a: resolved.current_a,
          voltage_v: resolved.voltage_v,
          cos_phi: resolved.cos_phi,
          efficiency: resolved.efficiency,
          include_efficiency: resolved.include_efficiency,
          load_type: resolved.load_type,
        },
      },
    };
  }

  function renderExplanation(resultData) {
    explicacion.innerHTML =
      "<p><strong>Fórmula aplicada:</strong></p>" +
      '<p class="math-line">' + resultData.formula.text + "</p>" +
      "<p><strong>Sustitución:</strong></p>" +
      '<p class="math-line">' + resultData.formula.substitution + "</p>" +
      "<p><strong>Otros parámetros:</strong></p>" +
      '<p class="math-line">' + resultData.factors.label + "</p>" +
      '<p class="result-highlight">Resultado = ' +
      resultData.value.toFixed(2) +
      " " +
      resultData.unit +
      "</p>";
    cardExplicacion.classList.remove("hidden");
  }

  function applyResult(resultData) {
    resultadoLabel.textContent = resultData.label;
    resultadoUnidad.textContent = resultData.unit;
    resultado.textContent = resultData.value.toFixed(2);
    renderExplanation(resultData);

    if (resultData.mode === "intensidad") {
      setExamIntensity(
        resultData.value.toLocaleString("es-ES", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })
      );
    } else {
      setExamIntensity(null);
    }
  }

  function clearResult() {
    resultado.textContent = "0";
    explicacion.innerHTML = "";
    cardExplicacion.classList.add("hidden");
    setExamIntensity(null);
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
    if (engineDebounceId) {
      window.clearTimeout(engineDebounceId);
    }

    engineDebounceId = window.setTimeout(function () {
      fetchJson(ENGINE_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      })
        .then(function (engineResponse) {
          if (requestId !== engineRequestSeq) return;
          if (!engineResponse || !engineResponse.ok || !engineResponse.result) return;
          applyResult(engineResponse.result);
        })
        .catch(function () {
          // Keep local result if backend revalidation is not available.
        });
    }, 150);
  }

  function calcular() {
    const payload = buildPayload();
    const local = buildLocalResult(payload);

    if (!local.ok) {
      cancelScheduledRemote();
      clearResult();
      return;
    }

    applyResult(local.result);
    scheduleRemoteCalculation(payload);
  }

  if (toggleOtrosBtn && bloqueOtros) {
    toggleOtrosBtn.addEventListener("click", function () {
      bloqueOtros.classList.toggle("hidden");
      actualizarEstadoOtros();
      actualizarEstadoEta();
      actualizarFormulaVisual();
      calcular();
    });
  }

  cosInput.addEventListener("focus", function () {
    this.placeholder = "";
  });

  cosInput.addEventListener("blur", function () {
    if (!this.value) this.placeholder = "1";
  });

  [Pinput, Iinput, Uinput, cosInput, etaInput, agrupamientoInput].forEach(function (el) {
    el.addEventListener("input", function () {
      calcular();
    });
  });

  [incluirEta, sistema, tipoCarga, modoCalculo, metodoInstalacion].forEach(function (el) {
    el.addEventListener("change", function () {
      actualizarEstadoOtros();
      actualizarEstadoEta();
      actualizarFormulaVisual();
      calcular();
    });
  });

  actualizarEstadoOtros();
  actualizarEstadoEta();
  actualizarFormulaVisual();
  calcular();
  window.addEventListener("resize", ajustarFracciones);
});
