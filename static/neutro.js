document.addEventListener("DOMContentLoaded", function () {
  const neutroMeta = document.getElementById("neutroMeta");
  const neutroTitle = document.getElementById("neutroTitle");
  const neutroIntro = document.getElementById("neutroIntro");

  const modoTriBtn = document.getElementById("modoTriBtn");
  const modoMonoBtn = document.getElementById("modoMonoBtn");

  const formulaTriBlock = document.getElementById("formulaTriBlock");
  const formulaMonoBlock = document.getElementById("formulaMonoBlock");

  const practiceHelp = document.getElementById("practiceHelp");
  const practiceTri = document.getElementById("practiceTri");
  const practiceMono = document.getElementById("practiceMono");

  const iaInput = document.getElementById("ia");
  const ibInput = document.getElementById("ib");
  const icInput = document.getElementById("ic");
  const ifaseInput = document.getElementById("ifase");

  const iaView1 = document.getElementById("iaView1");
  const iaView2 = document.getElementById("iaView2");
  const ibView1 = document.getElementById("ibView1");
  const ibView2 = document.getElementById("ibView2");
  const icView1 = document.getElementById("icView1");
  const icView2 = document.getElementById("icView2");

  const resultado = document.getElementById("resultadoNeutro");
  const estado = document.getElementById("estadoSistema");
  const detalle = document.getElementById("detalleNeutro");

  const required = [
    neutroMeta,
    neutroTitle,
    neutroIntro,
    modoTriBtn,
    modoMonoBtn,
    formulaTriBlock,
    formulaMonoBlock,
    practiceHelp,
    practiceTri,
    practiceMono,
    iaInput,
    ibInput,
    icInput,
    ifaseInput,
    iaView1,
    iaView2,
    ibView1,
    ibView2,
    icView1,
    icView2,
    resultado,
    estado,
    detalle,
  ];
  if (required.some(function (el) { return !el; })) return;

  let currentMode = "tri";

  function toNum(value) {
    if (!value) return 0;
    return parseFloat(String(value).replace(",", ".")) || 0;
  }

  function fmtA(value, decimals) {
    return value.toLocaleString("es-ES", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }) + " A";
  }

  function fmtShort(value) {
    return value.toLocaleString("es-ES", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    });
  }

  function casiIguales(a, b, tol) {
    return Math.abs(a - b) <= tol;
  }

  function setButtonState(button, active) {
    button.classList.toggle("active", active);
    button.setAttribute("aria-pressed", active ? "true" : "false");
  }

  function setVisible(element, visible) {
    if (!element) return;
    element.hidden = !visible;
    element.classList.toggle("is-hidden", !visible);
  }

  function setMode(mode) {
    currentMode = mode === "mono" ? "mono" : "tri";
    const isTri = currentMode === "tri";

    setButtonState(modoTriBtn, isTri);
    setButtonState(modoMonoBtn, !isTri);

    setVisible(formulaTriBlock, isTri);
    setVisible(formulaMonoBlock, !isTri);
    setVisible(practiceTri, isTri);
    setVisible(practiceMono, !isTri);

    if (isTri) {
      neutroMeta.textContent = "rebt · trifásica";
      neutroTitle.textContent = "Cálculo en sistema trifásico";
      neutroIntro.textContent = "La corriente del neutro es la suma vectorial de las corrientes de fase.";
      practiceHelp.textContent = "Rellena solo Ia, Ib e Ic (A). In se calcula automáticamente.";
    } else {
      neutroMeta.textContent = "rebt · monofásica";
      neutroTitle.textContent = "Cálculo en sistema monofásico";
      neutroIntro.textContent = "En monofásico, la corriente del neutro coincide con la corriente de fase.";
      practiceHelp.textContent = "Rellena solo Ifase (A). In se calcula automáticamente.";
    }

    calcular();
  }

  function displayValue(inputValue, fallback) {
    const raw = String(inputValue || "").trim();
    if (!raw) return fallback;
    const num = toNum(raw);
    if (!Number.isFinite(num)) return fallback;
    return fmtShort(num);
  }

  function refreshViews() {
    const iaTxt = displayValue(iaInput.value, "Ia");
    const ibTxt = displayValue(ibInput.value, "Ib");
    const icTxt = displayValue(icInput.value, "Ic");

    iaView1.textContent = iaTxt;
    iaView2.textContent = iaTxt;
    ibView1.textContent = ibTxt;
    ibView2.textContent = ibTxt;
    icView1.textContent = icTxt;
    icView2.textContent = icTxt;
  }

  function calcularTrifasico() {
    const ia = toNum(iaInput.value);
    const ib = toNum(ibInput.value);
    const ic = toNum(icInput.value);

    refreshViews();

    if (ia <= 0 || ib <= 0 || ic <= 0) {
      resultado.textContent = "0,00 A";
      estado.textContent = "Introduce Ia, Ib e Ic mayores que 0.";
      estado.className = "result-sub";
      detalle.innerHTML = "";
      return;
    }

    const sumaCuadrados = (ia * ia) + (ib * ib) + (ic * ic);
    const sumaProductos = (ia * ib) + (ib * ic) + (ic * ia);
    const radicando = sumaCuadrados - sumaProductos;
    const inValue = Math.sqrt(Math.max(0, radicando));

    resultado.textContent = fmtA(inValue, 2);

    const maxI = Math.max(ia, ib, ic);
    const tol = Math.max(0.01, maxI * 0.01);
    const equilibrado = casiIguales(ia, ib, tol) && casiIguales(ib, ic, tol);

    if (equilibrado) {
      estado.textContent = "Sistema equilibrado: la corriente en el neutro es aproximadamente 0 A.";
      estado.className = "result-sub ok";
    } else {
      estado.textContent = "Sistema desequilibrado: aparece corriente en el neutro.";
      estado.className = "result-sub warn";
    }

    detalle.innerHTML =
      "<p><strong>Sustitución:</strong></p>" +
      "<p><span class='math-iv'>I</span><sub>n</sub> = √((<span class='math-iv'>I</span><sub>a</sub><sup>2</sup> + <span class='math-iv'>I</span><sub>b</sub><sup>2</sup> + <span class='math-iv'>I</span><sub>c</sub><sup>2</sup>) - (<span class='math-iv'>I</span><sub>a</sub>·<span class='math-iv'>I</span><sub>b</sub> + <span class='math-iv'>I</span><sub>b</sub>·<span class='math-iv'>I</span><sub>c</sub> + <span class='math-iv'>I</span><sub>c</sub>·<span class='math-iv'>I</span><sub>a</sub>))</p>" +
      "<p><span class='math-iv'>I</span><sub>n</sub> = √((" +
      ia.toFixed(2) + "<sup>2</sup> + " + ib.toFixed(2) + "<sup>2</sup> + " + ic.toFixed(2) + "<sup>2</sup>) - (" +
      ia.toFixed(2) + "·" + ib.toFixed(2) + " + " +
      ib.toFixed(2) + "·" + ic.toFixed(2) + " + " +
      ic.toFixed(2) + "·" + ia.toFixed(2) +
      "))</p>" +
      "<p><span class='math-iv'>I</span><sub>n</sub> = √((" + sumaCuadrados.toFixed(4) + ") - (" + sumaProductos.toFixed(4) + ")) = √(" + radicando.toFixed(4) + ") = <strong>" + fmtA(inValue, 2) + "</strong></p>";
  }

  function calcularMonofasico() {
    const ifase = toNum(ifaseInput.value);

    if (ifase <= 0) {
      resultado.textContent = "0,00 A";
      estado.textContent = "Introduce I_fase mayor que 0.";
      estado.className = "result-sub";
      detalle.innerHTML = "";
      return;
    }

    resultado.textContent = fmtA(ifase, 2);
    estado.textContent = "Sistema monofásico: I_n = I_fase.";
    estado.className = "result-sub ok";

    detalle.innerHTML =
      "<p><strong>Sustitución:</strong></p>" +
      "<p><span class='math-iv'>I</span><sub>n</sub> = <span class='math-iv'>I</span><sub>fase</sub></p>" +
      "<p><span class='math-iv'>I</span><sub>n</sub> = " + ifase.toFixed(2) + " = <strong>" + fmtA(ifase, 2) + "</strong></p>";
  }

  function calcular() {
    if (currentMode === "mono") {
      calcularMonofasico();
      return;
    }

    calcularTrifasico();
  }

  [iaInput, ibInput, icInput, ifaseInput].forEach(function (input) {
    input.addEventListener("input", calcular);
  });

  modoTriBtn.addEventListener("click", function () {
    setMode("tri");
  });

  modoMonoBtn.addEventListener("click", function () {
    setMode("mono");
  });

  setMode("tri");
});
