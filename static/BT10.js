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
}




//__________________________________________________________________________Card 1 - Viviendas__________________________________

function recalcularPV() {
  // viviendas

  const ksEl = document.getElementById("ks");
  let ks = ksEl ? parseFloat(ksEl.textContent.replace(",", ".")) || 0 : 0;
  const gruposBasicos = document.querySelectorAll("#pvBasicList .pv-term");
  const gruposElevados = document.querySelectorAll("#pvElevatedList .pv-term");

  let Nb = 0;
  let Ne = 0;
  let sumaPotencias = 0;

  gruposBasicos.forEach((grupo) => {
    const cantidadEl = grupo.querySelector(".pv-count");
    const potenciaEl = grupo.querySelector(".pv-power");
    const cantidad = cantidadEl
      ? parseFloat(cantidadEl.textContent.replace(",", ".")) || 0
      : 0;
    const potencia = potenciaEl ? parseFloat(potenciaEl.value) || 0 : 0;

    Nb += cantidad;
    sumaPotencias += cantidad * potencia;
  });

  gruposElevados.forEach((grupo) => {
    const cantidadEl = grupo.querySelector(".pv-count");
    const potenciaEl = grupo.querySelector(".pv-power");
    const cantidad = cantidadEl
      ? parseFloat(cantidadEl.textContent.replace(",", ".")) || 0
      : 0;
    const potencia = potenciaEl ? parseFloat(potenciaEl.value) || 0 : 0;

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

function openEditor(span) {
  if (span.querySelector("input")) return;

  const original = span.textContent.trim();
  const input = document.createElement("input");

  input.type = "number";
  input.value = original || 0;
  input.className = "inline-editor";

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

  const ascSumEl = document.getElementById("ascSum");
  const ascMaxEl = document.getElementById("ascMax");
  const pAscTotalEl = document.getElementById("pAscTotal");


  function recalcAsc() {
    // ascensores
    const inputs = document.querySelectorAll(".asc-input");

    let sum = 0;
    let max = 0;

    for (let i = 0; i < inputs.length; i++) {
      let v = parseFloat(inputs[i].value);
      if (isNaN(v)) v = 0;
      sum += v;
      if (v > max) max = v;
    }

    // suma menos el mayor
    const base = sum - max;
    // mayor al 130%
    const totalKW = base + max * 1.3;
    const totalW = totalKW * 1000;

    ascSumEl.textContent = format2(sum);
    ascMaxEl.textContent = format2(max);
    pAscTotalEl.textContent = format2(totalW);
  }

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
    let valor = parseFloat(powers[i].value);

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
    const area = parseFloat(input.value) || 0;
    const coef = parseFloat(coefs[i].value) || 0;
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

    const area = parseFloat(areaEl?.value) || 0;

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

    const area = parseFloat(areaInput?.value) || 0;
    const k = parseFloat(select?.value) || 0;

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
  // respetar minimo
  const result = Math.max(total, min);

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
  const plazas = parseFloat(document.getElementById("vePlazas")?.value) || 0;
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









