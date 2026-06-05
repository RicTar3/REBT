const LEAD_COLORS = ["#cc2a2a", "#2866c7", "#2f9f49", "#e09800", "#8a45d4", "#0099a8", "#d04c87"];

const NODE_DEFS = [
  { id: "M_L", label: "Equipo L", x: 130, y: 95, group: "meter", fill: "#d65a5a" },
  { id: "M_N", label: "Equipo N", x: 130, y: 145, group: "meter", fill: "#4e84d1" },
  { id: "M_PE", label: "Equipo PE", x: 130, y: 195, group: "meter", fill: "#56b468" },
  { id: "M_E", label: "Equipo E", x: 130, y: 275, group: "meter", fill: "#c78b40" },
  { id: "M_ES", label: "Equipo ES", x: 130, y: 325, group: "meter", fill: "#ba7a31" },
  { id: "M_S", label: "Equipo S", x: 130, y: 375, group: "meter", fill: "#a56622" },
  { id: "M_H", label: "Equipo H", x: 130, y: 425, group: "meter", fill: "#8a571b" },

  { id: "DUT_L", label: "Circuito L", x: 790, y: 90, group: "dut", fill: "#f5a45a" },
  { id: "DUT_N", label: "Circuito N", x: 790, y: 140, group: "dut", fill: "#f5a45a" },
  { id: "DUT_PE", label: "Circuito PE", x: 790, y: 190, group: "dut", fill: "#f5a45a" },

  { id: "SOCKET_L", label: "Base L", x: 790, y: 255, group: "socket", fill: "#84bd5d" },
  { id: "SOCKET_N", label: "Base N", x: 790, y: 305, group: "socket", fill: "#84bd5d" },
  { id: "SOCKET_PE", label: "Base PE", x: 790, y: 355, group: "socket", fill: "#84bd5d" },

  { id: "PHASE_L1", label: "L1", x: 790, y: 430, group: "phase", fill: "#7ab4e9" },
  { id: "PHASE_L2", label: "L2", x: 790, y: 480, group: "phase", fill: "#7ab4e9" },
  { id: "PHASE_L3", label: "L3", x: 790, y: 530, group: "phase", fill: "#7ab4e9" },

  { id: "EARTH_E", label: "Tierra E", x: 790, y: 615, group: "earth", fill: "#c89b5b" },
  { id: "EARTH_ES", label: "Tierra ES", x: 790, y: 665, group: "earth", fill: "#c89b5b" },
  { id: "EARTH_S", label: "Tierra S", x: 790, y: 715, group: "earth", fill: "#c89b5b" },
  { id: "EARTH_H", label: "Tierra H", x: 790, y: 765, group: "earth", fill: "#c89b5b" }
];

const NODES_BY_ID = Object.fromEntries(NODE_DEFS.map((n) => [n.id, n]));

const MEDIA_BASE = window.location.pathname.includes("/KPS6010")
  ? "/static/media/"
  : "./media/";

const CIRCUIT_SCENARIOS = {
  simple: {
    label: "Lampara + interruptor",
    image: `${MEDIA_BASE}circuit-simple.svg`,
    visibleNodes: ["DUT_L", "DUT_N", "DUT_PE"],
    positions: {
      DUT_L: { x: 800, y: 460 },
      DUT_N: { x: 800, y: 510 },
      DUT_PE: { x: 800, y: 560 }
    }
  },
  conmutado: {
    label: "Conmutado (escalera)",
    image: `${MEDIA_BASE}circuit-conmutado.svg`,
    visibleNodes: ["DUT_L", "DUT_N", "DUT_PE"],
    positions: {
      DUT_L: { x: 800, y: 460 },
      DUT_N: { x: 800, y: 510 },
      DUT_PE: { x: 800, y: 560 }
    }
  },
  socket: {
    label: "Toma de corriente",
    image: `${MEDIA_BASE}circuit-socket.svg`,
    visibleNodes: ["SOCKET_L", "SOCKET_N", "SOCKET_PE"],
    positions: {
      SOCKET_L: { x: 800, y: 510 },
      SOCKET_N: { x: 800, y: 560 },
      SOCKET_PE: { x: 800, y: 610 }
    }
  },
  trifasico: {
    label: "Sistema trifasico",
    image: `${MEDIA_BASE}circuit-trifasico.svg`,
    visibleNodes: ["PHASE_L1", "PHASE_L2", "PHASE_L3"],
    positions: {
      PHASE_L1: { x: 800, y: 510 },
      PHASE_L2: { x: 800, y: 560 },
      PHASE_L3: { x: 800, y: 610 }
    }
  },
  tierra: {
    label: "Puesta a tierra",
    image: `${MEDIA_BASE}circuit-tierra.svg`,
    visibleNodes: ["EARTH_E", "EARTH_ES", "EARTH_S", "EARTH_H"],
    positions: {
      EARTH_E: { x: 690, y: 280 },
      EARTH_ES: { x: 740, y: 325 },
      EARTH_S: { x: 790, y: 260 },
      EARTH_H: { x: 840, y: 340 }
    }
  }
};

const BOARD_SWITCH_META = {
  iga: { label: "IGA C40A" },
  id: { label: "Diferencial 40A 30mA" },
  c1: { label: "PIA C10 Alumbrado" },
  c2: { label: "PIA C16 Tomas" },
  c3: { label: "PIA C25 Calefaccion" },
  c4: { label: "PIA C20 Lavadora" },
  c5: { label: "PIA C16 Bano/Cocina" }
};

const BOARD_LOAD_TO_BREAKER = {
  alumbrado: "c1",
  tomas: "c2",
  calefaccion: "c3",
  lavadora: "c4",
  bano: "c5"
};

const BOARD_KPS_TERMINALS = [
  { id: "M_L", label: "L", color: "#d65a5a" },
  { id: "M_N", label: "N", color: "#4e84d1" },
  { id: "M_PE", label: "PE", color: "#56b468" },
  { id: "M_E", label: "E", color: "#c78b40" },
  { id: "M_ES", label: "ES", color: "#ba7a31" },
  { id: "M_S", label: "S", color: "#a56622" },
  { id: "M_H", label: "H", color: "#8a571b" }
];

const BOARD_COMMON_TARGETS = [
  { id: "iga_n_sup", label: "IGA N superior", x: 10.4, y: 8.3, color: "#75a8f1" },
  { id: "iga_l_sup", label: "IGA L superior", x: 14.8, y: 8.3, color: "#2f2f2f" },
  { id: "iga_n_inf", label: "IGA N inferior", x: 10.4, y: 30.7, color: "#75a8f1" },
  { id: "iga_l_inf", label: "IGA L inferior", x: 14.8, y: 30.7, color: "#2f2f2f" },

  { id: "id_n_sup", label: "ID N superior", x: 23.3, y: 8.3, color: "#75a8f1" },
  { id: "id_l_sup", label: "ID L superior", x: 27.8, y: 8.3, color: "#2f2f2f" },
  { id: "id_n_inf", label: "ID N inferior", x: 23.3, y: 30.7, color: "#75a8f1" },
  { id: "id_l_inf", label: "ID L inferior", x: 27.8, y: 30.7, color: "#2f2f2f" },

  { id: "c1_n_sup", label: "PIA C10 N superior", x: 40.0, y: 8.3, color: "#75a8f1" },
  { id: "c1_l_sup", label: "PIA C10 L superior", x: 44.5, y: 8.3, color: "#2f2f2f" },
  { id: "c1_n_inf", label: "PIA C10 N inferior", x: 40.0, y: 30.7, color: "#75a8f1" },
  { id: "c1_l_inf", label: "PIA C10 L inferior", x: 44.5, y: 30.7, color: "#2f2f2f" },

  { id: "c2_n_sup", label: "PIA C16 N superior", x: 49.9, y: 8.3, color: "#75a8f1" },
  { id: "c2_l_sup", label: "PIA C16 L superior", x: 54.4, y: 8.3, color: "#2f2f2f" },
  { id: "c2_n_inf", label: "PIA C16 N inferior", x: 49.9, y: 30.7, color: "#75a8f1" },
  { id: "c2_l_inf", label: "PIA C16 L inferior", x: 54.4, y: 30.7, color: "#2f2f2f" },

  { id: "c3_n_sup", label: "PIA C25 N superior", x: 59.8, y: 8.3, color: "#75a8f1" },
  { id: "c3_l_sup", label: "PIA C25 L superior", x: 64.3, y: 8.3, color: "#2f2f2f" },
  { id: "c3_n_inf", label: "PIA C25 N inferior", x: 59.8, y: 30.7, color: "#75a8f1" },
  { id: "c3_l_inf", label: "PIA C25 L inferior", x: 64.3, y: 30.7, color: "#2f2f2f" },

  { id: "c4_n_sup", label: "PIA C20 N superior", x: 69.7, y: 8.3, color: "#75a8f1" },
  { id: "c4_l_sup", label: "PIA C20 L superior", x: 74.2, y: 8.3, color: "#2f2f2f" },
  { id: "c4_n_inf", label: "PIA C20 N inferior", x: 69.7, y: 30.7, color: "#75a8f1" },
  { id: "c4_l_inf", label: "PIA C20 L inferior", x: 74.2, y: 30.7, color: "#2f2f2f" },

  { id: "c5_n_sup", label: "PIA C16 cocina N superior", x: 79.6, y: 8.3, color: "#75a8f1" },
  { id: "c5_l_sup", label: "PIA C16 cocina L superior", x: 84.1, y: 8.3, color: "#2f2f2f" },
  { id: "c5_n_inf", label: "PIA C16 cocina N inferior", x: 79.6, y: 30.7, color: "#75a8f1" },
  { id: "c5_l_inf", label: "PIA C16 cocina L inferior", x: 84.1, y: 30.7, color: "#2f2f2f" }
];

const BOARD_SCENE_TARGETS = {
  0: [
    { id: "r1_n_sup", label: "Regleta N superior", x: 56.5, y: 52.1, color: "#75a8f1" },
    { id: "r1_n_inf", label: "Regleta N inferior", x: 56.5, y: 56.4, color: "#75a8f1" },
    { id: "r1_pe_sup", label: "Regleta PE superior", x: 59.1, y: 52.1, color: "#39c166" },
    { id: "r1_pe_inf", label: "Regleta PE inferior", x: 59.1, y: 56.4, color: "#39c166" },
    { id: "r1_l_sup", label: "Regleta L superior", x: 61.7, y: 52.1, color: "#2f2f2f" },
    { id: "r1_l_inf", label: "Regleta L inferior", x: 61.7, y: 56.4, color: "#2f2f2f" },

    { id: "s0_t1", label: "Interruptor S1 borne 1", x: 19.5, y: 72.3, color: "#f2a21e" },
    { id: "s0_t2", label: "Interruptor S1 borne 2", x: 24.3, y: 72.3, color: "#f2a21e" },
    { id: "s0_t3", label: "Interruptor S1 borne 3", x: 19.5, y: 85.8, color: "#f2a21e" },

    { id: "lamp0_n", label: "Lampara N", x: 78.4, y: 78.9, color: "#75a8f1" },
    { id: "lamp0_pe", label: "Lampara PE", x: 81.3, y: 78.9, color: "#39c166" },
    { id: "lamp0_l", label: "Lampara L", x: 84.2, y: 78.9, color: "#2f2f2f" }
  ],
  1: [
    { id: "r2_n_sup", label: "Regleta N superior", x: 56.4, y: 48.6, color: "#75a8f1" },
    { id: "r2_n_inf", label: "Regleta N inferior", x: 56.4, y: 53.0, color: "#75a8f1" },
    { id: "r2_pe_sup", label: "Regleta PE superior", x: 59.0, y: 48.6, color: "#39c166" },
    { id: "r2_pe_inf", label: "Regleta PE inferior", x: 59.0, y: 53.0, color: "#39c166" },
    { id: "r2_l_sup", label: "Regleta L superior", x: 61.6, y: 48.6, color: "#2f2f2f" },
    { id: "r2_l_inf", label: "Regleta L inferior", x: 61.6, y: 53.0, color: "#2f2f2f" },

    { id: "s1a_t1", label: "Conmutador izq borne 1", x: 19.7, y: 67.9, color: "#f2a21e" },
    { id: "s1a_t2", label: "Conmutador izq borne 2", x: 19.7, y: 82.5, color: "#f2a21e" },
    { id: "s1a_t3", label: "Conmutador izq borne 3", x: 24.5, y: 82.5, color: "#f2a21e" },
    { id: "s1b_t1", label: "Conmutador der borne 1", x: 74.7, y: 67.9, color: "#f2a21e" },
    { id: "s1b_t2", label: "Conmutador der borne 2", x: 74.7, y: 82.5, color: "#f2a21e" },
    { id: "s1b_t3", label: "Conmutador der borne 3", x: 69.9, y: 82.5, color: "#f2a21e" },

    { id: "lamp1_n", label: "Lampara N", x: 50.4, y: 83.8, color: "#75a8f1" },
    { id: "lamp1_pe", label: "Lampara PE", x: 53.3, y: 83.8, color: "#39c166" },
    { id: "lamp1_l", label: "Lampara L", x: 56.2, y: 83.8, color: "#2f2f2f" }
  ],
  2: [
    { id: "r3a_n_sup", label: "Regleta A N superior", x: 55.5, y: 47.8, color: "#75a8f1" },
    { id: "r3a_n_inf", label: "Regleta A N inferior", x: 55.5, y: 52.0, color: "#75a8f1" },
    { id: "r3a_pe_sup", label: "Regleta A PE superior", x: 58.0, y: 47.8, color: "#39c166" },
    { id: "r3a_pe_inf", label: "Regleta A PE inferior", x: 58.0, y: 52.0, color: "#39c166" },
    { id: "r3a_l_sup", label: "Regleta A L superior", x: 60.4, y: 47.8, color: "#2f2f2f" },
    { id: "r3a_l_inf", label: "Regleta A L inferior", x: 60.4, y: 52.0, color: "#2f2f2f" },

    { id: "r3b_n_sup", label: "Regleta B N superior", x: 68.7, y: 47.8, color: "#75a8f1" },
    { id: "r3b_n_inf", label: "Regleta B N inferior", x: 68.7, y: 52.0, color: "#75a8f1" },
    { id: "r3b_l_sup", label: "Regleta B L superior", x: 73.7, y: 47.8, color: "#2f2f2f" },
    { id: "r3b_l_inf", label: "Regleta B L inferior", x: 73.7, y: 52.0, color: "#2f2f2f" },

    { id: "s2a_t1", label: "Conmutador izq borne 1", x: 18.6, y: 71.2, color: "#f2a21e" },
    { id: "s2a_t2", label: "Conmutador izq borne 2", x: 18.6, y: 84.7, color: "#f2a21e" },
    { id: "s2a_t3", label: "Conmutador izq borne 3", x: 23.4, y: 84.7, color: "#f2a21e" },
    { id: "s2b_t1", label: "Conmutador der borne 1", x: 74.8, y: 71.2, color: "#f2a21e" },
    { id: "s2b_t2", label: "Conmutador der borne 2", x: 74.8, y: 84.7, color: "#f2a21e" },
    { id: "s2b_t3", label: "Conmutador der borne 3", x: 79.8, y: 84.7, color: "#f2a21e" },

    { id: "lamp2_n", label: "Lampara N", x: 50.4, y: 83.3, color: "#75a8f1" },
    { id: "lamp2_pe", label: "Lampara PE", x: 53.1, y: 83.3, color: "#39c166" },
    { id: "lamp2_l", label: "Lampara L", x: 55.9, y: 83.3, color: "#2f2f2f" },

    { id: "socket2_n", label: "Enchufe N", x: 70.0, y: 60.6, color: "#75a8f1" },
    { id: "socket2_pe", label: "Enchufe PE", x: 72.8, y: 60.6, color: "#39c166" },
    { id: "socket2_l", label: "Enchufe L", x: 75.7, y: 60.6, color: "#2f2f2f" }
  ],
  3: [
    { id: "r4_n_sup", label: "Regleta N superior", x: 55.7, y: 54.1, color: "#75a8f1" },
    { id: "r4_n_inf", label: "Regleta N inferior", x: 55.7, y: 58.4, color: "#75a8f1" },
    { id: "r4_pe_sup", label: "Regleta PE superior", x: 58.2, y: 54.1, color: "#39c166" },
    { id: "r4_pe_inf", label: "Regleta PE inferior", x: 58.2, y: 58.4, color: "#39c166" },
    { id: "r4_l_sup", label: "Regleta L superior", x: 60.8, y: 54.1, color: "#2f2f2f" },
    { id: "r4_l_inf", label: "Regleta L inferior", x: 60.8, y: 58.4, color: "#2f2f2f" },

    { id: "socket4_n", label: "Enchufe N", x: 72.0, y: 64.8, color: "#75a8f1" },
    { id: "socket4_pe", label: "Enchufe PE", x: 74.8, y: 64.8, color: "#39c166" },
    { id: "socket4_l", label: "Enchufe L", x: 77.7, y: 64.8, color: "#2f2f2f" }
  ]
};

function randomBetween(min, max) {
  return min + Math.random() * (max - min);
}

function pairKey(a, b) {
  return [a, b].sort().join("|");
}

function pairLabel(pair) {
  return `${nodeName(pair[0])} -> ${nodeName(pair[1])}`;
}

function nodeName(id) {
  const node = NODES_BY_ID[id];
  return node ? node.label : id;
}

function getScenario() {
  return CIRCUIT_SCENARIOS[state.circuitScenario] || CIRCUIT_SCENARIOS.simple;
}

function nodeIsVisible(nodeId) {
  const node = NODES_BY_ID[nodeId];
  if (!node) return false;
  if (node.group === "meter") return true;
  return getScenario().visibleNodes.includes(nodeId);
}

function getNodePosition(nodeId) {
  const node = NODES_BY_ID[nodeId];
  if (!node) return null;
  const scenario = getScenario();
  const override = scenario.positions[nodeId];
  if (override) {
    return { ...node, x: override.x, y: override.y };
  }
  return node;
}

function getLineImpedanceCircuit(params = {}) {
  if (params.circuit === "L-L") return "L-L";
  if (params.circuit === "L-N") return "L-N";
  return state.circuitScenario === "trifasico" ? "L-L" : "L-N";
}

function getLoopTripFactor(loopType, loopTime) {
  const type = String(loopType || "B");
  const time = Number(loopTime || 0.4);
  const map = {
    gG: { "0.2": 10, "0.4": 7, "5": 4 },
    B: { "0.2": 5, "0.4": 5, "5": 3 },
    C: { "0.2": 10, "0.4": 10, "5": 5 },
    D: { "0.2": 20, "0.4": 20, "5": 10 }
  };
  const byType = map[type] || map.B;
  const byTime = byType[String(time)];
  return byTime || byType["0.4"];
}

function getLoopLimitFromProtection(loopType, loopTime, corr, nominal = 230) {
  const current = Number(corr || 16);
  const factor = getLoopTripFactor(loopType, loopTime);
  const ia = Math.max(1, current * factor);
  const limit = nominal / ia;
  return Math.max(0.05, limit);
}

function formatNumber(value, digits = 2) {
  const out = Number(value).toFixed(digits);
  return out.replace(/\.00$/, "").replace(/(\.\d*[1-9])0+$/, "$1");
}

function timestamp() {
  const now = new Date();
  return now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

const IEC_RCD_CURVES = {
  inst: {
    label: "IEC 61008 Instantaneous",
    windows: {
      "0.5": { mode: "no_trip" },
      "1": { mode: "max", maxMs: 300 },
      "2": { mode: "max", maxMs: 150 },
      "5": { mode: "max_5x" }
    }
  },
  selective: {
    label: "IEC 61008 Selective S",
    windows: {
      "0.5": { mode: "no_trip" },
      "1": { mode: "window", minMs: 130, maxMs: 500 },
      "2": { mode: "window", minMs: 60, maxMs: 200 },
      "5": { mode: "window", minMs: 50, maxMs: 150 }
    }
  }
};

function getIecTripWindow(curveKey, iDeltaN, mult) {
  const curve = IEC_RCD_CURVES[curveKey] || IEC_RCD_CURVES.inst;
  const key = String(mult);
  const base = curve.windows[key];
  if (!base) {
    return { mode: "max", minMs: 0, maxMs: 300, label: curve.label };
  }
  if (base.mode === "max_5x") {
    const maxMs = iDeltaN <= 30 ? 40 : 150;
    return { mode: "max", minMs: 0, maxMs, label: curve.label };
  }
  if (base.mode === "max") {
    return { mode: "max", minMs: 0, maxMs: base.maxMs, label: curve.label };
  }
  if (base.mode === "window") {
    return { mode: "window", minMs: base.minMs, maxMs: base.maxMs, label: curve.label };
  }
  return { mode: "no_trip", minMs: null, maxMs: null, label: curve.label };
}

function getIecTripCurrentBand(type, iDeltaN) {
  if (type === "B" || type === "B+") {
    return { minRatio: 0.5, maxRatio: 2.0, source: "IEC B/B+ range" };
  }
  if (type === "A" || type === "F") {
    if (iDeltaN < 30) {
      return { minRatio: 0.5, maxRatio: 2.0, source: "IEC A/F low-current range" };
    }
    return { minRatio: 0.5, maxRatio: 1.0, source: "IEC A/F standard range" };
  }
  return { minRatio: 0.5, maxRatio: 1.0, source: "IEC AC standard range" };
}

function simulateRcdTimeResult(window) {
  if (window.mode === "no_trip") {
    const tripped = Math.random() < 0.08;
    return {
      tripped,
      pass: !tripped,
      display: tripped ? `${formatNumber(randomBetween(260, 520), 1)} ms` : "No dispara"
    };
  }

  let measured;
  let pass;
  if (window.mode === "window") {
    const inWindow = Math.random() < 0.85;
    if (inWindow) {
      measured = randomBetween(window.minMs, window.maxMs);
      pass = true;
    } else {
      const high = Math.random() < 0.7;
      measured = high
        ? randomBetween(window.maxMs * 1.02, window.maxMs * 1.35)
        : randomBetween(Math.max(1, window.minMs * 0.4), window.minMs * 0.95);
      pass = measured >= window.minMs && measured <= window.maxMs;
    }
  } else {
    measured = randomBetween(window.maxMs * 0.45, window.maxMs * 1.35);
    pass = measured <= window.maxMs;
  }

  return {
    tripped: true,
    pass,
    measured,
    display: `${formatNumber(measured, 1)} ms`
  };
}

const TESTS = [
  {
    id: "insulation",
    label: "4.1 Insulation resistance (RISO)",
    screenTitle: "R insulation",
    params: [
      { key: "volt", label: "Volt (V)", type: "select", options: [100, 250, 500, 1000], default: 500 },
      { key: "limit", label: "Limit (MOhm)", type: "number", min: 0.1, max: 999, step: 0.1, default: 20 }
    ],
    required: () => [[["M_L", "DUT_L"], ["M_N", "DUT_N"]]],
    run: (p) => {
      const r = randomBetween(p.volt >= 500 ? 8 : 3, p.volt >= 500 ? 420 : 220);
      const um = randomBetween(p.volt * 0.98, p.volt * 1.02);
      const pass = r >= p.limit;
      return {
        status: pass ? "pass" : "fail",
        main: `R: ${formatNumber(r, 1)} MOhm`,
        subs: [
          `Um: ${formatNumber(um, 0)} V`,
          `Volt.: ${p.volt} V`,
          `Limit: ${formatNumber(p.limit, 1)} MOhm`
        ],
        message: pass ? "Insulation test completed" : "Insulation below configured limit"
      };
    }
  },
  {
    id: "r_low",
    label: "4.2.1 R Low (200 mA)",
    screenTitle: "R low",
    params: [
      { key: "limit", label: "Limit (Ohm)", type: "number", min: 0.01, max: 20, step: 0.01, default: 2 },
      { key: "leadComp", label: "Lead compensation", type: "select", options: ["ON", "OFF"], default: "ON" }
    ],
    required: () => [[["M_L", "DUT_L"], ["M_N", "DUT_N"]]],
    run: (p) => {
      const r = randomBetween(0.03, 4.2);
      const leadComp = p.leadComp || "ON";
      const pass = r <= p.limit;
      return {
        status: pass ? "pass" : "fail",
        main: `Rlow: ${formatNumber(r, 2)} Ohm`,
        subs: [
          "Itest: 200 mA",
          `Comp: ${leadComp}`,
          `Limit: ${formatNumber(p.limit, 2)} Ohm`
        ],
        message: pass ? "Low resistance within limit" : "Low resistance exceeds limit"
      };
    }
  },
  {
    id: "continuity",
    label: "4.2.2 Continuity (7 mA)",
    screenTitle: "Continuity",
    params: [
      { key: "limit", label: "Limit (Ohm)", type: "number", min: 1, max: 200, step: 1, default: 35 },
      { key: "beep", label: "Acoustic signal", type: "select", options: ["ON", "OFF"], default: "ON" }
    ],
    required: () => [[["M_L", "DUT_L"], ["M_N", "DUT_N"]]],
    run: (p) => {
      const r = randomBetween(0.2, 85);
      const beep = p.beep || "ON";
      const pass = r <= p.limit;
      return {
        status: pass ? "pass" : "fail",
        main: `Rcont: ${formatNumber(r, 1)} Ohm`,
        subs: ["Itest: 7 mA", `Beep: ${beep}`, `Limit: ${formatNumber(p.limit, 0)} Ohm`],
        message: pass ? "Continuity path accepted" : "Continuity not acceptable"
      };
    }
  },
  {
    id: "rcd_contact",
    label: "4.3.1 RCD Contact voltage (Uc)",
    screenTitle: "RCD Uc",
    params: [
      {
        key: "curve",
        label: "IEC Curve",
        type: "select",
        options: [
          { value: "inst", label: "IEC 61008 Instantaneous" },
          { value: "selective", label: "IEC 61008 Selective S" }
        ],
        default: "inst"
      },
      { key: "type", label: "RCD Type", type: "select", options: ["AC", "A", "B", "B+", "F"], default: "A" },
      { key: "iDeltaN", label: "IDN (mA)", type: "select", options: [10, 30, 100, 300, 500], default: 30 },
      { key: "ucLimit", label: "Uc Limit (V)", type: "select", options: [25, 50], default: 50 }
    ],
    required: () => [[["M_L", "SOCKET_L"], ["M_N", "SOCKET_N"], ["M_PE", "SOCKET_PE"]]],
    run: (p) => {
      const curve = p.curve || "inst";
      const uc = randomBetween(5, 65);
      const rl = randomBetween(0.12, 3.4);
      const pass = uc <= p.ucLimit;
      return {
        status: pass ? "pass" : "fail",
        main: `Uc: ${formatNumber(uc, 1)} V`,
        subs: [
          `RL: ${formatNumber(rl, 2)} Ohm`,
          `Tipo: ${p.type} / IDN: ${p.iDeltaN} mA / ${IEC_RCD_CURVES[curve].label}`,
          `Limit: ${p.ucLimit} V`
        ],
        message: pass ? "Contact voltage test passed" : "Contact voltage over selected limit"
      };
    }
  },
  {
    id: "rcd_trip_time",
    label: "4.3.2 RCD Trip-out time (t)",
    screenTitle: "RCD t",
    params: [
      {
        key: "curve",
        label: "IEC Curve",
        type: "select",
        options: [
          { value: "inst", label: "IEC 61008 Instantaneous" },
          { value: "selective", label: "IEC 61008 Selective S" }
        ],
        default: "inst"
      },
      { key: "type", label: "RCD Type", type: "select", options: ["AC", "A", "B", "B+", "F"], default: "A" },
      { key: "iDeltaN", label: "IDN (mA)", type: "select", options: [10, 30, 100, 300, 500], default: 30 },
      { key: "mult", label: "Test level", type: "select", options: [0.5, 1, 2, 5], default: 1 },
      { key: "pol", label: "Polarity", type: "select", options: ["0deg", "180deg"], default: "0deg" }
    ],
    required: () => [[["M_L", "SOCKET_L"], ["M_N", "SOCKET_N"], ["M_PE", "SOCKET_PE"]]],
    run: (p) => {
      const curve = p.curve || "inst";
      const uc = randomBetween(5, 45);
      const window = getIecTripWindow(curve, p.iDeltaN, p.mult);
      const simulated = simulateRcdTimeResult(window);
      const isNoTrip = window.mode === "no_trip";
      const limitText = window.mode === "window"
        ? `${window.minMs}-${window.maxMs} ms`
        : isNoTrip
          ? "No se espera disparo"
          : `<= ${window.maxMs} ms`;

      return {
        status: simulated.pass ? "pass" : "fail",
        main: `t: ${simulated.display}`,
        subs: [
          `Uc: ${formatNumber(uc, 1)} V`,
          `Test: ${p.mult}x IDN (${p.pol})`,
          `IEC: ${IEC_RCD_CURVES[curve].label}`,
          `Limit: ${limitText}`
        ],
        message: simulated.pass
          ? "Tiempo de disparo validado segun curva IEC"
          : "Tiempo de disparo fuera de la envolvente IEC"
      };
    }
  },
  {
    id: "rcd_trip_current",
    label: "4.3.3 RCD Trip-out current (ID)",
    screenTitle: "RCD ID",
    params: [
      {
        key: "curve",
        label: "IEC Curve",
        type: "select",
        options: [
          { value: "inst", label: "IEC 61008 Instantaneous" },
          { value: "selective", label: "IEC 61008 Selective S" }
        ],
        default: "inst"
      },
      { key: "type", label: "RCD Type", type: "select", options: ["AC", "A", "B", "B+", "F"], default: "A" },
      { key: "iDeltaN", label: "IDN (mA)", type: "select", options: [10, 30, 100, 300, 500], default: 30 }
    ],
    required: () => [[["M_L", "SOCKET_L"], ["M_N", "SOCKET_N"], ["M_PE", "SOCKET_PE"]]],
    run: (p) => {
      const curve = p.curve || "inst";
      const band = getIecTripCurrentBand(p.type, p.iDeltaN);
      const ratio = randomBetween(0.2, 2.2);
      const itrip = p.iDeltaN * ratio;
      const pass = ratio >= band.minRatio && ratio <= band.maxRatio;
      return {
        status: pass ? "pass" : "fail",
        main: `ID: ${formatNumber(itrip, 1)} mA`,
        subs: [
          `Ratio: ${formatNumber(ratio, 2)}x IDN`,
          `Tipo: ${p.type} / ${IEC_RCD_CURVES[curve].label} / Pol: ${p.pol || "0deg"}`,
          `Banda: ${band.minRatio}x..${band.maxRatio}x (${band.source})`
        ],
        message: pass
          ? "Corriente de disparo dentro de la banda IEC"
          : "Corriente de disparo fuera de la banda IEC tipo/corriente"
      };
    }
  },
  {
    id: "rcd_auto",
    label: "4.3.4 RCD Auto sequence",
    screenTitle: "RCD Auto",
    params: [
      {
        key: "curve",
        label: "IEC Curve",
        type: "select",
        options: [
          { value: "inst", label: "IEC 61008 Instantaneous" },
          { value: "selective", label: "IEC 61008 Selective S" }
        ],
        default: "inst"
      },
      { key: "type", label: "RCD Type", type: "select", options: ["AC", "A", "B", "B+", "F"], default: "A" },
      { key: "iDeltaN", label: "IDN (mA)", type: "select", options: [30, 100, 300], default: 30 }
    ],
    required: () => [[["M_L", "SOCKET_L"], ["M_N", "SOCKET_N"], ["M_PE", "SOCKET_PE"]]],
    run: (p) => {
      const curve = p.curve || "inst";
      const steps = [
        { mult: 0.5, pol: "0deg" },
        { mult: 0.5, pol: "180deg" },
        { mult: 1, pol: "0deg" },
        { mult: 1, pol: "180deg" },
        { mult: 5, pol: "0deg" },
        { mult: 5, pol: "180deg" }
      ];

      let firstFailedStep = null;
      const sequence = steps.map((step) => {
        const window = getIecTripWindow(curve, p.iDeltaN, step.mult);
        const result = simulateRcdTimeResult(window);
        if (!result.pass && firstFailedStep === null) {
          firstFailedStep = `${step.mult}x/${step.pol}`;
        }
        const status = result.pass ? "OK" : "FAIL";
        return `${step.mult}x / ${step.pol}: ${result.display} (${status})`;
      });

      const pass = firstFailedStep === null;
      return {
        status: pass ? "pass" : "fail",
        main: `AUTO: ${pass ? "PASS" : "ABORT"}`,
        subs: [
          sequence[0],
          sequence[1],
          sequence[2],
          sequence[3]
        ],
        message: pass
          ? `RCD auto sequence completed (${IEC_RCD_CURVES[curve].label})`
          : `RCD auto failed at ${firstFailedStep} against IEC envelope`
      };
    }
  },
  {
    id: "loop",
    label: "4.4.1 Fault loop impedance (Zloop)",
    screenTitle: "Loop Z",
    params: [
      { key: "limit", label: "Z Limit (Ohm)", type: "number", min: 0.1, max: 50, step: 0.01, default: 2.5 },
      { key: "fuse", label: "Fuse rating (A)", type: "select", options: [6, 10, 16, 20, 25, 32, 40, 63], default: 16 }
    ],
    required: () => [[["M_L", "SOCKET_L"], ["M_N", "SOCKET_N"], ["M_PE", "SOCKET_PE"]]],
    run: (p) => {
      const z = randomBetween(0.12, 4.6);
      const ipfc = 230 / z;
      const loopType = p.loopType || "B";
      const loopTime = Number(p.loopTime || 0.4);
      const corr = Number(p.corr || p.fuse || 16);
      const computedLimit = getLoopLimitFromProtection(loopType, loopTime, corr, 230);
      const configuredLimit = typeof p.limit === "number" ? p.limit : computedLimit;
      const pass = z <= configuredLimit;
      return {
        status: pass ? "pass" : "fail",
        main: `Zloop: ${formatNumber(z, 2)} Ohm`,
        subs: [
          `Ipfc: ${formatNumber(ipfc, 0)} A`,
          `Tipo/tiempo: ${loopType} / ${formatNumber(loopTime, 1)} s`,
          `Corr: ${corr} A`,
          `Limit: ${formatNumber(configuredLimit, 2)} Ohm`
        ],
        message: pass ? "Loop impedance acceptable" : "Loop impedance above configured limit"
      };
    }
  },
  {
    id: "loop_rcd",
    label: "4.4.2 Loop impedance non-trip (RCD circuits)",
    screenTitle: "Loop RCD",
    params: [
      { key: "limit", label: "Z Limit (Ohm)", type: "number", min: 0.1, max: 50, step: 0.01, default: 2.5 },
      { key: "iDeltaN", label: "RCD IDN (mA)", type: "select", options: [10, 30, 100, 300, 500], default: 30 }
    ],
    required: () => [[["M_L", "SOCKET_L"], ["M_N", "SOCKET_N"], ["M_PE", "SOCKET_PE"]]],
    run: (p) => {
      const z = randomBetween(0.2, 5.3);
      const ipfc = 230 / z;
      const loopType = p.loopType || "B";
      const loopTime = Number(p.loopTime || 0.4);
      const corr = Number(p.corr || 16);
      const computedLimit = getLoopLimitFromProtection(loopType, loopTime, corr, 230);
      const configuredLimit = typeof p.limit === "number" ? p.limit : computedLimit;
      const pass = z <= configuredLimit;
      return {
        status: pass ? "pass" : "fail",
        main: `Zloop NT: ${formatNumber(z, 2)} Ohm`,
        subs: [
          `Ipfc: ${formatNumber(ipfc, 0)} A`,
          `Tipo/tiempo: ${loopType} / ${formatNumber(loopTime, 1)} s`,
          `Corr: ${corr} A`,
          `Limit: ${formatNumber(configuredLimit, 2)} Ohm`
        ],
        message: pass ? "Non-trip loop test completed" : "Non-trip loop result above configured threshold"
      };
    }
  },
  {
    id: "line_impedance",
    label: "4.5 Line impedance (Zline)",
    screenTitle: "Line Z",
    params: [
      { key: "circuit", label: "Circuit", type: "select", options: ["L-N", "L-L"], default: "L-N" },
      { key: "limit", label: "Z Limit (Ohm)", type: "number", min: 0.1, max: 50, step: 0.01, default: 1.8 }
    ],
    required: (p) => {
      const circuit = getLineImpedanceCircuit(p);
      if (circuit === "L-L") {
        return [[["M_L", "PHASE_L1"], ["M_N", "PHASE_L2"]]];
      }
      return [[["M_L", "SOCKET_L"], ["M_N", "SOCKET_N"]]];
    },
    run: (p) => {
      const circuit = getLineImpedanceCircuit(p);
      const z = randomBetween(0.05, 4.2);
      const nominal = circuit === "L-L" ? 400 : 230;
      const ipsc = nominal / z;
      const loopType = p.loopType || "B";
      const loopTime = Number(p.loopTime || 0.4);
      const corr = Number(p.corr || 16);
      const computedLimit = getLoopLimitFromProtection(loopType, loopTime, corr, nominal);
      const configuredLimit = typeof p.limit === "number" ? p.limit : computedLimit;
      const pass = z <= configuredLimit;
      return {
        status: pass ? "pass" : "fail",
        main: `Zline: ${formatNumber(z, 2)} Ohm`,
        subs: [
          `Ipsc: ${formatNumber(ipsc, 0)} A`,
          `Circuito: ${circuit}`,
          `Tipo/tiempo: ${loopType} / ${formatNumber(loopTime, 1)} s`,
          `Limit: ${formatNumber(configuredLimit, 2)} Ohm`
        ],
        message: pass ? "Line impedance accepted" : "Line impedance out of accepted range"
      };
    }
  },
  {
    id: "phase_sequence",
    label: "4.6 Phase sequence",
    screenTitle: "Phase Rot",
    params: [{ key: "expected", label: "Expected rotation", type: "select", options: ["L1-L2-L3", "L3-L2-L1"], default: "L1-L2-L3" }],
    required: () => [[["M_L", "PHASE_L1"], ["M_N", "PHASE_L2"], ["M_PE", "PHASE_L3"]]],
    run: (p) => {
      const measured = Math.random() < 0.8 ? "L1-L2-L3" : "L3-L2-L1";
      const freq = randomBetween(49.6, 50.4);
      const pass = measured === p.expected;
      return {
        status: pass ? "pass" : "fail",
        main: `Rot: ${measured}`,
        subs: [`Freq: ${formatNumber(freq, 2)} Hz`, `Expected: ${p.expected}`, "Range: 45..400 Hz"],
        message: pass ? "Phase order verified" : "Phase order mismatch"
      };
    }
  },
  {
    id: "voltage_frequency",
    label: "4.7 Voltage and frequency",
    screenTitle: "Voltage",
    params: [
      { key: "nominal", label: "Nominal voltage (V)", type: "select", options: [230, 400], default: 230 },
      { key: "tol", label: "Tolerance (%)", type: "number", min: 1, max: 20, step: 1, default: 10 }
    ],
    required: () => [
      [["M_L", "SOCKET_L"], ["M_N", "SOCKET_N"]],
      [["M_L", "SOCKET_L"], ["M_PE", "SOCKET_PE"]],
      [["M_L", "PHASE_L1"], ["M_N", "PHASE_L2"], ["M_PE", "PHASE_L3"]]
    ],
    run: (p) => {
      const nominal = Number(p.nominal || (state.circuitScenario === "trifasico" ? 400 : 230));
      const tol = Number(p.tol || 10);
      const u = randomBetween(nominal * 0.88, nominal * 1.12);
      const f = randomBetween(49.4, 50.6);
      const deltaPct = Math.abs((u - nominal) / nominal) * 100;
      const pass = deltaPct <= tol;
      return {
        status: pass ? "pass" : "fail",
        main: `U: ${formatNumber(u, 1)} V`,
        subs: [
          `f: ${formatNumber(f, 2)} Hz`,
          `Nom: ${nominal} V`,
          `Tol: +- ${formatNumber(tol, 0)} %`
        ],
        message: pass ? "Tension de suministro dentro del rango" : "Tension de suministro fuera de la tolerancia seleccionada"
      };
    }
  },
  {
    id: "earth_re_4w",
    label: "4.8.1 Earth resistance Re (4-wire)",
    screenTitle: "Earth Re 4W",
    params: [{ key: "limit", label: "Re Limit (Ohm)", type: "number", min: 0.1, max: 9999, step: 0.1, default: 20 }],
    required: () => [[["M_E", "EARTH_E"], ["M_ES", "EARTH_ES"], ["M_S", "EARTH_S"], ["M_H", "EARTH_H"]]],
    run: (p) => {
      const re = randomBetween(0.4, 82);
      const rs = randomBetween(0.1, 12);
      const rh = randomBetween(0.3, 50);
      const pass = re <= p.limit;
      return {
        status: pass ? "pass" : "fail",
        main: `Re: ${formatNumber(re, 2)} Ohm`,
        subs: [
          `Rs: ${formatNumber(rs, 2)} Ohm`,
          `Rh: ${formatNumber(rh, 2)} Ohm`,
          `Limit: ${formatNumber(p.limit, 1)} Ohm`
        ],
        message: pass ? "4-wire earth resistance within limit" : "4-wire earth resistance above limit"
      };
    }
  },
  {
    id: "earth_re_3w",
    label: "4.8.1 Earth resistance Re (3-wire)",
    screenTitle: "Earth Re 3W",
    params: [{ key: "limit", label: "Re Limit (Ohm)", type: "number", min: 0.1, max: 9999, step: 0.1, default: 20 }],
    required: () => [[["M_E", "EARTH_E"], ["M_ES", "EARTH_E"], ["M_S", "EARTH_S"], ["M_H", "EARTH_H"]]],
    run: (p) => {
      const re = randomBetween(0.5, 90);
      const rs = randomBetween(0.1, 14);
      const rh = randomBetween(0.4, 58);
      const pass = re <= p.limit;
      return {
        status: pass ? "pass" : "fail",
        main: `Re: ${formatNumber(re, 2)} Ohm`,
        subs: [
          `Rs: ${formatNumber(rs, 2)} Ohm`,
          `Rh: ${formatNumber(rh, 2)} Ohm`,
          `Limit: ${formatNumber(p.limit, 1)} Ohm`
        ],
        message: pass ? "3-wire earth resistance measured" : "3-wire earth resistance above limit"
      };
    }
  },
  {
    id: "earth_ro",
    label: "4.8.2 Specific earth resistance Ro",
    screenTitle: "Earth Ro",
    params: [
      { key: "distance", label: "Probe spacing a (m)", type: "number", min: 1, max: 50, step: 1, default: 20 },
      { key: "limit", label: "Ro Limit (Ohmm)", type: "number", min: 1, max: 1000, step: 1, default: 100 }
    ],
    required: () => [[["M_E", "EARTH_E"], ["M_ES", "EARTH_ES"], ["M_S", "EARTH_S"], ["M_H", "EARTH_H"]]],
    run: (p) => {
      const ro = randomBetween(12, 480);
      const rs = randomBetween(1, 60);
      const limit = Number(p.limit || 100);
      const pass = ro <= limit;
      return {
        status: pass ? "pass" : "fail",
        main: `Ro: ${formatNumber(ro, 1)} Ohmm`,
        subs: [
          `a: ${formatNumber(p.distance, 0)} m`,
          `Rs: ${formatNumber(rs, 1)} Ohm`,
          `Limit: ${formatNumber(limit, 0)} Ohmm`
        ],
        message: pass ? "Specific earth resistance accepted" : "Specific earth resistance above configured limit"
      };
    }
  }
];

const EXACT_MENU_PROFILE = {
  insulation: {
    label: "4.1 Resistencia de aislamiento",
    params: [
      { key: "volt", label: "Volt", type: "select", options: [50, 100, 250, 500, 1000], default: 500 },
      { key: "limit", label: "Límite", type: "number", min: 0.1, max: 999, step: 0.1, default: 1 }
    ]
  },
  r_low: {
    label: "4.2.1 Prueba R Baja",
    params: [
      { key: "limit", label: "Límite", type: "number", min: 0.01, max: 20, step: 0.01, default: 2 }
    ]
  },
  continuity: {
    label: "4.2.2 Prueba de continuidad",
    params: [
      { key: "limit", label: "Límite", type: "number", min: 0.1, max: 200, step: 0.1, default: 35 }
    ]
  },
  rcd_contact: {
    label: "4.3.1 Tensión de contacto (Uc)",
    params: [
      { key: "iDeltaN", label: "IΔN", type: "select", options: [10, 30, 100, 300, 500, 1000], default: 30 },
      { key: "type", label: "Tipo", type: "select", options: ["AC", "A", "F", "B", "B+"], default: "A" },
      { key: "ucLimit", label: "Límite", type: "select", options: [25, 50], default: 50 }
    ]
  },
  rcd_trip_time: {
    label: "4.3.2 Tiempo de disparo",
    params: [
      { key: "iDeltaN", label: "IΔN", type: "select", options: [10, 30, 100, 300, 500, 1000], default: 30 },
      { key: "mult", label: "Factor", type: "select", options: [0.5, 1, 2, 5], default: 1 },
      { key: "type", label: "Tipo", type: "select", options: ["AC", "A", "F", "B", "B+"], default: "A" },
      { key: "pol", label: "Pol.", type: "select", options: ["0deg", "180deg"], default: "0deg" }
    ]
  },
  rcd_trip_current: {
    label: "4.3.3 Corriente de disparo",
    params: [
      { key: "iDeltaN", label: "IΔN", type: "select", options: [10, 30, 100, 300, 500, 1000], default: 30 },
      { key: "type", label: "Tipo", type: "select", options: ["AC", "A", "F", "B", "B+"], default: "A" },
      { key: "pol", label: "Pol.", type: "select", options: ["0deg", "180deg"], default: "0deg" }
    ]
  },
  rcd_auto: {
    label: "4.3.4 Auto secuencia RCD",
    params: [
      { key: "iDeltaN", label: "IΔN", type: "select", options: [10, 30, 100, 300, 500, 1000], default: 30 },
      { key: "type", label: "Tipo", type: "select", options: ["AC", "A", "F", "B", "B+"], default: "A" }
    ]
  },
  loop: {
    label: "4.4.1 Impedancia del bucle de fallo",
    params: [
      { key: "loopType", label: "Tipo", type: "select", options: ["gG", "B", "C", "D"], default: "B" },
      { key: "loopTime", label: "Tiempo", type: "select", options: [0.2, 0.4, 5], default: 0.4 },
      { key: "corr", label: "Corr", type: "select", options: [6, 10, 16, 20, 25, 32, 40, 63], default: 16 }
    ]
  },
  loop_rcd: {
    label: "4.4.2 Impedancia del bucle RCD (sin disparo)",
    params: [
      { key: "loopType", label: "Tipo", type: "select", options: ["gG", "B", "C", "D"], default: "B" },
      { key: "loopTime", label: "Tiempo", type: "select", options: [0.2, 0.4, 5], default: 0.4 },
      { key: "corr", label: "Corr", type: "select", options: [6, 10, 16, 20, 25, 32, 40, 63], default: 16 }
    ]
  },
  line_impedance: {
    label: "4.5 Impedancia de línea",
    params: [
      { key: "loopType", label: "Tipo", type: "select", options: ["gG", "B", "C", "D"], default: "B" },
      { key: "loopTime", label: "Tiempo", type: "select", options: [0.2, 0.4, 5], default: 0.4 },
      { key: "corr", label: "Corr", type: "select", options: [6, 10, 16, 20, 25, 32, 40, 63], default: 16 }
    ]
  },
  phase_sequence: {
    label: "4.6 Secuencia de fases",
    params: []
  },
  voltage_frequency: {
    label: "4.7 Tensión y frecuencia",
    params: []
  },
  earth_re_4w: {
    label: "4.8.1 Resistencia de tierra (Re) - 4 hilos",
    params: [
      { key: "limit", label: "Límite", type: "number", min: 0.1, max: 9999, step: 0.1, default: 20 }
    ]
  },
  earth_re_3w: {
    label: "4.8.1 Resistencia de tierra (Re) - 3 hilos",
    params: [
      { key: "limit", label: "Límite", type: "number", min: 0.1, max: 9999, step: 0.1, default: 20 }
    ]
  },
  earth_ro: {
    label: "4.8.2 Resistividad del terreno (Ro)",
    params: [
      { key: "distance", label: "Distancia", type: "number", min: 1, max: 50, step: 1, default: 20 }
    ]
  }
};

function applyExactMenuProfile() {
  TESTS.forEach((test) => {
    const profile = EXACT_MENU_PROFILE[test.id];
    if (!profile) return;
    test.label = profile.label;
    test.params = profile.params.map((p) => ({ ...p }));
  });
}

const TEST_LABEL_ES = {
  insulation: "4.1 Resistencia de aislamiento (RISO)",
  r_low: "4.2.1 R Bajo (200 mA)",
  continuity: "4.2.2 Continuidad (7 mA)",
  rcd_contact: "4.3.1 Tension de contacto RCD (Uc)",
  rcd_trip_time: "4.3.2 Tiempo de disparo RCD (t)",
  rcd_trip_current: "4.3.3 Corriente de disparo RCD (ID)",
  rcd_auto: "4.3.4 Secuencia automatica RCD",
  loop: "4.4.1 Impedancia de bucle de defecto (Zloop)",
  loop_rcd: "4.4.2 Impedancia de bucle sin disparo (RCD)",
  line_impedance: "4.5 Impedancia de linea (Zline)",
  phase_sequence: "4.6 Secuencia de fases",
  voltage_frequency: "4.7 Tension y frecuencia",
  earth_re_4w: "4.8.1 Resistencia de tierra Re (4 hilos)",
  earth_re_3w: "4.8.1 Resistencia de tierra Re (3 hilos)",
  earth_ro: "4.8.2 Resistividad especifica de tierra Ro"
};

const PARAM_LABEL_ES = {
  "Volt (V)": "Tension de prueba (V)",
  "Limit (MOhm)": "Limite (MOhm)",
  "Limit (Ohm)": "Limite (Ohm)",
  "Lead compensation": "Compensacion de puntas",
  "Acoustic signal": "Aviso acustico",
  "IEC Curve": "Curva IEC",
  "RCD Type": "Tipo de RCD",
  "IDN (mA)": "IDN (mA)",
  "Uc Limit (V)": "Limite Uc (V)",
  "Test level": "Nivel de prueba",
  "Polarity": "Polaridad",
  "Z Limit (Ohm)": "Limite Z (Ohm)",
  "Fuse rating (A)": "Calibre de fusible (A)",
  "RCD IDN (mA)": "IDN RCD (mA)",
  "Circuit": "Circuito",
  "Expected rotation": "Rotacion esperada",
  "Nominal voltage (V)": "Tension nominal (V)",
  "Tolerance (%)": "Tolerancia (%)",
  "Re Limit (Ohm)": "Limite Re (Ohm)",
  "Probe spacing a (m)": "Separacion de picas a (m)",
  "Ro Limit (Ohmm)": "Limite Ro (Ohmm)"
};

function applySpanishOutsideUi() {
  TESTS.forEach((test) => {
    if (TEST_LABEL_ES[test.id]) {
      test.label = TEST_LABEL_ES[test.id];
    }
    test.params.forEach((field) => {
      if (PARAM_LABEL_ES[field.label]) {
        field.label = PARAM_LABEL_ES[field.label];
      }
      if (Array.isArray(field.options)) {
        field.options = field.options.map((opt) => {
          if (typeof opt !== "object" || opt === null) {
            return opt;
          }
          if (opt.label === "IEC 61008 Instantaneous") {
            return { ...opt, label: "IEC 61008 Instantanea" };
          }
          if (opt.label === "IEC 61008 Selective S") {
            return { ...opt, label: "IEC 61008 Selectiva S" };
          }
          return opt;
        });
      }
    });
  });
}

const state = {
  selectedTest: TESTS[0].id,
  circuitScenario: "simple",
  params: {},
  selectedNode: null,
  connections: [],
  lastResult: null,
  history: [],
  deviceUi: {
    mode: "measure",
    functionCursor: 0,
    paramCursor: 0,
    paramBackup: null,
    memoryCursor: 0,
    notice: ""
  },
  boardSwitches: {},
  boardSlideIndex: 0,
  circuitSwitches: {},
  boardLeadSelected: null,
  boardConnectionsBySlide: {}
};

const refs = {
  testSelector: document.getElementById("testSelector"),
  circuitSelector: document.getElementById("circuitSelector"),
  paramGrid: document.getElementById("paramGrid"),
  runTestBtn: document.getElementById("runTestBtn"),
  clearWiresBtn: document.getElementById("clearWiresBtn"),
  hintBtn: document.getElementById("hintBtn"),
  iecInfoBtn: document.getElementById("iecInfoBtn"),
  iecCloseBtn: document.getElementById("iecCloseBtn"),
  iecModal: document.getElementById("iecModal"),
  connectionGuide: document.getElementById("connectionGuide"),
  historyList: document.getElementById("historyList"),
  functionLine: document.getElementById("functionLine"),
  statusBadge: document.getElementById("statusBadge"),
  mainResult: document.getElementById("mainResult"),
  subResults: document.getElementById("subResults"),
  optionSnapshot: document.getElementById("optionSnapshot"),
  screenMessage: document.getElementById("screenMessage"),
  clock: document.getElementById("clock"),
  battery: document.getElementById("battery"),
  monitorL: document.getElementById("monitorL"),
  monitorPE: document.getElementById("monitorPE"),
  monitorN: document.getElementById("monitorN"),
  wireLayer: document.getElementById("wireLayer"),
  nodeLayer: document.getElementById("nodeLayer"),
  benchGuides: document.getElementById("benchGuides"),
  activeLeads: document.getElementById("activeLeads"),
  boardTrack: document.getElementById("boardTrack"),
  boardPrevBtn: document.getElementById("boardPrevBtn"),
  boardNextBtn: document.getElementById("boardNextBtn"),
  boardPageLabel: document.getElementById("boardPageLabel"),
  boardWiringHint: document.getElementById("boardWiringHint"),
  boardClearConnectionsBtn: document.getElementById("boardClearConnectionsBtn")
};

function setDeviceMode(mode) {
  state.deviceUi.mode = mode;
}

function clearDeviceNotice() {
  state.deviceUi.notice = "";
}

function setDeviceNotice(text) {
  state.deviceUi.notice = text;
}

function getCurrentTestParams() {
  return state.params[state.selectedTest] || {};
}

function initBoardState() {
  state.boardSwitches = {
    iga: true,
    id: true,
    c1: true,
    c2: true,
    c3: true,
    c4: true,
    c5: true
  };
}

function initCircuitSwitchState() {
  state.circuitSwitches = {};
  document.querySelectorAll(".circuit-switch[data-circuit-switch]").forEach((btn) => {
    const key = btn.getAttribute("data-circuit-switch");
    if (key) state.circuitSwitches[key] = true;
  });
}

function getBoardTargetsForSlide(slideIndex) {
  return [...BOARD_COMMON_TARGETS, ...(BOARD_SCENE_TARGETS[slideIndex] || [])];
}

function ensureBoardSlideConnections(slideIndex) {
  const idx = Number.isFinite(slideIndex) ? slideIndex : 0;
  if (!Array.isArray(state.boardConnectionsBySlide[idx])) {
    state.boardConnectionsBySlide[idx] = [];
  }
  return state.boardConnectionsBySlide[idx];
}

function getActiveBoardSlide() {
  if (!refs.boardTrack) return null;
  return refs.boardTrack.querySelector(".board-slide.is-active");
}

function getActiveBoardSlideIndex() {
  const slide = getActiveBoardSlide();
  if (!slide) return 0;
  const idx = Number(slide.getAttribute("data-board-slide"));
  return Number.isFinite(idx) ? idx : 0;
}

function initBoardConnectionsState() {
  state.boardLeadSelected = null;
  state.boardConnectionsBySlide = {};
  if (!refs.boardTrack) return;
  refs.boardTrack.querySelectorAll(".board-slide[data-board-slide]").forEach((slide) => {
    const idx = Number(slide.getAttribute("data-board-slide"));
    if (Number.isFinite(idx)) {
      state.boardConnectionsBySlide[idx] = [];
    }
  });
}

function buildBoardKpsRack(rackEl) {
  if (!rackEl || rackEl.dataset.ready === "1") return;
  const row = document.createElement("div");
  row.className = "board-kps-row";
  BOARD_KPS_TERMINALS.forEach((terminal) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "board-kps-terminal";
    btn.setAttribute("data-kps-node", terminal.id);
    btn.setAttribute("aria-label", `Borne KPS ${terminal.label}`);
    btn.title = `KPS ${terminal.label}`;

    const dot = document.createElement("span");
    dot.className = "board-kps-dot";
    dot.style.setProperty("--lead-color", terminal.color);
    btn.appendChild(dot);

    const text = document.createElement("span");
    text.textContent = terminal.label;
    btn.appendChild(text);

    row.appendChild(btn);
  });
  rackEl.innerHTML = "";
  rackEl.appendChild(row);
  rackEl.dataset.ready = "1";
}

function buildBoardTargets(slide) {
  if (!slide) return;
  const overlay = slide.querySelector(".board-overlay");
  if (!overlay) return;
  overlay.querySelectorAll(".board-target-node").forEach((node) => node.remove());

  const slideIndex = Number(slide.getAttribute("data-board-slide"));
  const targets = getBoardTargetsForSlide(Number.isFinite(slideIndex) ? slideIndex : 0);
  targets.forEach((target) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "board-target-node";
    btn.style.left = `${target.x}%`;
    btn.style.top = `${target.y}%`;
    btn.style.setProperty("--target-color", target.color || "#f4b032");
    btn.setAttribute("data-target-node", target.id);
    btn.setAttribute("data-target-label", target.label);
    btn.setAttribute("aria-label", target.label);
    btn.title = target.label;
    overlay.appendChild(btn);
  });
}

function initBoardInteractiveConnectors() {
  if (!refs.boardTrack) return;
  refs.boardTrack.querySelectorAll(".board-slide[data-board-slide]").forEach((slide) => {
    buildBoardTargets(slide);
    buildBoardKpsRack(slide.querySelector("[data-board-rack]"));
  });
}

function getCenterRelativeToRoot(element, rootRect) {
  const rect = element.getBoundingClientRect();
  return {
    x: rect.left - rootRect.left + rect.width / 2,
    y: rect.top - rootRect.top + rect.height / 2
  };
}

function renderBoardConnectionHint() {
  if (!refs.boardWiringHint) return;
  const activeConnections = ensureBoardSlideConnections(getActiveBoardSlideIndex());
  if (state.boardLeadSelected) {
    const lead = BOARD_KPS_TERMINALS.find((item) => item.id === state.boardLeadSelected);
    refs.boardWiringHint.textContent = `Borne KPS seleccionado: ${lead ? lead.label : state.boardLeadSelected}. Pulsa ahora un borne del esquema.`;
    return;
  }
  if (activeConnections.length > 0) {
    refs.boardWiringHint.textContent = `Conexiones activas en este circuito: ${activeConnections.length}.`;
    return;
  }
  refs.boardWiringHint.textContent = "Selecciona un borne del KPS y luego un borne del esquema.";
}

function renderBoardConnections() {
  if (!refs.boardTrack) return;

  const activeSlide = getActiveBoardSlide();
  const activeIndex = getActiveBoardSlideIndex();
  const activeConnections = ensureBoardSlideConnections(activeIndex);

  refs.boardTrack.querySelectorAll(".board-kps-terminal[data-kps-node]").forEach((btn) => {
    const nodeId = btn.getAttribute("data-kps-node");
    const selected = nodeId === state.boardLeadSelected;
    btn.classList.toggle("active", selected);
    btn.setAttribute("aria-pressed", selected ? "true" : "false");
  });

  refs.boardTrack.querySelectorAll(".board-target-node[data-target-node]").forEach((btn) => {
    btn.classList.remove("connected");
  });

  if (activeSlide) {
    const connectedTargets = new Set(activeConnections.map((conn) => conn.target));
    activeSlide.querySelectorAll(".board-target-node[data-target-node]").forEach((btn) => {
      const targetId = btn.getAttribute("data-target-node");
      const isConnected = connectedTargets.has(targetId);
      btn.classList.toggle("connected", isConnected);
      const baseLabel = btn.getAttribute("data-target-label") || targetId;
      btn.title = isConnected ? `${baseLabel} (conectado)` : baseLabel;
    });
  }

  refs.boardTrack.querySelectorAll(".board-wire-layer").forEach((layer) => {
    layer.innerHTML = "";
  });

  if (activeSlide) {
    const workspace = activeSlide.querySelector(".board-workspace");
    const wireLayer = activeSlide.querySelector(".board-wire-layer");
    if (workspace && wireLayer) {
      const rootRect = workspace.getBoundingClientRect();
      const svgNS = "http://www.w3.org/2000/svg";

      activeConnections.forEach((connection) => {
        const sourceNode = activeSlide.querySelector(`.board-kps-terminal[data-kps-node="${connection.source}"]`);
        const targetNode = activeSlide.querySelector(`.board-target-node[data-target-node="${connection.target}"]`);
        if (!sourceNode || !targetNode) return;

        const sourcePoint = getCenterRelativeToRoot(sourceNode, rootRect);
        const targetPoint = getCenterRelativeToRoot(targetNode, rootRect);
        const spanY = Math.max(32, sourcePoint.y - targetPoint.y);
        const c1y = sourcePoint.y - spanY * 0.35;
        const c2y = targetPoint.y + spanY * 0.25;

        const path = document.createElementNS(svgNS, "path");
        path.setAttribute("class", "board-wire");
        path.setAttribute(
          "d",
          `M ${sourcePoint.x.toFixed(1)} ${sourcePoint.y.toFixed(1)} C ${sourcePoint.x.toFixed(1)} ${c1y.toFixed(1)}, ${targetPoint.x.toFixed(1)} ${c2y.toFixed(1)}, ${targetPoint.x.toFixed(1)} ${targetPoint.y.toFixed(1)}`
        );
        path.setAttribute("stroke", connection.color);
        wireLayer.appendChild(path);
      });
    }
  }

  renderBoardConnectionHint();
}

function selectBoardLead(nodeId) {
  if (!nodeId) return;
  state.boardLeadSelected = state.boardLeadSelected === nodeId ? null : nodeId;
  renderBoardConnections();
}

function connectBoardLeadToTarget(targetId) {
  if (!targetId || !state.boardLeadSelected) {
    renderBoardConnectionHint();
    return;
  }
  const slideIndex = getActiveBoardSlideIndex();
  const connections = ensureBoardSlideConnections(slideIndex);
  const key = `${state.boardLeadSelected}|${targetId}`;
  const existing = connections.findIndex((connection) => connection.key === key);
  if (existing >= 0) {
    connections.splice(existing, 1);
  } else {
    const terminal = BOARD_KPS_TERMINALS.find((item) => item.id === state.boardLeadSelected);
    connections.push({
      key,
      source: state.boardLeadSelected,
      target: targetId,
      color: terminal ? terminal.color : "#2f9f49"
    });
  }
  renderBoardConnections();
}

function clearBoardConnectionsForActiveSlide() {
  const slideIndex = getActiveBoardSlideIndex();
  state.boardConnectionsBySlide[slideIndex] = [];
  state.boardLeadSelected = null;
  renderBoardConnections();
}

function getBoardLoadStates() {
  const sourceOn = Boolean(state.boardSwitches.iga && state.boardSwitches.id);
  const out = {};
  Object.entries(BOARD_LOAD_TO_BREAKER).forEach(([loadKey, breakerKey]) => {
    out[loadKey] = sourceOn && Boolean(state.boardSwitches[breakerKey]);
  });
  return out;
}

function getLampStateForSlide(slideIndex) {
  const sourceOn = Boolean(state.boardSwitches.iga && state.boardSwitches.id && state.boardSwitches.c1);
  if (!sourceOn) return false;
  if (slideIndex === 0) return Boolean(state.circuitSwitches.s0a);
  if (slideIndex === 1) return Boolean(state.circuitSwitches.s1a) !== Boolean(state.circuitSwitches.s1b);
  if (slideIndex === 2) return Boolean(state.circuitSwitches.s2a) !== Boolean(state.circuitSwitches.s2b);
  return false;
}

function renderBoardCarousel() {
  if (!refs.boardTrack) return;
  const slides = refs.boardTrack.querySelectorAll(".board-slide");
  const total = slides.length;
  if (!total) return;

  const normalizedIndex = ((state.boardSlideIndex % total) + total) % total;
  state.boardSlideIndex = normalizedIndex;

  slides.forEach((slide, idx) => {
    const isActive = idx === normalizedIndex;
    slide.classList.toggle("is-active", isActive);
    slide.hidden = !isActive;
  });

  if (refs.boardPageLabel) {
    refs.boardPageLabel.textContent = `${normalizedIndex + 1} / ${total}`;
  }

  window.requestAnimationFrame(renderBoardConnections);
}

function shiftBoardCarousel(step) {
  state.boardSlideIndex += step;
  state.boardLeadSelected = null;
  renderBoardCarousel();
}

function renderCircuitSwitches() {
  document.querySelectorAll(".circuit-switch[data-circuit-switch]").forEach((btn) => {
    const key = btn.getAttribute("data-circuit-switch");
    const isOn = Boolean(state.circuitSwitches[key]);
    btn.classList.toggle("on", isOn);
    btn.classList.toggle("off", !isOn);
    btn.setAttribute("aria-pressed", isOn ? "true" : "false");
    const label = btn.getAttribute("data-label") || key || "S";
    btn.title = `${label}: ${isOn ? "ON" : "OFF"}`;
  });

  document.querySelectorAll(".lamp-indicator[data-lamp-slide]").forEach((lamp) => {
    const slideIndex = Number(lamp.getAttribute("data-lamp-slide"));
    const isOn = getLampStateForSlide(slideIndex);
    lamp.classList.toggle("on", isOn);
    lamp.classList.toggle("off", !isOn);
  });
}

function renderBoardPanel() {
  const switchButtons = document.querySelectorAll(".board-switch[data-switch]");
  if (!switchButtons.length) return;

  switchButtons.forEach((btn) => {
    const key = btn.getAttribute("data-switch");
    const isOn = Boolean(state.boardSwitches[key]);
    btn.classList.toggle("on", isOn);
    btn.classList.toggle("off", !isOn);
    btn.setAttribute("data-state", isOn ? "ON" : "OFF");
    btn.setAttribute("aria-pressed", isOn ? "true" : "false");
    const label = BOARD_SWITCH_META[key] ? BOARD_SWITCH_META[key].label : key;
    btn.textContent = "";
    btn.title = `${label}: ${isOn ? "ON" : "OFF"}`;
  });
  renderCircuitSwitches();
}

function toggleBoardSwitch(key) {
  if (!(key in state.boardSwitches)) return;
  state.boardSwitches[key] = !state.boardSwitches[key];
  renderBoardPanel();
}

function toggleCircuitSwitch(key) {
  if (!(key in state.circuitSwitches)) return;
  state.circuitSwitches[key] = !state.circuitSwitches[key];
  renderBoardPanel();
}

function resetBoardState() {
  initBoardState();
  renderBoardPanel();
}

function cloneParamsSnapshot(testId) {
  return JSON.parse(JSON.stringify(state.params[testId] || {}));
}

function optionValueForFieldOption(option) {
  return typeof option === "object" && option !== null ? option.value : option;
}

function optionLabelForFieldValue(field, value) {
  if (!Array.isArray(field.options)) return String(value);
  const match = field.options.find((opt) => String(optionValueForFieldOption(opt)) === String(value));
  if (!match) return String(value);
  return typeof match === "object" && match !== null ? match.label : String(match);
}

function enterFunctionMenu() {
  state.deviceUi.functionCursor = getSelectedTestIndex();
  setDeviceMode("function_menu");
  setDeviceNotice("Selecciona funcion");
  renderScreen();
}

function enterParamMenu() {
  const test = getTestById(state.selectedTest);
  if (!test || test.params.length === 0) {
    setDeviceNotice("Sin parametros en esta funcion");
    renderScreen();
    return;
  }
  state.deviceUi.paramCursor = 0;
  state.deviceUi.paramBackup = cloneParamsSnapshot(state.selectedTest);
  setDeviceMode("param_menu");
  setDeviceNotice("Editar parametros");
  renderScreen();
}

function enterMemoryView() {
  state.deviceUi.memoryCursor = 0;
  setDeviceMode("memory");
  setDeviceNotice("Memoria de resultados");
  renderScreen();
}

function exitToMeasure() {
  setDeviceMode("measure");
  state.deviceUi.paramBackup = null;
  clearDeviceNotice();
  renderScreen();
}

function adjustCurrentParamValue(delta) {
  const test = getTestById(state.selectedTest);
  if (!test || test.params.length === 0) return;

  const idx = state.deviceUi.paramCursor;
  const field = test.params[idx];
  if (!field) return;

  const params = getCurrentTestParams();
  if (field.type === "number") {
    const step = Number(field.step || 1);
    const min = typeof field.min === "number" ? field.min : -Infinity;
    const max = typeof field.max === "number" ? field.max : Infinity;
    let next = Number(params[field.key] ?? field.default ?? 0) + delta * step;
    next = Math.max(min, Math.min(max, next));
    params[field.key] = Number(next.toFixed(6));
  } else if (field.type === "select" && Array.isArray(field.options) && field.options.length > 0) {
    const values = field.options.map((opt) => optionValueForFieldOption(opt));
    const currentIndex = Math.max(0, values.findIndex((v) => String(v) === String(params[field.key])));
    const nextIndex = ((currentIndex + delta) % values.length + values.length) % values.length;
    params[field.key] = values[nextIndex];
  }

  const recommended = getRecommendedScenarioForCurrentTest();
  if (recommended !== state.circuitScenario) {
    setCircuitScenario(recommended, true);
  } else {
    renderGuide();
    renderNodes();
    renderParams();
    renderScreen();
  }
}

function applyCompensationAction() {
  const test = getTestById(state.selectedTest);
  if (!test) return;
  const field = test.params.find((p) => p.key === "leadComp");
  if (!field) {
    setDeviceNotice("COMP solo disponible en R baja");
    renderScreen();
    return;
  }
  const params = getCurrentTestParams();
  params.leadComp = String(params.leadComp) === "ON" ? "OFF" : "ON";
  renderParams();
  setDeviceNotice(`Compensacion: ${params.leadComp}`);
  renderScreen();
}

function getSoftKeyLegend() {
  if (state.deviceUi.mode === "function_menu") {
    return "R1=OK  R3=ESC  FCT=SALIR";
  }
  if (state.deviceUi.mode === "param_menu") {
    return "R1=OK  R3=CANCEL  LEFT/RIGHT=VALOR";
  }
  if (state.deviceUi.mode === "memory") {
    return "R1=BORRAR  R3=SALIR";
  }
  return "R1=SET  R2=MEM  R3=ESCENA";
}

function getTestById(id) {
  return TESTS.find((t) => t.id === id);
}

function initParams() {
  TESTS.forEach((test) => {
    state.params[test.id] = {};
    test.params.forEach((field) => {
      state.params[test.id][field.key] = field.default;
    });
  });
}

function wireExists(a, b) {
  const key = pairKey(a, b);
  return state.connections.findIndex((c) => c.key === key);
}

function addOrRemoveConnection(a, b) {
  const existing = wireExists(a, b);
  if (existing >= 0) {
    state.connections.splice(existing, 1);
    return;
  }
  state.connections.push({
    a,
    b,
    key: pairKey(a, b),
    color: LEAD_COLORS[state.connections.length % LEAD_COLORS.length]
  });
}

function getRequiredAlternatives(test, params) {
  return test.required(params);
}

function validateConnections(test, params) {
  const alternatives = getRequiredAlternatives(test, params);
  const userSet = new Set(state.connections.map((c) => c.key));

  let bestMissing = [];
  for (const option of alternatives) {
    const missing = option.filter((pair) => !userSet.has(pairKey(pair[0], pair[1])));
    if (missing.length === 0) {
      return { ok: true, missing: [], matched: option };
    }
    if (bestMissing.length === 0 || missing.length < bestMissing.length) {
      bestMissing = missing;
    }
  }

  return { ok: false, missing: bestMissing, matched: null };
}

function updateClock() {
  refs.clock.textContent = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function getSelectedTestIndex() {
  const index = TESTS.findIndex((test) => test.id === state.selectedTest);
  return index >= 0 ? index : 0;
}

function normalizeIndex(index) {
  const total = TESTS.length;
  return ((index % total) + total) % total;
}

function setSelectedTestByIndex(index, keepResult = false) {
  const normalized = normalizeIndex(index);
  const next = TESTS[normalized];
  state.deviceUi.functionCursor = normalized;
  if (next.id === state.selectedTest && keepResult) {
    return;
  }
  state.selectedTest = next.id;
  state.circuitScenario = getRecommendedScenarioForCurrentTest();
  state.selectedNode = null;
  state.connections = [];
  if (!keepResult) {
    state.lastResult = null;
  }
  renderSelector();
  renderCircuitSelector();
  renderParams();
  drawBenchGuides();
  renderGuide();
  renderNodes();
  renderWires();
  renderActiveLeads();
  renderScreen();
}

function setSelectedTestById(id) {
  const index = TESTS.findIndex((test) => test.id === id);
  if (index >= 0) {
    setSelectedTestByIndex(index);
  }
}

function renderSelector() {
  refs.testSelector.innerHTML = "";
  TESTS.forEach((test) => {
    const option = document.createElement("option");
    option.value = test.id;
    option.textContent = test.label;
    refs.testSelector.appendChild(option);
  });
  refs.testSelector.value = state.selectedTest;
}

function renderCircuitSelector() {
  if (!refs.circuitSelector) return;
  refs.circuitSelector.innerHTML = "";
  Object.entries(CIRCUIT_SCENARIOS).forEach(([id, scenario]) => {
    const option = document.createElement("option");
    option.value = id;
    option.textContent = scenario.label;
    refs.circuitSelector.appendChild(option);
  });
  refs.circuitSelector.value = state.circuitScenario;
}

function getRecommendedScenarioForCurrentTest() {
  const test = getTestById(state.selectedTest);
  const params = state.params[state.selectedTest] || {};
  if (!test) return "simple";

  if (["insulation", "r_low", "continuity"].includes(test.id)) {
    return "simple";
  }
  if (test.id === "phase_sequence") {
    return "trifasico";
  }
  if (test.id === "line_impedance") {
    return getLineImpedanceCircuit(params) === "L-L" ? "trifasico" : "socket";
  }
  if (test.id === "voltage_frequency") {
    if (typeof params.nominal === "number") {
      return Number(params.nominal) === 400 ? "trifasico" : "socket";
    }
    return state.circuitScenario === "trifasico" ? "trifasico" : "socket";
  }
  if (["earth_re_4w", "earth_re_3w", "earth_ro"].includes(test.id)) {
    return "tierra";
  }
  if (["rcd_contact", "rcd_trip_time", "rcd_trip_current", "rcd_auto", "loop", "loop_rcd"].includes(test.id)) {
    return "socket";
  }
  return "simple";
}

function setCircuitScenario(scenarioId, clearConnections = true) {
  if (!CIRCUIT_SCENARIOS[scenarioId]) return;
  state.circuitScenario = scenarioId;
  state.selectedNode = null;
  if (clearConnections) {
    state.connections = [];
  } else {
    state.connections = state.connections.filter((wire) => nodeIsVisible(wire.a) && nodeIsVisible(wire.b));
  }
  renderCircuitSelector();
  drawBenchGuides();
  renderGuide();
  renderNodes();
  renderWires();
  renderActiveLeads();
  renderScreen();
}

function openIecModal() {
  if (!refs.iecModal) return;
  refs.iecModal.hidden = false;
}

function closeIecModal() {
  if (!refs.iecModal) return;
  refs.iecModal.hidden = true;
}

function renderParams() {
  const test = getTestById(state.selectedTest);
  const values = state.params[state.selectedTest];
  refs.paramGrid.innerHTML = "";

  test.params.forEach((field) => {
    const wrap = document.createElement("div");
    wrap.className = "param-field";

    const lab = document.createElement("label");
    lab.textContent = field.label;
    lab.htmlFor = `param-${field.key}`;
    wrap.appendChild(lab);

    let input;
    if (field.type === "select") {
      input = document.createElement("select");
      field.options.forEach((opt) => {
        const option = document.createElement("option");
        const val = typeof opt === "object" ? opt.value : opt;
        option.value = String(val);
        option.textContent = typeof opt === "object" ? opt.label : String(opt);
        input.appendChild(option);
      });
    } else {
      input = document.createElement("input");
      input.type = "number";
      input.min = field.min;
      input.max = field.max;
      input.step = field.step || 1;
    }

    input.id = `param-${field.key}`;
    input.value = String(values[field.key]);
    input.addEventListener("change", (event) => {
      const raw = event.target.value;
      if (field.type === "number") {
        state.params[state.selectedTest][field.key] = Number(raw);
      } else if (typeof field.default === "number") {
        state.params[state.selectedTest][field.key] = Number(raw);
      } else {
        state.params[state.selectedTest][field.key] = raw;
      }
      const recommended = getRecommendedScenarioForCurrentTest();
      if (recommended !== state.circuitScenario) {
        setCircuitScenario(recommended, true);
      } else {
        renderGuide();
        renderScreen();
        renderNodes();
      }
    });

    wrap.appendChild(input);
    refs.paramGrid.appendChild(wrap);
  });
}

function drawBenchGuides() {
  const svgNS = "http://www.w3.org/2000/svg";
  const xlinkNS = "http://www.w3.org/1999/xlink";
  const scenario = getScenario();
  refs.benchGuides.innerHTML = "";

  const meterArea = document.createElementNS(svgNS, "rect");
  meterArea.setAttribute("x", "38");
  meterArea.setAttribute("y", "62");
  meterArea.setAttribute("width", "220");
  meterArea.setAttribute("height", "390");
  meterArea.setAttribute("rx", "16");
  meterArea.setAttribute("fill", "#f4f8ff");
  meterArea.setAttribute("stroke", "#bcd0eb");
  refs.benchGuides.appendChild(meterArea);

  const circuitImage = document.createElementNS(svgNS, "image");
  circuitImage.setAttribute("x", "300");
  circuitImage.setAttribute("y", "70");
  circuitImage.setAttribute("width", "580");
  circuitImage.setAttribute("height", "700");
  circuitImage.setAttribute("href", scenario.image);
  circuitImage.setAttributeNS(xlinkNS, "xlink:href", scenario.image);
  circuitImage.setAttribute("preserveAspectRatio", "xMidYMid meet");
  refs.benchGuides.appendChild(circuitImage);

  const leftLabel = document.createElementNS(svgNS, "text");
  leftLabel.setAttribute("x", "50");
  leftLabel.setAttribute("y", "40");
  leftLabel.setAttribute("class", "bench-label");
  leftLabel.textContent = "Bornes del equipo";
  refs.benchGuides.appendChild(leftLabel);

  const rightLabel = document.createElementNS(svgNS, "text");
  rightLabel.setAttribute("x", "530");
  rightLabel.setAttribute("y", "40");
  rightLabel.setAttribute("class", "bench-label");
  rightLabel.textContent = `Circuito: ${scenario.label}`;
  refs.benchGuides.appendChild(rightLabel);
}

function renderNodes() {
  const svgNS = "http://www.w3.org/2000/svg";
  const test = getTestById(state.selectedTest);
  const params = state.params[state.selectedTest];
  const expectedPairs = getRequiredAlternatives(test, params)[0] || [];
  const expectedNodeSet = new Set(expectedPairs.flat());

  refs.nodeLayer.innerHTML = "";
  NODE_DEFS.forEach((nodeDef) => {
    if (!nodeIsVisible(nodeDef.id)) {
      return;
    }
    const node = getNodePosition(nodeDef.id);
    const g = document.createElementNS(svgNS, "g");
    g.setAttribute("class", "node-group");
    if (state.selectedNode === nodeDef.id) {
      g.classList.add("selected");
    }
    if (expectedNodeSet.has(nodeDef.id)) {
      g.classList.add("expected");
    }

    const circle = document.createElementNS(svgNS, "circle");
    circle.setAttribute("cx", String(node.x));
    circle.setAttribute("cy", String(node.y));
    circle.setAttribute("r", "15");
    circle.setAttribute("fill", node.fill);
    circle.setAttribute("class", "node-circle");
    g.appendChild(circle);

    const text = document.createElementNS(svgNS, "text");
    text.setAttribute("x", String(node.x + (node.group === "meter" ? 22 : -22)));
    text.setAttribute("y", String(node.y + 4));
    text.setAttribute("text-anchor", node.group === "meter" ? "start" : "end");
    text.setAttribute("class", "node-label");
    text.textContent = node.label;
    g.appendChild(text);

    g.addEventListener("click", () => handleNodeClick(nodeDef.id));
    refs.nodeLayer.appendChild(g);
  });
}

function renderWires() {
  const svgNS = "http://www.w3.org/2000/svg";
  refs.wireLayer.innerHTML = "";
  state.connections.forEach((wire) => {
    if (!nodeIsVisible(wire.a) || !nodeIsVisible(wire.b)) return;
    const from = getNodePosition(wire.a);
    const to = getNodePosition(wire.b);
    if (!from || !to) return;
    const c1 = from.x < to.x ? from.x + 170 : from.x - 170;
    const c2 = to.x < from.x ? to.x + 170 : to.x - 170;
    const path = document.createElementNS(svgNS, "path");
    path.setAttribute("class", "wire");
    path.setAttribute(
      "d",
      `M ${from.x} ${from.y} C ${c1} ${from.y}, ${c2} ${to.y}, ${to.x} ${to.y}`
    );
    path.setAttribute("stroke", wire.color);
    refs.wireLayer.appendChild(path);
  });
}

function renderActiveLeads() {
  refs.activeLeads.innerHTML = "";
  if (state.connections.length === 0) {
    const li = document.createElement("li");
    li.textContent = "Sin cables conectados";
    refs.activeLeads.appendChild(li);
    return;
  }

  state.connections.forEach((wire) => {
    const li = document.createElement("li");
    li.textContent = pairLabel([wire.a, wire.b]);
    const remove = document.createElement("button");
    remove.type = "button";
    remove.textContent = "x";
    remove.addEventListener("click", () => {
      state.connections = state.connections.filter((c) => c.key !== wire.key);
      renderWires();
      renderActiveLeads();
      renderScreen();
    });
    li.appendChild(remove);
    refs.activeLeads.appendChild(li);
  });
}

function renderGuide() {
  const test = getTestById(state.selectedTest);
  const params = state.params[state.selectedTest];
  const alternatives = getRequiredAlternatives(test, params);
  refs.connectionGuide.innerHTML = "";

  const escenario = document.createElement("li");
  escenario.textContent = `Escenario recomendado: ${CIRCUIT_SCENARIOS[getRecommendedScenarioForCurrentTest()].label}`;
  refs.connectionGuide.appendChild(escenario);

  alternatives.forEach((alt, index) => {
    const li = document.createElement("li");
    const prefix = alternatives.length > 1 ? `Opcion ${index + 1}: ` : "";
    li.textContent = `${prefix}${alt.map((pair) => pairLabel(pair)).join(" | ")}`;
    refs.connectionGuide.appendChild(li);
  });
}

function monitorVoltageForMeterTerminal(terminalId) {
  const liveNodes = new Set(["SOCKET_L", "PHASE_L1", "PHASE_L2", "PHASE_L3", "DUT_L"]);
  for (const wire of state.connections) {
    if ((wire.a === terminalId && liveNodes.has(wire.b)) || (wire.b === terminalId && liveNodes.has(wire.a))) {
      return 230;
    }
  }
  return 0;
}

function refreshElectricalMonitor() {
  refs.monitorL.textContent = `L: ${monitorVoltageForMeterTerminal("M_L")} V`;
  refs.monitorPE.textContent = `PE: ${monitorVoltageForMeterTerminal("M_PE")} V`;
  refs.monitorN.textContent = `N: ${monitorVoltageForMeterTerminal("M_N")} V`;
  refs.battery.textContent = Math.random() > 0.03 ? "||||" : "|||";
}

function renderScreen() {
  const test = getTestById(state.selectedTest);
  const params = getCurrentTestParams();
  const uiMode = state.deviceUi.mode;

  refs.optionSnapshot.innerHTML = "";

  if (uiMode === "function_menu") {
    refs.functionLine.textContent = "MENU FUNC";
    refs.statusBadge.className = "status ready";
    refs.statusBadge.textContent = "MENU";
    refs.mainResult.textContent = "Seleccion funcion";
    refs.subResults.innerHTML = "";
    for (let offset = -1; offset <= 2; offset += 1) {
      const idx = normalizeIndex(state.deviceUi.functionCursor + offset);
      const label = TESTS[idx].label;
      const line = document.createElement("div");
      line.textContent = `${offset === 0 ? ">" : " "} ${label}`;
      refs.subResults.appendChild(line);
    }
    refs.screenMessage.textContent = state.deviceUi.notice || "UP/DOWN para cambiar, TEST o R1 para entrar";
    const row = document.createElement("div");
    row.textContent = getSoftKeyLegend();
    refs.optionSnapshot.appendChild(row);
    refreshElectricalMonitor();
    return;
  }

  if (uiMode === "param_menu") {
    refs.functionLine.textContent = `${test.screenTitle} SET`;
    refs.statusBadge.className = "status ready";
    refs.statusBadge.textContent = "SET";
    refs.mainResult.textContent = "Parametros";
    refs.subResults.innerHTML = "";
    test.params.slice(0, 4).forEach((field, idx) => {
      const line = document.createElement("div");
      const value = optionLabelForFieldValue(field, params[field.key]);
      line.textContent = `${idx === state.deviceUi.paramCursor ? ">" : " "} ${field.label}: ${value}`;
      refs.subResults.appendChild(line);
    });
    refs.screenMessage.textContent = state.deviceUi.notice || "LEFT/RIGHT cambia valor, R1 guarda";
    const row = document.createElement("div");
    row.textContent = getSoftKeyLegend();
    refs.optionSnapshot.appendChild(row);
    refreshElectricalMonitor();
    return;
  }

  if (uiMode === "memory") {
    refs.functionLine.textContent = "MEMORIA";
    refs.statusBadge.className = "status ready";
    refs.statusBadge.textContent = "MEM";
    refs.mainResult.textContent = "Ultimas medidas";
    refs.subResults.innerHTML = "";
    if (state.history.length === 0) {
      const line = document.createElement("div");
      line.textContent = "Sin registros";
      refs.subResults.appendChild(line);
    } else {
      const max = Math.min(4, state.history.length);
      for (let i = 0; i < max; i += 1) {
        const entry = state.history[i];
        const line = document.createElement("div");
        line.textContent = `${i === state.deviceUi.memoryCursor ? ">" : " "} ${entry.time} ${entry.main}`;
        refs.subResults.appendChild(line);
      }
    }
    refs.screenMessage.textContent = state.deviceUi.notice || "R1 borra, R3 vuelve";
    const row = document.createElement("div");
    row.textContent = getSoftKeyLegend();
    refs.optionSnapshot.appendChild(row);
    refreshElectricalMonitor();
    return;
  }

  refs.functionLine.textContent = test.screenTitle;
  if (!state.lastResult || state.lastResult.testId !== state.selectedTest) {
    refs.statusBadge.className = "status ready";
    refs.statusBadge.textContent = "READY";
    refs.mainResult.textContent = `${test.screenTitle}: ---`;
    refs.subResults.innerHTML = "";
    refs.screenMessage.textContent = state.deviceUi.notice || "Pulsa TEST para iniciar la medida";
  } else {
    refs.statusBadge.className = `status ${state.lastResult.status}`;
    refs.statusBadge.textContent = state.lastResult.status.toUpperCase();
    refs.mainResult.textContent = state.lastResult.main;
    refs.subResults.innerHTML = "";
    state.lastResult.subs.forEach((line) => {
      const div = document.createElement("div");
      div.textContent = line;
      refs.subResults.appendChild(div);
    });
    refs.screenMessage.textContent = state.deviceUi.notice || state.lastResult.message;
  }

  test.params.slice(0, 4).forEach((field) => {
    const row = document.createElement("div");
    row.textContent = `${field.key}: ${optionLabelForFieldValue(field, params[field.key])}`;
    refs.optionSnapshot.appendChild(row);
  });
  const legendRow = document.createElement("div");
  legendRow.textContent = getSoftKeyLegend();
  refs.optionSnapshot.appendChild(legendRow);
  refreshElectricalMonitor();
}

function renderHistory() {
  refs.historyList.innerHTML = "";
  if (state.history.length === 0) {
    const li = document.createElement("li");
    li.textContent = "Aun no hay pruebas ejecutadas";
    refs.historyList.appendChild(li);
    return;
  }

  state.history.slice(0, 8).forEach((entry) => {
    const li = document.createElement("li");
    const statusEs = entry.status === "pass" ? "APTO" : entry.status === "fail" ? "NO APTO" : "AVISO";
    li.textContent = `${entry.time} - ${entry.test} - ${statusEs} - ${entry.main}`;
    refs.historyList.appendChild(li);
  });
}

function sideOfNode(nodeId) {
  return nodeId.startsWith("M_") ? "meter" : "target";
}

function handleNodeClick(nodeId) {
  if (!state.selectedNode) {
    state.selectedNode = nodeId;
    renderNodes();
    return;
  }

  if (state.selectedNode === nodeId) {
    state.selectedNode = null;
    renderNodes();
    return;
  }

  const firstSide = sideOfNode(state.selectedNode);
  const secondSide = sideOfNode(nodeId);
  if (firstSide === secondSide) {
    state.selectedNode = nodeId;
    renderNodes();
    return;
  }

  addOrRemoveConnection(state.selectedNode, nodeId);
  state.selectedNode = null;
  renderNodes();
  renderWires();
  renderActiveLeads();
  renderScreen();
}

function runCurrentTest() {
  const test = getTestById(state.selectedTest);
  const params = state.params[state.selectedTest];
  const validation = validateConnections(test, params);

  if (!validation.ok) {
    const missing = validation.missing.length
      ? validation.missing.map((pair) => pairLabel(pair)).join(" | ")
      : "No coincide el patron de conexion requerido";
    state.lastResult = {
      testId: state.selectedTest,
      status: "warn",
      main: "Error de conexion",
      subs: ["Conecta los cables requeridos", missing],
      message: "Medicion bloqueada: conexion incorrecta"
    };
    renderScreen();
    return;
  }

  const result = test.run(params);
  state.lastResult = { testId: state.selectedTest, ...result };
  state.history.unshift({
    time: timestamp(),
    test: test.screenTitle,
    status: result.status,
    main: result.main
  });
  state.history = state.history.slice(0, 20);
  renderScreen();
  renderHistory();
}

function applyHintPulse() {
  const nodes = refs.nodeLayer.querySelectorAll(".node-group.expected");
  nodes.forEach((node) => node.classList.add("selected"));
  window.setTimeout(() => {
    nodes.forEach((node) => node.classList.remove("selected"));
  }, 800);
}

function clearAllWires() {
  state.connections = [];
  state.selectedNode = null;
  renderNodes();
  renderWires();
  renderActiveLeads();
  renderScreen();
}

function cycleScenario(step) {
  const ids = Object.keys(CIRCUIT_SCENARIOS);
  const current = ids.indexOf(state.circuitScenario);
  const base = current >= 0 ? current : 0;
  const next = (base + step + ids.length) % ids.length;
  setCircuitScenario(ids[next], true);
}

function powerResetDevice() {
  state.lastResult = null;
  state.history = [];
  state.deviceUi.functionCursor = getSelectedTestIndex();
  state.deviceUi.paramCursor = 0;
  state.deviceUi.memoryCursor = 0;
  state.deviceUi.paramBackup = null;
  resetBoardState();
  clearAllWires();
  renderHistory();
  renderScreen();
}

function handleMachineKeyAction(action) {
  const legacyMap = {
    "run-test": "test-key",
    hint: "hlp-key",
    "clear-wires": "mem-key",
    "open-iec": "r1-key",
    "prev-test": "up-key",
    "next-test": "down-key",
    "next-scenario": "fct-key",
    "power-reset": "power-key"
  };
  const mappedAction = legacyMap[action] || action;

  const uiMode = state.deviceUi.mode;
  const test = getTestById(state.selectedTest);

  if (mappedAction === "power-key") {
    powerResetDevice();
    setDeviceMode("measure");
    setDeviceNotice("Equipo reiniciado");
    renderScreen();
    return;
  }

  if (uiMode === "function_menu") {
    if (mappedAction === "up-key" || mappedAction === "left-key") {
      state.deviceUi.functionCursor = normalizeIndex(state.deviceUi.functionCursor - 1);
      clearDeviceNotice();
      renderScreen();
      return;
    }
    if (mappedAction === "down-key" || mappedAction === "right-key") {
      state.deviceUi.functionCursor = normalizeIndex(state.deviceUi.functionCursor + 1);
      clearDeviceNotice();
      renderScreen();
      return;
    }
    if (mappedAction === "test-key" || mappedAction === "r1-key") {
      setSelectedTestByIndex(state.deviceUi.functionCursor, true);
      setDeviceMode("measure");
      setDeviceNotice("Funcion seleccionada");
      renderScreen();
      return;
    }
    if (mappedAction === "r3-key" || mappedAction === "fct-key") {
      exitToMeasure();
      return;
    }
    return;
  }

  if (uiMode === "param_menu") {
    const paramCount = test ? test.params.length : 0;
    if (paramCount === 0) {
      exitToMeasure();
      return;
    }
    if (mappedAction === "up-key") {
      state.deviceUi.paramCursor = ((state.deviceUi.paramCursor - 1) % paramCount + paramCount) % paramCount;
      clearDeviceNotice();
      renderScreen();
      return;
    }
    if (mappedAction === "down-key") {
      state.deviceUi.paramCursor = (state.deviceUi.paramCursor + 1) % paramCount;
      clearDeviceNotice();
      renderScreen();
      return;
    }
    if (mappedAction === "left-key") {
      adjustCurrentParamValue(-1);
      return;
    }
    if (mappedAction === "right-key" || mappedAction === "comp-key") {
      adjustCurrentParamValue(1);
      return;
    }
    if (mappedAction === "r1-key" || mappedAction === "test-key" || mappedAction === "fct-key") {
      setDeviceMode("measure");
      setDeviceNotice("Parametros guardados");
      state.deviceUi.paramBackup = null;
      renderScreen();
      return;
    }
    if (mappedAction === "r3-key") {
      if (state.deviceUi.paramBackup) {
        state.params[state.selectedTest] = { ...state.deviceUi.paramBackup };
      }
      state.deviceUi.paramBackup = null;
      renderParams();
      renderGuide();
      setDeviceMode("measure");
      setDeviceNotice("Edicion cancelada");
      renderScreen();
      return;
    }
    return;
  }

  if (uiMode === "memory") {
    if (state.history.length > 0 && (mappedAction === "up-key" || mappedAction === "left-key")) {
      state.deviceUi.memoryCursor = ((state.deviceUi.memoryCursor - 1) % state.history.length + state.history.length) % state.history.length;
      clearDeviceNotice();
      renderScreen();
      return;
    }
    if (state.history.length > 0 && (mappedAction === "down-key" || mappedAction === "right-key")) {
      state.deviceUi.memoryCursor = (state.deviceUi.memoryCursor + 1) % state.history.length;
      clearDeviceNotice();
      renderScreen();
      return;
    }
    if (mappedAction === "r1-key") {
      state.history = [];
      state.deviceUi.memoryCursor = 0;
      renderHistory();
      setDeviceNotice("Memoria borrada");
      renderScreen();
      return;
    }
    if (mappedAction === "r3-key" || mappedAction === "mem-key" || mappedAction === "test-key") {
      exitToMeasure();
      return;
    }
    return;
  }

  if (mappedAction === "test-key") {
    clearDeviceNotice();
    runCurrentTest();
    return;
  }
  if (mappedAction === "up-key" || mappedAction === "left-key") {
    clearDeviceNotice();
    setSelectedTestByIndex(getSelectedTestIndex() - 1, true);
    return;
  }
  if (mappedAction === "down-key" || mappedAction === "right-key") {
    clearDeviceNotice();
    setSelectedTestByIndex(getSelectedTestIndex() + 1, true);
    return;
  }
  if (mappedAction === "mem-key" || mappedAction === "r2-key") {
    enterMemoryView();
    return;
  }
  if (mappedAction === "hlp-key") {
    applyHintPulse();
    setDeviceNotice("Mostrando pista");
    renderScreen();
    return;
  }
  if (mappedAction === "comp-key") {
    applyCompensationAction();
    return;
  }
  if (mappedAction === "fct-key") {
    enterFunctionMenu();
    return;
  }
  if (mappedAction === "r1-key") {
    enterParamMenu();
    return;
  }
  if (mappedAction === "r3-key") {
    cycleScenario(1);
    setDeviceNotice(`Escenario: ${getScenario().label}`);
    renderScreen();
    return;
  }
}

function bindEvents() {
  refs.testSelector.addEventListener("change", (event) => {
    setDeviceMode("measure");
    clearDeviceNotice();
    setSelectedTestById(event.target.value);
  });
  if (refs.circuitSelector) {
    refs.circuitSelector.addEventListener("change", (event) => {
      setDeviceMode("measure");
      clearDeviceNotice();
      setCircuitScenario(event.target.value, true);
    });
  }

  refs.runTestBtn.addEventListener("click", () => {
    setDeviceMode("measure");
    clearDeviceNotice();
    runCurrentTest();
  });
  refs.clearWiresBtn.addEventListener("click", () => {
    setDeviceMode("measure");
    clearDeviceNotice();
    clearAllWires();
  });
  refs.hintBtn.addEventListener("click", () => {
    setDeviceMode("measure");
    applyHintPulse();
    setDeviceNotice("Mostrando pista");
    renderScreen();
  });
  if (refs.iecInfoBtn) {
    refs.iecInfoBtn.addEventListener("click", openIecModal);
  }
  if (refs.iecCloseBtn) {
    refs.iecCloseBtn.addEventListener("click", closeIecModal);
  }
  if (refs.iecModal) {
    refs.iecModal.addEventListener("click", (event) => {
      if (event.target === refs.iecModal) {
        closeIecModal();
      }
    });
  }
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && refs.iecModal && !refs.iecModal.hidden) {
      closeIecModal();
    }
  });

  document.querySelectorAll(".machine-key[data-action], .hw-btn[data-hw-action]").forEach((btn) => {
    btn.addEventListener("click", () => {
      handleMachineKeyAction(btn.getAttribute("data-action") || btn.getAttribute("data-hw-action"));
    });
  });

  document.querySelectorAll(".board-switch[data-switch]").forEach((btn) => {
    btn.addEventListener("click", () => {
      toggleBoardSwitch(btn.getAttribute("data-switch"));
    });
  });
  document.querySelectorAll(".circuit-switch[data-circuit-switch]").forEach((btn) => {
    btn.addEventListener("click", () => {
      toggleCircuitSwitch(btn.getAttribute("data-circuit-switch"));
    });
  });
  if (refs.boardTrack) {
    refs.boardTrack.addEventListener("click", (event) => {
      const leadBtn = event.target.closest(".board-kps-terminal[data-kps-node]");
      if (leadBtn) {
        selectBoardLead(leadBtn.getAttribute("data-kps-node"));
        return;
      }
      const targetBtn = event.target.closest(".board-target-node[data-target-node]");
      if (targetBtn) {
        connectBoardLeadToTarget(targetBtn.getAttribute("data-target-node"));
      }
    });
  }
  if (refs.boardClearConnectionsBtn) {
    refs.boardClearConnectionsBtn.addEventListener("click", clearBoardConnectionsForActiveSlide);
  }
  if (refs.boardPrevBtn) {
    refs.boardPrevBtn.addEventListener("click", () => shiftBoardCarousel(-1));
  }
  if (refs.boardNextBtn) {
    refs.boardNextBtn.addEventListener("click", () => shiftBoardCarousel(1));
  }
  window.addEventListener("resize", () => {
    window.requestAnimationFrame(renderBoardConnections);
  });
}

function bootstrap() {
  applyExactMenuProfile();
  if (refs.iecModal) {
    refs.iecModal.hidden = true;
  }
  initParams();
  initBoardState();
  initCircuitSwitchState();
  initBoardConnectionsState();
  initBoardInteractiveConnectors();
  state.deviceUi.functionCursor = getSelectedTestIndex();
  renderSelector();
  state.circuitScenario = getRecommendedScenarioForCurrentTest();
  renderCircuitSelector();
  drawBenchGuides();
  renderParams();
  renderGuide();
  renderNodes();
  renderWires();
  renderActiveLeads();
  renderHistory();
  renderBoardPanel();
  renderBoardCarousel();
  renderBoardConnections();
  renderScreen();
  updateClock();
  bindEvents();
  window.setInterval(updateClock, 1000);
}

bootstrap();



