document.addEventListener("DOMContentLoaded", function () {
  const params = new URLSearchParams(window.location.search);
  const doneMode = params.get("done") === "1";
  if (!doneMode) return;

  const repeatBtn = document.getElementById("repeatExamBtn");
  const fields = [
    { id: "examSumPrevision", key: "rebt_exam_total_prevision_carga", unit: "W" },
    { id: "examSumIntensidad", key: "rebt_exam_total_intensidad", unit: "A" },
    { id: "examSumSeccion", key: "rebt_exam_total_seccion", unit: "mm²" },
    { id: "examSumFusible", key: "rebt_exam_total_fusible", unit: "A" },
    { id: "examSumDiametro", key: "rebt_exam_diametro_tubo", unit: "mm" },
  ];

  fields.forEach(function (field) {
    const el = document.getElementById(field.id);
    if (!el) return;
    const value = readValue(field.key, field.unit);
    el.textContent = value;
  });

  if (repeatBtn) {
    repeatBtn.addEventListener("click", function () {
      try {
        fields.forEach(function (field) {
          window.localStorage.removeItem(field.key);
        });
      } catch (err) {
        // ignore
      }
    });
  }
});

function readValue(key, unit) {
  let raw = null;
  try {
    raw = window.localStorage.getItem(key);
  } catch (err) {
    raw = null;
  }

  const txt = raw ? String(raw).trim() : "";
  if (!txt) return "-";
  if (/[a-zA-Z²°]/.test(txt)) return txt;
  return txt + " " + unit;
}
