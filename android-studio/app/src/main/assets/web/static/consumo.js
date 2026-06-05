document.addEventListener("DOMContentLoaded", function () {
  const Pinput = document.getElementById("potencia");
  const unidadP = document.getElementById("unidadPotencia");
  const Tinput = document.getElementById("tiempo");
  const unidadT = document.getElementById("unidadTiempo");
  const precioInput = document.getElementById("precio");

  const formulaUsada = document.getElementById("formulaUsadaConsumo");
  const resultadoE = document.getElementById("resultadoEnergia");
  const resultadoC = document.getElementById("resultadoCoste");
  const explicacion = document.getElementById("explicacionEnergia");
  const cardExplicacion = document.getElementById("cardExplicacion");

  const required = [
    Pinput, unidadP, Tinput, unidadT, precioInput,
    formulaUsada, resultadoE, resultadoC, explicacion, cardExplicacion,
  ];
  if (required.some(function (el) { return !el; })) return;

  const ENGINE_URL = "/api/v1/engines/consumo/run";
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

  function toNum(value) {
    if (!value) return 0;
    return parseFloat(String(value).replace(",", ".")) || 0;
  }

  function fmt(value, minD, maxD) {
    return (Number(value) || 0).toLocaleString("es-ES", {
      minimumFractionDigits: minD,
      maximumFractionDigits: maxD,
    });
  }

  function formatearEnergia(kWh) {
    const energiaWh = kWh * 1000;
    if (energiaWh >= 1000) return fmt(energiaWh / 1000, 0, 2) + " kWh";
    return fmt(energiaWh, 0, 2) + " Wh";
  }

  function formatearCoste(value) {
    return fmt(value, 2, 2) + " €";
  }

  function actualizarFormulaVisual() {
    const pUnit = unidadP.value;
    const tUnit = unidadT.value;
    formulaUsada.innerHTML =
      '<span class="formula-prefix">Energía consumida</span>' +
      '<div class="math-line"><span class="math-label">E =</span><span class="formula-equation">P · t</span></div>' +
      '<span class="formula-prefix">con P en ' + pUnit + ' y t en ' + tUnit + '</span>';
  }

  function buildPayload() {
    return {
      power_value: toNum(Pinput.value),
      power_unit: unidadP.value,
      time_value: toNum(Tinput.value),
      time_unit: unidadT.value,
      price_per_kwh: toNum(precioInput.value),
    };
  }

  function buildLocalResult(payload) {
    if (!(payload.power_value > 0) || !(payload.time_value > 0)) {
      return { ok: false };
    }

    const powerKw = payload.power_unit === "W" ? payload.power_value / 1000 : payload.power_value;
    const timeHours = payload.time_unit === "min" ? payload.time_value / 60 : payload.time_value;

    const energyDay = powerKw * timeHours;
    const energyMonth = energyDay * 30;
    const energyYear = energyDay * 365;

    const costEnabled = payload.price_per_kwh > 0;
    const costDay = costEnabled ? energyDay * payload.price_per_kwh : 0;
    const costMonth = costEnabled ? energyMonth * payload.price_per_kwh : 0;
    const costYear = costEnabled ? energyYear * payload.price_per_kwh : 0;

    return {
      ok: true,
      result: {
        mode: "consumo",
        status: "ok",
        headline: "Consumo calculado",
        formula: {
          text: "E = P · t",
          conversion: "P = " + powerKw.toFixed(3) + " kW, t = " + timeHours.toFixed(3) + " h",
          substitution: "E = " + powerKw.toFixed(3) + " · " + timeHours.toFixed(3),
        },
        inputs: {
          power_value: payload.power_value,
          power_unit: payload.power_unit,
          time_value: payload.time_value,
          time_unit: payload.time_unit,
          price_per_kwh: payload.price_per_kwh,
          power_kw: powerKw,
          time_hours: timeHours,
        },
        energy: {
          day_kwh: energyDay,
          month_kwh: energyMonth,
          year_kwh: energyYear,
        },
        cost: {
          enabled: costEnabled,
          day_eur: costDay,
          month_eur: costMonth,
          year_eur: costYear,
        },
      },
    };
  }

  function applyResult(result) {
    resultadoE.innerHTML =
      "Día: " + formatearEnergia(result.energy.day_kwh) + "<br>" +
      "Mes: " + formatearEnergia(result.energy.month_kwh) + "<br>" +
      "Año: " + formatearEnergia(result.energy.year_kwh);

    resultadoC.innerHTML = result.cost.enabled
      ? "Día: " + formatearCoste(result.cost.day_eur) + "<br>" +
        "Mes: " + formatearCoste(result.cost.month_eur) + "<br>" +
        "Año: " + formatearCoste(result.cost.year_eur)
      : "0";

    explicacion.innerHTML =
      "<p><strong>Fórmula:</strong> " + result.formula.text + "</p>" +
      "<p><strong>Conversión:</strong> " + result.formula.conversion + "</p>" +
      "<p><strong>Sustitución:</strong> " + result.formula.substitution + "</p>" +
      "<p class='exp-highlight'>E_día = " + formatearEnergia(result.energy.day_kwh) + "</p>" +
      "<p>E_mes = E_día · 30 = " + formatearEnergia(result.energy.month_kwh) + "</p>" +
      "<p>E_año = E_día · 365 = " + formatearEnergia(result.energy.year_kwh) + "</p>" +
      (result.cost.enabled
        ? "<p><strong>Coste:</strong> C = E · precio</p>" +
          "<ul>" +
          "<li>Día: " + result.energy.day_kwh.toFixed(3) + " · " + result.inputs.price_per_kwh + " = " + formatearCoste(result.cost.day_eur) + "</li>" +
          "<li>Mes: " + result.energy.month_kwh.toFixed(3) + " · " + result.inputs.price_per_kwh + " = " + formatearCoste(result.cost.month_eur) + "</li>" +
          "<li>Año: " + result.energy.year_kwh.toFixed(3) + " · " + result.inputs.price_per_kwh + " = " + formatearCoste(result.cost.year_eur) + "</li>" +
          "</ul>"
        : "");

    cardExplicacion.classList.remove("hidden");
  }

  function clearResult() {
    resultadoE.textContent = "0";
    resultadoC.textContent = "0";
    explicacion.innerHTML = "";
    cardExplicacion.classList.add("hidden");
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

  [Pinput, Tinput, precioInput].forEach(function (el) {
    el.addEventListener("input", calcular);
  });

  [unidadP, unidadT].forEach(function (el) {
    el.addEventListener("change", function () {
      actualizarFormulaVisual();
      calcular();
    });
  });

  actualizarFormulaVisual();
  calcular();
});
