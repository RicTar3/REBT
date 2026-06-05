document.addEventListener("DOMContentLoaded", function () {
  const params = new URLSearchParams(window.location.search);
  const examMode = params.get("exam") === "1";
  if (!examMode) return;
  const currentStep = resolveExamStep(window.location.pathname);
  if (!currentStep) return;
  const offlineMode = isOfflinePath(window.location.pathname);

  const storageKeys = {
    prevision: "rebt_exam_total_prevision_carga",
    intensidad: "rebt_exam_total_intensidad",
    seccion: "rebt_exam_total_seccion",
    fusible: "rebt_exam_total_fusible",
    diametro: "rebt_exam_diametro_tubo",
  };

  const nextMap = {
    BT10: { href: buildExamHref("Intensidad", { exam: 1 }, offlineMode), label: "Siguiente: Intensidad" },
    Intensidad: { href: buildExamHref("Seccion", { exam: 1 }, offlineMode), label: "Siguiente: Sección" },
    Seccion: { href: buildExamHref("Fusible", { exam: 1 }, offlineMode), label: "Siguiente: Fusible" },
    Fusible: { href: buildExamHref("Examen", { done: 1 }, offlineMode), label: "Finalizar examen" },
  };

  const prevMap = {
    BT10: { href: buildExamHref("Examen", null, offlineMode), label: "Anterior" },
    Intensidad: { href: buildExamHref("BT10", { exam: 1 }, offlineMode), label: "Anterior" },
    Seccion: { href: buildExamHref("Intensidad", { exam: 1 }, offlineMode), label: "Anterior" },
    Fusible: { href: buildExamHref("Seccion", { exam: 1 }, offlineMode), label: "Anterior" },
  };

  const stageMap = {
    BT10: 1,
    Intensidad: 2,
    Seccion: 3,
    Fusible: 4,
  };

  const next = nextMap[currentStep];
  const prev = prevMap[currentStep];
  const stage = stageMap[currentStep] || 0;
  if (!next) return;

  if (currentStep === "BT10") {
    safeRemove(storageKeys.intensidad);
    safeRemove(storageKeys.seccion);
    safeRemove(storageKeys.fusible);
    safeRemove(storageKeys.diametro);
  }

  const wrap = document.createElement("div");
  wrap.className = "exam-next-actions";

  const nextBtn = document.createElement("a");
  nextBtn.href = next.href;
  nextBtn.textContent = next.label;
  nextBtn.className = "exam-next-btn";

  if (prev) {
    const prevBtn = document.createElement("a");
    prevBtn.href = prev.href;
    prevBtn.textContent = prev.label;
    prevBtn.className = "exam-next-btn";
    wrap.appendChild(prevBtn);
  }

  wrap.appendChild(nextBtn);

  const iconBtn = document.createElement("button");
  iconBtn.type = "button";
  iconBtn.className = "exam-next-btn exam-next-btn-icon";
  iconBtn.setAttribute("aria-label", "Mostrar resumen del examen");
  iconBtn.title = "Mostrar resumen del examen";
  iconBtn.setAttribute("aria-expanded", "false");
  iconBtn.setAttribute("aria-controls", "examSummaryPopover");
  for (let i = 0; i < 3; i += 1) {
    const line = document.createElement("span");
    line.className = "exam-next-icon-line";
    iconBtn.appendChild(line);
  }
  wrap.appendChild(iconBtn);

  const summaryPanel = document.createElement("div");
  summaryPanel.id = "examSummaryPopover";
  summaryPanel.className = "exam-summary-popover";
  summaryPanel.setAttribute("hidden", "");
  summaryPanel.setAttribute("role", "dialog");
  summaryPanel.setAttribute("aria-label", "Resumen del examen");

  const summaryTitle = document.createElement("p");
  summaryTitle.className = "exam-summary-title";
  summaryTitle.textContent = "Resumen del examen";
  summaryPanel.appendChild(summaryTitle);

  const summaryList = document.createElement("ul");
  summaryList.className = "exam-summary-list";

  const entries = [
    { key: "prevision", label: "Total previsión de carga", minStage: 1, suffix: "W" },
    { key: "intensidad", label: "Total cálculo de intensidad", minStage: 2, suffix: "A" },
    { key: "seccion", label: "Total cálculo de sección", minStage: 3, suffix: "mm²" },
    { key: "fusible", label: "Total cálculo de fusible", minStage: 4, suffix: "A" },
    { key: "diametro", label: "Diámetro de tubo", minStage: 4, suffix: "mm" },
  ];

  function renderSummary() {
    summaryList.innerHTML = "";
    entries.forEach(function (entry) {
      if (stage < entry.minStage) return;

      const li = document.createElement("li");
      li.className = "exam-summary-item";

      const value = readSummaryValue(storageKeys[entry.key], entry.suffix);
      li.innerHTML =
        '<span class="exam-summary-label">' +
        entry.label +
        ':</span> <strong class="exam-summary-value">' +
        value +
        "</strong>";

      summaryList.appendChild(li);
    });
  }

  summaryPanel.appendChild(summaryList);
  wrap.appendChild(summaryPanel);

  document.body.appendChild(wrap);
  enableFloatingDrag(wrap);

  iconBtn.addEventListener("click", function (e) {
    e.stopPropagation();
    const isOpen = !summaryPanel.hasAttribute("hidden");
    if (isOpen) {
      summaryPanel.setAttribute("hidden", "");
      iconBtn.setAttribute("aria-expanded", "false");
    } else {
      renderSummary();
      summaryPanel.removeAttribute("hidden");
      iconBtn.setAttribute("aria-expanded", "true");
    }
  });

  document.addEventListener("click", function (e) {
    if (summaryPanel.hasAttribute("hidden")) return;
    if (wrap.contains(e.target)) return;
    summaryPanel.setAttribute("hidden", "");
    iconBtn.setAttribute("aria-expanded", "false");
  });
});

function readSummaryValue(key, fallbackUnit) {
  const raw = safeRead(key);
  if (!raw) return "-";
  const txt = String(raw).trim();
  if (!txt) return "-";

  if (fallbackUnit && !/[a-zA-Z²°]/.test(txt)) {
    return txt + " " + fallbackUnit;
  }
  return txt;
}

function isOfflinePath(pathname) {
  return /\.html$/i.test(String(pathname || "").split("/").pop() || "");
}

function resolveExamStep(pathname) {
  const path = String(pathname || "");
  if (/\/BT10(?:\.html)?\/?$/i.test(path)) return "BT10";
  if (/\/Intensidad(?:\.html)?\/?$/i.test(path)) return "Intensidad";
  if (/\/Seccion(?:\.html)?\/?$/i.test(path)) return "Seccion";
  if (/\/Fusible(?:\.html)?\/?$/i.test(path)) return "Fusible";
  return "";
}

function buildExamHref(step, query, offlineMode) {
  const base = offlineMode ? step + ".html" : "/" + step;
  if (!query) return base;
  const params = new URLSearchParams(query);
  const qs = params.toString();
  return qs ? base + "?" + qs : base;
}

function safeRead(key) {
  try {
    return window.localStorage.getItem(key);
  } catch (err) {
    return null;
  }
}

function safeRemove(key) {
  try {
    window.localStorage.removeItem(key);
  } catch (err) {
    // ignore
  }
}

function enableFloatingDrag(container) {
  if (!container || typeof container.addEventListener !== "function") return;

  let pointerActive = false;
  let pointerId = null;
  let startX = 0;
  let startY = 0;
  let baseLeft = 0;
  let baseTop = 0;
  let didDrag = false;
  let suppressClick = false;

  const DRAG_THRESHOLD = 6;

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function onPointerDown(e) {
    if (e.pointerType === "mouse" && e.button !== 0) return;

    const rect = container.getBoundingClientRect();
    pointerActive = true;
    pointerId = e.pointerId;
    startX = e.clientX;
    startY = e.clientY;
    baseLeft = rect.left;
    baseTop = rect.top;
    didDrag = false;

    if (container.setPointerCapture) {
      container.setPointerCapture(pointerId);
    }
  }

  function onPointerMove(e) {
    if (!pointerActive || e.pointerId !== pointerId) return;

    const dx = e.clientX - startX;
    const dy = e.clientY - startY;

    if (!didDrag && Math.hypot(dx, dy) < DRAG_THRESHOLD) return;

    if (!didDrag) {
      didDrag = true;
      container.classList.add("is-dragging");
      container.style.transform = "none";
      container.style.left = baseLeft + "px";
      container.style.top = baseTop + "px";
      container.style.right = "auto";
      container.style.bottom = "auto";
    }

    const width = container.offsetWidth;
    const height = container.offsetHeight;
    const nextLeft = clamp(baseLeft + dx, 0, Math.max(0, window.innerWidth - width));
    const nextTop = clamp(baseTop + dy, 0, Math.max(0, window.innerHeight - height));

    container.style.left = nextLeft + "px";
    container.style.top = nextTop + "px";

    e.preventDefault();
  }

  function onPointerEnd(e) {
    if (!pointerActive || e.pointerId !== pointerId) return;

    if (container.releasePointerCapture) {
      try {
        container.releasePointerCapture(pointerId);
      } catch (err) {
        // ignore
      }
    }

    pointerActive = false;
    pointerId = null;
    container.classList.remove("is-dragging");

    if (didDrag) {
      suppressClick = true;
      window.setTimeout(function () {
        suppressClick = false;
      }, 150);
    }
  }

  container.addEventListener("pointerdown", onPointerDown);
  container.addEventListener("pointermove", onPointerMove);
  container.addEventListener("pointerup", onPointerEnd);
  container.addEventListener("pointercancel", onPointerEnd);

  container.addEventListener(
    "click",
    function (e) {
      if (!suppressClick) return;
      e.preventDefault();
      e.stopPropagation();
    },
    true
  );
}

