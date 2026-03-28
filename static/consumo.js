document.addEventListener("DOMContentLoaded", function () {
  const Pinput = document.getElementById("potencia");
  const unidadP = document.getElementById("unidadPotencia");
  const Tinput = document.getElementById("tiempo");
  const unidadT = document.getElementById("unidadTiempo");
  const precioInput = document.getElementById("precio");

  const resultadoE = document.getElementById("resultadoEnergia");
  const resultadoC = document.getElementById("resultadoCoste");
  const explicacion = document.getElementById("explicacionEnergia");



    // Funciones auxiliares...
  function toNum(v) {
    if (!v) return 0;
    return parseFloat(String(v).replace(",", ".")) || 0;
  }

  function formatearEnergia(kWh) {
    const energiaWh = kWh * 1000;
    if (energiaWh >= 1000) {
      return (energiaWh / 1000).toLocaleString("es-ES", {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
      }) + " kWh";
    }
    return energiaWh.toLocaleString("es-ES", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }) + " Wh";
  }



  // Función principal 

  function calcular() {
    let P = toNum(Pinput.value);
    let t = toNum(Tinput.value);
    const precio = toNum(precioInput.value);

    if (P === 0 || t === 0) {
      resultadoE.innerHTML = "0";
      resultadoC.innerHTML = "0";
      explicacion.innerHTML = "";
      return;
    }

// Convertir a kW y horas
    if (unidadP.value === "W") P = P / 1000;
    if (unidadT.value === "min") t = t / 60;

    const energiaDia = P * t;
    const energiaMes = energiaDia * 30;
    const energiaAnual = energiaDia * 365;

    const costeDia = energiaDia * precio;
    const costeMes = energiaMes * precio;
    const costeAnual = energiaAnual * precio;

    resultadoE.innerHTML =
      "Día: " + formatearEnergia(energiaDia) + "<br>" +
      "Mes: " + formatearEnergia(energiaMes) + "<br>" +
      "Año: " + formatearEnergia(energiaAnual);

    resultadoC.innerHTML = precio > 0
      ? "Día: " + costeDia.toFixed(2) + " &euro;<br>" +
        "Mes: " + costeMes.toFixed(2) + " &euro;<br>" +
        "Año: " + costeAnual.toFixed(2) + " &euro;"
      : "0";
    
    
    // Explicación

    explicacion.innerHTML =
      "<p><strong>1) Conversión de unidades</strong></p>" +
      "<ul>" +
      "<li>Potencia convertida a kW = " + P.toFixed(3) + " kW</li>" +
      "<li>Tiempo convertido a horas = " + t.toFixed(3) + " h/día</li>" +
      "</ul>" +
      "<p><strong>2) Cálculo de energía diaria</strong></p>" +
      "<p>Fórmula: E = P &middot; t</p>" +
      "<p>Sustitución: E = " + P.toFixed(3) + " &middot; " + t.toFixed(3) + "</p>" +
      "<p class='exp-highlight'>Energía diaria = " + formatearEnergia(energiaDia) + "</p>" +
      "<p><strong>3) Energía mensual</strong></p>" +
      "<p>E_mes = E_día &middot; 30</p>" +
      "<p>" + formatearEnergia(energiaDia) + " &middot; 30 = " + formatearEnergia(energiaMes) + "</p>" +
      "<p><strong>4) Energía anual</strong></p>" +
      "<p>E_año = E_día &middot; 365</p>" +
      "<p>" + formatearEnergia(energiaDia) + " &middot; 365 = " + formatearEnergia(energiaAnual) + "</p>" +
      (precio > 0
        ? "<p><strong>5) Cálculo del coste</strong></p>" +
          "<p>Coste = Energía (kWh) &middot; Precio del kWh</p>" +
          "<ul>" +
          "<li>Día: " + energiaDia.toFixed(3) + " &middot; " + precio + " = " + costeDia.toFixed(2) + " &euro;</li>" +
          "<li>Mes: " + energiaMes.toFixed(3) + " &middot; " + precio + " = " + costeMes.toFixed(2) + " &euro;</li>" +
          "<li>Año: " + energiaAnual.toFixed(3) + " &middot; " + precio + " = " + costeAnual.toFixed(2) + " &euro;</li>" +
          "</ul>"
        : "");
  }
  
// Eventos
  [Pinput, Tinput, precioInput].forEach(function (el) { el.addEventListener("input", calcular); });
  [unidadP, unidadT].forEach(function (el) { el.addEventListener("change", calcular); });



  calcular();
});

