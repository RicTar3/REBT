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
{ id: "SOCKET_S", label: "Conector Schuko", x: 750, y: 305, group: "socket", fill: "#2f2f2f" },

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
    visibleNodes: ["SOCKET_L", "SOCKET_N", "SOCKET_PE", "SOCKET_S"],
    positions: {
      SOCKET_L: { x: 800, y: 510 },
      SOCKET_N: { x: 800, y: 560 },
      SOCKET_PE: { x: 800, y: 610 },
      SOCKET_S: { x: 740, y: 560 }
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

const HIDDEN_CIRCUIT_SCENARIO_IDS = new Set(["tierra"]);
const ACTIVE_CIRCUIT_SCENARIO_IDS = Object.keys(CIRCUIT_SCENARIOS).filter(
  (id) => !HIDDEN_CIRCUIT_SCENARIO_IDS.has(id)
);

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
  { id: "M_S", label: "Conector Schuko", color: "#2f2f2f" }
];

const BOARD_COMMON_TARGETS = [
  { id: "pe_bar_top", label: "Regleta de tierra superior", x: 2.3, y: 15.7, color: "#f2a21e" },
  { id: "pe_bar_bottom", label: "Regleta de tierra inferior", x: 2.3, y: 28.5, color: "#f2a21e" },

  { id: "iga_n_sup", label: "IGA N superior", x: 8.3, y: 11.9, color: "#75a8f1" },
  { id: "iga_l_sup", label: "IGA L superior", x: 14.0, y: 11.9, color: "#2f2f2f" },
  { id: "iga_n_inf", label: "IGA N inferior", x: 8.3, y: 30.8, color: "#75a8f1" },
  { id: "iga_l_inf", label: "IGA L inferior", x: 14.0, y: 30.8, color: "#2f2f2f" },

  { id: "id_n_sup", label: "ID N superior", x: 25.0, y: 11.9, color: "#75a8f1" },
  { id: "id_l_sup", label: "ID L superior", x: 30.7, y: 11.9, color: "#2f2f2f" },
  { id: "id_n_inf", label: "ID N inferior", x: 25.0, y: 30.8, color: "#75a8f1" },
  { id: "id_l_inf", label: "ID L inferior", x: 30.7, y: 30.8, color: "#2f2f2f" },

  { id: "c1_n_sup", label: "PIA C10 N superior", x: 42.7, y: 11.9, color: "#75a8f1" },
  { id: "c1_l_sup", label: "PIA C10 L superior", x: 48.4, y: 11.9, color: "#2f2f2f" },
  { id: "c1_n_inf", label: "PIA C10 N inferior", x: 42.7, y: 30.8, color: "#75a8f1" },
  { id: "c1_l_inf", label: "PIA C10 L inferior", x: 48.4, y: 30.8, color: "#2f2f2f" },

  { id: "c2_n_sup", label: "PIA C16 N superior", x: 54.6, y: 11.9, color: "#75a8f1" },
  { id: "c2_l_sup", label: "PIA C16 L superior", x: 60.2, y: 11.9, color: "#2f2f2f" },
  { id: "c2_n_inf", label: "PIA C16 N inferior", x: 54.6, y: 30.8, color: "#75a8f1" },
  { id: "c2_l_inf", label: "PIA C16 L inferior", x: 60.2, y: 30.8, color: "#2f2f2f" },

  { id: "c3_n_sup", label: "PIA C25 N superior", x: 66.5, y: 11.9, color: "#75a8f1" },
  { id: "c3_l_sup", label: "PIA C25 L superior", x: 72.3, y: 11.9, color: "#2f2f2f" },
  { id: "c3_n_inf", label: "PIA C25 N inferior", x: 66.5, y: 30.8, color: "#75a8f1" },
  { id: "c3_l_inf", label: "PIA C25 L inferior", x: 72.3, y: 30.8, color: "#2f2f2f" },

  { id: "c4_n_sup", label: "PIA C20 N superior", x: 78.4, y: 11.9, color: "#75a8f1" },
  { id: "c4_l_sup", label: "PIA C20 L superior", x: 84.1, y: 11.9, color: "#2f2f2f" },
  { id: "c4_n_inf", label: "PIA C20 N inferior", x: 78.4, y: 30.8, color: "#75a8f1" },
  { id: "c4_l_inf", label: "PIA C20 L inferior", x: 84.1, y: 30.8, color: "#2f2f2f" },

  { id: "c5_n_sup", label: "PIA C16 cocina N superior", x: 90.3, y: 11.9, color: "#75a8f1" },
  { id: "c5_l_sup", label: "PIA C16 cocina L superior", x: 96.0, y: 11.9, color: "#2f2f2f" },
  { id: "c5_n_inf", label: "PIA C16 cocina N inferior", x: 90.3, y: 30.8, color: "#75a8f1" },
  { id: "c5_l_inf", label: "PIA C16 cocina L inferior", x: 96.0, y: 30.8, color: "#2f2f2f" }
];

const BOARD_SCENE_TARGETS = {
  0: [
    { id: "r1_n_sup", label: "Regleta N superior", x: 32.73, y: 52.85, color: "#75a8f1" },
    { id: "r1_n_inf", label: "Regleta N inferior", x: 32.73, y: 55.32, color: "#75a8f1" },
    { id: "r1_pe_sup", label: "Regleta PE superior", x: 36.15, y: 52.85, color: "#39c166" },
    { id: "r1_pe_inf", label: "Regleta PE inferior", x: 36.15, y: 55.31, color: "#39c166" },
    { id: "r1_l_sup", label: "Regleta L superior", x: 39.54, y: 52.84, color: "#2f2f2f" },
    { id: "r1_l_inf", label: "Regleta L inferior", x: 39.54, y: 55.32, color: "#2f2f2f" },

    { id: "s0_t1", label: "Interruptor S1 borne 1", x: 11.90, y: 69.21, color: "#f2a21e" },
    { id: "s0_t2", label: "Interruptor S1 borne 2", x: 11.90, y: 88.98, color: "#f2a21e" },
    { id: "s0_t3", label: "Interruptor S1 borne 3", x: 22.80, y: 88.98, color: "#f2a21e" },

    { id: "lamp0_n", label: "Lampara N", x: 47.67, y: 88.49, color: "#75a8f1" },
    { id: "lamp0_pe", label: "Lampara PE", x: 51.30, y: 88.49, color: "#39c166" },
    { id: "lamp0_l", label: "Lampara L", x: 54.93, y: 88.49, color: "#2f2f2f" }
  ],
  1: [
    { id: "r2_n_sup", label: "Regleta N superior", x: 32.74, y: 52.93, color: "#75a8f1" },
    { id: "r2_n_inf", label: "Regleta N inferior", x: 32.73, y: 55.43, color: "#75a8f1" },
    { id: "r2_pe_sup", label: "Regleta PE superior", x: 36.16, y: 52.95, color: "#39c166" },
    { id: "r2_pe_inf", label: "Regleta PE inferior", x: 36.16, y: 55.42, color: "#39c166" },
    { id: "r2_l_sup", label: "Regleta L superior", x: 39.56, y: 52.92, color: "#2f2f2f" },
    { id: "r2_l_inf", label: "Regleta L inferior", x: 39.56, y: 55.43, color: "#2f2f2f" },

    { id: "s1a_t1", label: "Conmutador izq borne 1", x: 11.26, y: 68.74, color: "#f2a21e" },
    { id: "s1a_t2", label: "Conmutador izq borne 2", x: 11.27, y: 88.71, color: "#f2a21e" },
    { id: "s1a_t3", label: "Conmutador izq borne 3", x: 22.80, y: 88.71, color: "#f2a21e" },
    { id: "s1b_t1", label: "Conmutador der borne 1", x: 77.82, y: 69.26, color: "#f2a21e" },
    { id: "s1b_t2", label: "Conmutador der borne 2", x: 77.81, y: 89.23, color: "#f2a21e" },
    { id: "s1b_t3", label: "Conmutador der borne 3", x: 89.20, y: 89.23, color: "#f2a21e" },

    { id: "lamp1_n", label: "Lampara N", x: 46.77, y: 88.71, color: "#75a8f1" },
    { id: "lamp1_pe", label: "Lampara PE", x: 50.30, y: 88.71, color: "#39c166" },
    { id: "lamp1_l", label: "Lampara L", x: 53.84, y: 88.71, color: "#2f2f2f" }
  ],
  2: [
    { id: "r4_n_sup", label: "Regleta N superior", x: 32.73, y: 52.86, color: "#75a8f1" },
    { id: "r4_n_inf", label: "Regleta N inferior", x: 32.73, y: 55.36, color: "#75a8f1" },
    { id: "r4_pe_sup", label: "Regleta PE superior", x: 36.15, y: 52.87, color: "#39c166" },
    { id: "r4_pe_inf", label: "Regleta PE inferior", x: 36.15, y: 55.35, color: "#39c166" },
    { id: "r4_l_sup", label: "Regleta L superior", x: 39.55, y: 52.87, color: "#2f2f2f" },
    { id: "r4_l_inf", label: "Regleta L inferior", x: 39.56, y: 55.38, color: "#2f2f2f" },

{ id: "socket4_n", label: "Enchufe N", x: 80.80, y: 59.12, color: "#75a8f1" },
{ id: "socket4_pe", label: "Enchufe PE", x: 85.00, y: 59.13, color: "#39c166" },
{ id: "socket4_l", label: "Enchufe L", x: 89.20, y: 59.14, color: "#2f2f2f" },
{ id: "socket4_s", label: "Conector Schuko", x: 84.95, y: 46.95, color: "#111111" }
  ],
  3: [
    { id: "r3a_n_sup", label: "Regleta A N superior", x: 32.57, y: 53.43, color: "#75a8f1" },
    { id: "r3a_n_inf", label: "Regleta A N inferior", x: 32.56, y: 55.93, color: "#75a8f1" },
    { id: "r3a_pe_sup", label: "Regleta A PE superior", x: 36.00, y: 53.44, color: "#39c166" },
    { id: "r3a_pe_inf", label: "Regleta A PE inferior", x: 35.89, y: 55.82, color: "#39c166" },
    { id: "r3a_l_sup", label: "Regleta A L superior", x: 39.43, y: 53.43, color: "#2f2f2f" },
    { id: "r3a_l_inf", label: "Regleta A L inferior", x: 39.44, y: 55.93, color: "#2f2f2f" },

    { id: "r3b_n_sup", label: "Regleta B N superior", x: 57.39, y: 53.38, color: "#75a8f1" },
    { id: "r3b_n_inf", label: "Regleta B N inferior", x: 57.38, y: 55.89, color: "#75a8f1" },
    { id: "r3b_l_sup", label: "Regleta B L superior", x: 64.26, y: 53.36, color: "#2f2f2f" },
    { id: "r3b_l_inf", label: "Regleta B L inferior", x: 64.25, y: 55.90, color: "#2f2f2f" },

    { id: "s2a_t1", label: "Conmutador izq borne 1", x: 10.95, y: 69.33, color: "#f2a21e" },
    { id: "s2a_t2", label: "Conmutador izq borne 2", x: 10.96, y: 89.43, color: "#f2a21e" },
    { id: "s2a_t3", label: "Conmutador izq borne 3", x: 22.80, y: 89.43, color: "#f2a21e" },
    { id: "s2b_t1", label: "Conmutador der borne 1", x: 77.93, y: 69.86, color: "#f2a21e" },
    { id: "s2b_t2", label: "Conmutador der borne 2", x: 77.93, y: 89.96, color: "#f2a21e" },
    { id: "s2b_t3", label: "Conmutador der borne 3", x: 89.44, y: 89.96, color: "#f2a21e" },

    { id: "lamp2_n", label: "Lampara N", x: 46.69, y: 89.44, color: "#75a8f1" },
    { id: "lamp2_pe", label: "Lampara PE", x: 50.25, y: 89.44, color: "#39c166" },
    { id: "lamp2_l", label: "Lampara L", x: 53.81, y: 89.42, color: "#2f2f2f" },

{ id: "socket2_n", label: "Enchufe N", x: 80.98, y: 59.72, color: "#75a8f1" },
{ id: "socket2_pe", label: "Enchufe PE", x: 85.22, y: 59.74, color: "#39c166" },
{ id: "socket2_l", label: "Enchufe L", x: 89.44, y: 59.73, color: "#2f2f2f" },
{ id: "socket2_s", label: "Conector Schuko", x: 85.18, y: 47.55, color: "#111111" }
]
};

const BOARD_PREFERRED_TARGETS_BY_SLIDE = {
  0: {
    DUT_L: "lamp0_l",
    DUT_N: "lamp0_n",
    DUT_PE: "lamp0_pe"
  },
  1: {
    DUT_L: "lamp1_l",
    DUT_N: "lamp1_n",
    DUT_PE: "lamp1_pe"
  },
  2: {
    SOCKET_L: "socket4_l",
    SOCKET_N: "socket4_n",
    SOCKET_PE: "socket4_pe",
    SOCKET_S: "socket4_s"
  },
  3: {
    DUT_L: "lamp2_l",
    DUT_N: "lamp2_n",
    DUT_PE: "lamp2_pe",
    SOCKET_L: "socket2_l",
    SOCKET_N: "socket2_n",
    SOCKET_PE: "socket2_pe",
    SOCKET_S: "socket2_s"
  }
};

const BOARD_SCHUKO_SOCKET_COVERS = {
  2: { x: 84.95, y: 49.75, label: "Cobertura Schuko enchufe" },
  3: { x: 85.18, y: 50.35, label: "Cobertura Schuko enchufe" }
};

const LINE_DISTANCE_OPTIONS = [1, 5, 12];
const SCHUKO_ONLY_TEST_IDS = new Set(["line_impedance", "loop_rcd", "rcd_trip_time", "rcd_trip_current"]);
const LIVE_SCHUKO_TEST_IDS = new Set(["line_impedance", "loop_rcd", "rcd_trip_time", "rcd_trip_current"]);

const BOARD_HELP_DEFAULT_TEXT = "Pulsa Recomendacion para ver donde conectar esta medida.";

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
  if (!ACTIVE_CIRCUIT_SCENARIO_IDS.includes(String(state.circuitScenario || ""))) {
    state.circuitScenario = "simple";
  }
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
  if (String(state.selectedTest || "") === "line_impedance" && hasSchukoSocketConnection()) {
    return "L-N";
  }
  if (params.circuit === "L-L") return "L-L";
  if (params.circuit === "L-N") return "L-N";
  return state.circuitScenario === "trifasico" ? "L-L" : "L-N";
}

function buildPhaseSequenceAlternatives() {
  const phases = ["PHASE_L1", "PHASE_L2", "PHASE_L3"];
  const alternatives = [];
  phases.forEach((phaseL) => {
    phases.forEach((phaseN) => {
      phases.forEach((phasePe) => {
        const uniq = new Set([phaseL, phaseN, phasePe]);
        if (uniq.size !== 3) return;
        alternatives.push([
          ["M_L", phaseL],
          ["M_N", phaseN],
          ["M_PE", phasePe]
        ]);
      });
    });
  });
  return alternatives;
}

function formatPhaseSequenceFromNodes(nodes) {
  const labels = nodes.map((nodeId) => {
    const match = String(nodeId || "").match(/^PHASE_(L[123])$/);
    return match ? match[1] : null;
  });
  if (labels.some((label) => !label)) return null;
  if (new Set(labels).size !== labels.length) return null;
  return labels.join("-");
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

function getProtectionSettings(params = {}) {
  const loopType = String(params.loopType ?? params.type ?? "C");
  const rawTime = Number(params.loopTime ?? params.time ?? 0.4);
  const loopTime = [0.2, 0.4, 5].includes(rawTime) ? rawTime : 0.4;
  const rawCorr = Number(params.corr ?? params.fuse ?? 16);
  const corr = Number.isFinite(rawCorr) ? rawCorr : 16;
  const factor = getLoopTripFactor(loopType, loopTime);
  return {
    loopType,
    loopTime,
    corr,
    factor
  };
}

function getIscScaleFactor() {
  const raw = Number(state.setup?.iscFactor ?? 1);
  if (!Number.isFinite(raw) || raw <= 0) return 1;
  return raw;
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

function formatFixedNumber(value, digits = 2) {
  return Number(value).toFixed(digits);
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
      { key: "volt", label: "Volt (V)", type: "select", options: [100, 250, 500, 1000], default: 1000 },
      { key: "limit", label: "Limit (MOhm)", type: "number", min: 0.5, max: 999, step: 0.1, default: 0.5 }
    ],
    required: () => [[["M_L", "DUT_L"], ["M_N", "DUT_N"]]],
    run: (p) => {
      const modeled = simulateInsulationMeasurement(p);
      const r = modeled.r;
      const um = modeled.um;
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
      { key: "limit", label: "Limit (Ohm)", type: "number", min: 0.01, max: 20, step: 0.01, default: 0.1 },
      { key: "leadComp", label: "Lead compensation", type: "select", options: ["ON", "OFF"], default: "ON" }
    ],
    required: () => [[["M_L", "DUT_L"], ["M_N", "DUT_N"]]],
    run: (p) => {
      const modeled = simulateLowOhmMeasurement(p);
      const r = modeled.r;
      const rPlus = modeled.rPlus;
      const rMinus = modeled.rMinus;
      const currentMa = modeled.currentMa;
      const pass = r <= p.limit;
      return {
        status: pass ? "pass" : "fail",
        main: `R: ${formatNumber(r, 2)}Ohm`,
        subs: [
          `R+: ${formatNumber(rPlus, 2)}Ohm`,
          `R-: ${formatNumber(rMinus, 2)}Ohm`,
          `I: ${formatNumber(currentMa, 0)}mA`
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
      { key: "limit", label: "Limit (Ohm)", type: "number", min: 0.1, max: 200, step: 0.1, default: 0.1 },
      { key: "beep", label: "Acoustic signal", type: "select", options: ["ON", "OFF"], default: "ON" }
    ],
    required: () => [[["M_L", "DUT_L"], ["M_N", "DUT_N"]]],
    run: (p) => {
      const modeled = simulateContinuityMeasurement(p);
      const r = modeled.r;
      const pass = r <= p.limit;
      return {
        status: pass ? "pass" : "fail",
        main: `R: ${formatNumber(r, 2)}Ohm`,
        subs: [`I: ${formatNumber(modeled.currentMa, 1)}mA`],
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
    required: () => [[["M_L", "SOCKET_L"], ["M_N", "SOCKET_N"], ["M_PE", "SOCKET_PE"], ["M_S", "SOCKET_S"]]],
    run: (p) => simulateRcdContactMeasurement(p)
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
    required: () => [[["M_L", "SOCKET_L"], ["M_N", "SOCKET_N"], ["M_PE", "SOCKET_PE"], ["M_S", "SOCKET_S"]]],
    run: (p) => simulateRcdTripTimeMeasurement(p)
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
    required: () => [[["M_L", "SOCKET_L"], ["M_N", "SOCKET_N"], ["M_PE", "SOCKET_PE"], ["M_S", "SOCKET_S"]]],
    run: (p) => simulateRcdTripCurrentMeasurement(p)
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
    run: (p) => simulateRcdAutoSequenceMeasurement(p)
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
    run: (p) => simulateLoopImpedanceMeasurement(p)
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
    run: (p) => simulateLoopRcdMeasurement(p)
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
      return [[["M_L", "SOCKET_L"], ["M_N", "SOCKET_N"], ["M_S", "SOCKET_S"]]];
    },
    run: (p) => simulateLineImpedanceMeasurement(p)
  },
  {
    id: "phase_sequence",
    label: "4.6 Phase sequence",
    screenTitle: "Phase Rot",
    params: [{ key: "expected", label: "Expected rotation", type: "select", options: ["L1-L2-L3", "L3-L2-L1"], default: "L1-L2-L3" }],
    required: () => buildPhaseSequenceAlternatives(),
    run: (p) => {
      const measured = formatPhaseSequenceFromNodes([
        getValidationNodeForLead("M_L"),
        getValidationNodeForLead("M_N"),
        getValidationNodeForLead("M_PE")
      ]);
      if (!measured) {
        return {
          status: "warn",
          main: "Rot: ---",
          subs: [`Expected: ${p.expected}`, "Range: 45..400 Hz"],
          message: "Secuencia de fases no valida: faltan tres fases distintas"
        };
      }
      const sample = getGridSample();
      const freq = Number.isFinite(sample.freq) ? sample.freq : randomBetween(49.8, 50.2);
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
      ...buildPhaseSequenceAlternatives()
    ],
    run: (p) => {
      const nominal = Number(p.nominal || (state.circuitScenario === "trifasico" ? 400 : 230));
      const tol = Number(p.tol || 10);
      const live = getVoltageFrequencySnapshot();
      const measured = Number.isFinite(live.nominalBasis) ? live.nominalBasis : live.mainVoltage;
      if (!Number.isFinite(measured)) {
        return {
          status: "warn",
          main: `${live.mainLabel}: ---V`,
          subs: live.lines.map((line) => `${line.label}: ${line.valueText}`),
          message: "Medida de tension no valida: faltan conexiones utiles"
        };
      }
      const deltaPct = Math.abs((measured - nominal) / nominal) * 100;
      const pass = deltaPct <= tol;
      return {
        status: pass ? "pass" : "fail",
        main: `${live.mainLabel}: ${live.mainValueText}`,
        subs: live.lines.map((line) => `${line.label}: ${line.valueText}`),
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
    run: (p) => simulateEarthResistance4WireMeasurement(p)
  },
  {
    id: "earth_re_3w",
    label: "4.8.1 Earth resistance Re (3-wire)",
    screenTitle: "Earth Re 3W",
    params: [{ key: "limit", label: "Re Limit (Ohm)", type: "number", min: 0.1, max: 9999, step: 0.1, default: 20 }],
    required: () => [[["M_E", "EARTH_E"], ["M_ES", "EARTH_E"], ["M_S", "EARTH_S"], ["M_H", "EARTH_H"]]],
    run: (p) => simulateEarthResistance3WireMeasurement(p)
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
    run: (p) => simulateEarthResistivityMeasurement(p)
  }
];

const HIDDEN_MEASURE_TEST_IDS = new Set(["phase_sequence", "earth_re_4w", "earth_re_3w", "earth_ro"]);
const ACTIVE_TEST_ORDER = [
  "r_low",
  "insulation",
  "line_impedance",
  "loop_rcd",
  "rcd_trip_time",
  "continuity",
  "rcd_contact",
  "rcd_trip_current",
  "rcd_auto",
  "loop",
  "voltage_frequency"
];
const ACTIVE_TEST_ORDER_INDEX = new Map(ACTIVE_TEST_ORDER.map((id, index) => [id, index]));
const ACTIVE_TESTS = TESTS
  .filter((test) => !HIDDEN_MEASURE_TEST_IDS.has(test.id))
  .sort((a, b) => {
    const indexA = ACTIVE_TEST_ORDER_INDEX.has(a.id) ? ACTIVE_TEST_ORDER_INDEX.get(a.id) : Number.MAX_SAFE_INTEGER;
    const indexB = ACTIVE_TEST_ORDER_INDEX.has(b.id) ? ACTIVE_TEST_ORDER_INDEX.get(b.id) : Number.MAX_SAFE_INTEGER;
    if (indexA !== indexB) return indexA - indexB;
    return a.label.localeCompare(b.label);
  });

const EXACT_MENU_PROFILE = {
  insulation: {
    label: "4.1 Resistencia de aislamiento",
    params: [
      { key: "volt", label: "Volt", type: "select", options: [50, 100, 250, 500, 1000], default: 1000 },
      { key: "limit", label: "Límite", type: "number", min: 0.5, max: 999, step: 0.1, default: 0.5 }
    ]
  },
  r_low: {
    label: "4.2.1 Prueba R Baja",
    params: [
      { key: "limit", label: "Límite", type: "number", min: 0.01, max: 20, step: 0.01, default: 0.1 }
    ]
  },
  continuity: {
    label: "4.2.2 Prueba de continuidad",
    params: [
      { key: "limit", label: "Límite", type: "number", min: 0.1, max: 200, step: 0.1, default: 0.1 }
    ]
  },
  rcd_contact: {
    label: "4.3.1 Tensión de contacto (Uc)",
    params: [
      { key: "iDeltaN", label: "IΔN", type: "select", options: [10, 30, 100, 300, 500, 1000], default: 30 },
      { key: "type", label: "Tipo", type: "select", options: ["AC", "A", "F", "B", "B+"], default: "A" },
      { key: "curve", label: "Curva", type: "select", options: [{ value: "inst", label: "G" }, { value: "selective", label: "S" }], default: "inst" },
      { key: "ucLimit", label: "Límite", type: "select", options: [25, 50], default: 50 }
    ]
  },
  rcd_trip_time: {
    label: "4.3.2 Tiempo de disparo",
    params: [
      { key: "iDeltaN", label: "IΔN", type: "select", options: [10, 30, 100, 300, 500, 1000], default: 30 },
      { key: "type", label: "Tipo", type: "select", options: ["AC", "A", "F", "B", "B+"], default: "A" },
      { key: "curve", label: "Curva", type: "select", options: [{ value: "inst", label: "G" }, { value: "selective", label: "S" }], default: "inst" },
      { key: "pol", label: "Pol.", type: "select", options: ["0deg", "180deg"], default: "0deg" },
      { key: "mult", label: "Factor", type: "select", options: [0.5, 1, 2, 5], default: 1 }
    ]
  },
  rcd_trip_current: {
    label: "4.3.3 Corriente de disparo",
    params: [
      { key: "iDeltaN", label: "IΔN", type: "select", options: [10, 30, 100, 300, 500, 1000], default: 30 },
      { key: "type", label: "Tipo", type: "select", options: ["AC", "A", "F", "B", "B+"], default: "A" },
      { key: "curve", label: "Curva", type: "select", options: [{ value: "inst", label: "G" }, { value: "selective", label: "S" }], default: "inst" },
      { key: "pol", label: "Pol.", type: "select", options: ["0deg", "180deg"], default: "0deg" }
    ]
  },
  rcd_auto: {
    label: "4.3.4 Auto secuencia RCD",
    params: [
      { key: "iDeltaN", label: "IΔN", type: "select", options: [10, 30, 100, 300, 500, 1000], default: 30 },
      { key: "type", label: "Tipo", type: "select", options: ["AC", "A", "F", "B", "B+"], default: "A" },
      { key: "curve", label: "Curva", type: "select", options: [{ value: "inst", label: "G" }, { value: "selective", label: "S" }], default: "inst" }
    ]
  },
  loop: {
    label: "4.4.1 Impedancia del bucle de fallo",
    params: [
      { key: "loopType", label: "Tipo", type: "select", options: ["gG", "B", "C", "D"], default: "C" },
      { key: "loopTime", label: "Tiempo", type: "select", options: [0.2, 0.4, 5], default: 0.4 },
      { key: "corr", label: "Corr", type: "select", options: [6, 10, 16, 20, 25, 32, 40, 63], default: 16 }
    ]
  },
  loop_rcd: {
    label: "4.4.2 Impedancia del bucle RCD (sin disparo)",
    params: [
      { key: "loopType", label: "Tipo", type: "select", options: ["gG", "B", "C", "D"], default: "C" },
      { key: "loopTime", label: "Tiempo", type: "select", options: [0.2, 0.4, 5], default: 0.4 },
      { key: "corr", label: "Corr", type: "select", options: [6, 10, 16, 20, 25, 32, 40, 63], default: 16 }
    ]
  },
  line_impedance: {
    label: "4.5 Impedancia de línea",
    params: [
      { key: "loopType", label: "Tipo", type: "select", options: ["gG", "B", "C", "D"], default: "C" },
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
  loop_rcd: "4.4.2 Impedancia de bucle RCD (sin disparo)",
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

const SCREEN_TITLE_ES = {
  insulation: "R aislamiento",
  r_low: "R baja",
  continuity: "Continuidad",
  rcd_contact: "Uc RCD",
  rcd_trip_time: "Tiempo RCD",
  rcd_trip_current: "Corriente RCD",
  rcd_auto: "Auto RCD",
  loop: "Impedancia de bucle",
  loop_rcd: "Impedancia de bucle RCD",
  line_impedance: "Impedancia de línea",
  phase_sequence: "Secuencia fases",
  voltage_frequency: "Tensión",
  earth_re_4w: "R tierra 4 hilos",
  earth_re_3w: "R tierra 3 hilos",
  earth_ro: "Resistividad"
};

const STATUS_TEXT_ES = {
  ready: "HI",
  pass: "OK",
  fail: "FALLO",
  warn: "AVISO"
};

const PARAM_KEY_SCREEN_LABEL = {
  volt: "Tens.",
  limit: "Límite",
  leadComp: "Comp.",
  beep: "Aviso",
  curve: "Curva",
  type: "Tipo",
  iDeltaN: "IΔn",
  ucLimit: "Uc lím.",
  mult: "xIΔn",
  pol: "Pol.",
  fuse: "Corr.",
  corr: "Corr.",
  loopType: "Tipo",
  loopTime: "Tiempo",
  circuit: "Modo",
  expected: "Sec.",
  nominal: "Nom.",
  tol: "Tol.",
  distance: "a"
};

const TEXT_TRANSLATIONS = [
  [/MOhm/g, "MΩ"],
  [/Ohmm/g, "Ωm"],
  [/Ohm/g, "Ω"],
  [/Volt\./g, "Tens."],
  [/Limit/g, "Límite"],
  [/Expected/g, "Esperada"],
  [/Range/g, "Rango"],
  [/Freq:/g, "Frec:"],
  [/Rot:/g, "Sec:"],
  [/Comp:/g, "Comp.:"] ,
  [/Rlow:/g, "R:"],
  [/Rcont:/g, "R:"],
  [/Zloop NT:/g, "Z:"] ,
  [/Zloop:/g, "Z:"] ,
  [/Zline:/g, "Z:"] ,
  [/Itest:/g, "I:"] ,
  [/Nom:/g, "Nom.:"] ,
  [/Tol: \+\-/g, "Tol.: ±"],
  [/AUTO: PASS/g, "AUTO: OK"],
  [/AUTO: ABORT/g, "AUTO: FALLO"],
  [/No trip/g, "No dispara"],
  [/No dispara/g, "No dispara"],
  [/Insulation test completed/g, "Prueba de aislamiento completada"],
  [/Insulation below configured limit/g, "Aislamiento por debajo del límite"],
  [/Low resistance within limit/g, "R baja dentro del límite"],
  [/Low resistance exceeds limit/g, "R baja fuera del límite"],
  [/Continuity path accepted/g, "Continuidad correcta"],
  [/Continuity not acceptable/g, "Continuidad fuera de rango"],
  [/Contact voltage test passed/g, "Prueba Uc completada"],
  [/Contact voltage over selected limit/g, "Uc por encima del límite"],
  [/Tiempo de disparo validado segun curva IEC/g, "Tiempo de disparo válido según IEC"],
  [/Tiempo de disparo fuera de la envolvente IEC/g, "Tiempo de disparo fuera de IEC"],
  [/Corriente de disparo dentro de la banda IEC/g, "Corriente de disparo dentro de IEC"],
  [/Corriente de disparo fuera de la banda IEC tipo\/corriente/g, "Corriente de disparo fuera de IEC"],
  [/RCD auto sequence completed/g, "Secuencia auto RCD completada"],
  [/RCD auto failed at/g, "Secuencia auto RCD falló en"],
  [/Loop impedance acceptable/g, "Impedancia de bucle correcta"],
  [/Loop impedance above configured limit/g, "Impedancia de bucle sobre límite"],
  [/Non-trip loop test completed/g, "Bucle sin disparo completado"],
  [/Non-trip loop result above configured threshold/g, "Bucle sin disparo sobre umbral"],
  [/Line impedance accepted/g, "Impedancia de línea correcta"],
  [/Line impedance out of accepted range/g, "Impedancia de línea fuera de rango"],
  [/Phase order verified/g, "Secuencia de fases correcta"],
  [/Phase order mismatch/g, "Secuencia de fases invertida"],
  [/Tension de suministro dentro del rango/g, "Tensión de suministro dentro de rango"],
  [/Tension de suministro fuera de la tolerancia seleccionada/g, "Tensión fuera de la tolerancia"],
  [/4-wire earth resistance within limit/g, "Resistencia de tierra 4 hilos dentro del límite"],
  [/4-wire earth resistance above limit/g, "Resistencia de tierra 4 hilos sobre límite"],
  [/3-wire earth resistance measured/g, "Resistencia de tierra 3 hilos medida"],
  [/3-wire earth resistance above limit/g, "Resistencia de tierra 3 hilos sobre límite"],
  [/Specific earth resistance accepted/g, "Resistividad aceptable"],
  [/Specific earth resistance above configured limit/g, "Resistividad sobre límite"]
];

function applySpanishScreenTitles() {
  TESTS.forEach((test) => {
    if (SCREEN_TITLE_ES[test.id]) {
      test.screenTitle = SCREEN_TITLE_ES[test.id];
    }
  });
}

function localizeDeviceText(text) {
  let out = String(text ?? "");
  TEXT_TRANSLATIONS.forEach(([pattern, replacement]) => {
    out = out.replace(pattern, replacement);
  });
  return out;
}

function localizeResult(result) {
  return {
    ...result,
    main: localizeDeviceText(result.main),
    subs: Array.isArray(result.subs) ? result.subs.map((line) => localizeDeviceText(line)) : [],
    message: localizeDeviceText(result.message)
  };
}

const DEFAULT_SETUP_SETTINGS = {
  iscFactor: 1,
  startFunction: "last",
  rcdStandard: "EN61008",
  elv: 50,
  powerOffTime: 10,
  supplySystem: "TN",
  deviceInfo: "Comprobador Multifunción Sim v1"
};

const SETUP_START_FUNCTION_OPTIONS = ["last"].concat(ACTIVE_TESTS.map((test) => test.id));

const SETUP_MENU_FIELDS = [
  {
    key: "iscFactor",
    label: "Isc factor",
    type: "select",
    options: [0.5, 1, 1.5, 2, 3],
    format: (value) => `${formatNumber(value, 1)}x`
  },
  {
    key: "startFunction",
    label: "Inicio",
    type: "select",
    options: SETUP_START_FUNCTION_OPTIONS,
    format: (value) => {
      if (String(value) === "last") return "Ultima";
      const test = ACTIVE_TESTS.find((entry) => entry.id === String(value));
      return test ? test.screenTitle : String(value);
    }
  },
  {
    key: "rcdStandard",
    label: "Norma RCD",
    type: "select",
    options: [{ value: "EN61008", label: "EN 61008" }, { value: "EN61009", label: "EN 61009" }]
  },
  { key: "elv", label: "ELV", type: "select", options: [25, 50], format: (value) => `${value}V` },
  {
    key: "powerOffTime",
    label: "Auto off",
    type: "select",
    options: [0, 5, 10, 30, 60],
    format: (value) => (Number(value) === 0 ? "OFF" : `${value} min`)
  },
  { key: "supplySystem", label: "Sistema", type: "select", options: ["TN", "TT", "IT"] },
  {
    key: "deviceInfo",
    label: "Info",
    type: "readonly",
    format: (value) => {
      const text = String(value ?? "---");
      return text.length > 18 ? `${text.slice(0, 15)}...` : text;
    }
  }
];

const MONITOR_MENU_KEYS = ["mode", "loopType", "loopTime", "corr"];
const MONITOR_MENU_KEYS_LINE = ["loopType", "loopTime", "corr"];
const MONITOR_TYPE_OPTIONS = ["gG", "B", "C", "D"];
const MONITOR_TIME_OPTIONS = [0.2, 0.4, 5];
const MONITOR_CORR_OPTIONS = [6, 10, 16, 20, 25, 32, 40, 63];
const FLEXIBLE_TWO_LEAD_TEST_IDS = new Set(["insulation", "r_low", "continuity"]);
const MEASURE_MONITOR_KEYS_BY_TEST = {
  r_low: ["mode", "limit"],
  continuity: ["mode", "limit"],
  rcd_contact: ["mode", "iDeltaN", "type", "curve", "ucLimit"],
  rcd_trip_time: ["mode", "iDeltaN", "type", "curve", "pol", "mult"],
  rcd_trip_current: ["mode", "iDeltaN", "type", "curve", "pol"],
  rcd_auto: ["mode", "iDeltaN", "type", "curve"]
};
const LOW_OHM_SUBMODE_ORDER = ["r_low", "continuity"];
const LOOP_SUBMODE_ORDER = ["loop", "loop_rcd", "line_impedance"];
const RCD_SUBMODE_ORDER = ["rcd_contact", "rcd_trip_time", "rcd_trip_current", "rcd_auto"];

function usesLoopProtectionMenu(testId = state?.selectedTest) {
  return ["loop", "loop_rcd", "line_impedance"].includes(String(testId || ""));
}

function usesRcdSubModeNavigation(testId = state?.selectedTest) {
  return RCD_SUBMODE_ORDER.includes(String(testId || ""));
}

function isRcdMeasurementMode(testId = state?.selectedTest) {
  return ["rcd_contact", "rcd_trip_time", "rcd_trip_current", "rcd_auto"].includes(String(testId || ""));
}

function rcdTripsInSelectedMode(testId = state?.selectedTest) {
  return ["rcd_trip_time", "rcd_trip_current", "rcd_auto"].includes(String(testId || ""));
}

const state = {
  selectedTest: ACTIVE_TESTS[0].id,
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
    setupCursor: 0,
    paramBackup: null,
    memoryCursor: 0,
    notice: "",
    gridSample: null,
    batteryLevel: 0.86,
    voltagePulseActive: false,
    voltagePulseTimer: null
  },
  setup: { ...DEFAULT_SETUP_SETTINGS },
  boardSwitches: {},
  boardSlideIndex: 0,
  circuitSwitches: {},
  boardIdTripLatched: false,
  boardLeadSelected: null,
  boardConnectionsBySlide: {},
  boardUndoBySlide: {},
  boardRedoBySlide: {},
  measurementMemory: {},
  boardDrag: null,
  boardDragSuppressClick: false,
  boardHoverTargetId: null,
  boardRecommendation: {
    visible: false,
    slideIndex: null,
    connections: [],
    message: "",
    tone: "neutral",
    variantIndex: 0,
    variantCount: 0
  },
  insulationConfigTipDismissed: false,
  compCalibrationSignature: ""
};

const refs = {
  appShell: document.querySelector(".app-shell"),
  boardArea: document.querySelector(".board-area"),
  deviceArea: document.querySelector(".device-area"),
  insulationConfigTip: document.getElementById("insulationConfigTip"),
  lineDistanceTip: document.getElementById("lineDistanceTip"),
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
  batteryFill: document.getElementById("batteryFill"),
  softPlay: document.getElementById("softPlay"),
  softComp: document.getElementById("softComp"),
  softAux: document.getElementById("softAux"),
  softCancel: document.getElementById("softCancel"),
  monitorL: document.getElementById("monitorL"),
  monitorN: document.getElementById("monitorN"),
  monitorLN: document.getElementById("monitorLN"),
  wireLayer: document.getElementById("wireLayer"),
  nodeLayer: document.getElementById("nodeLayer"),
  benchGuides: document.getElementById("benchGuides"),
  activeLeads: document.getElementById("activeLeads"),
  boardTrack: document.getElementById("boardTrack"),
  boardPrevBtn: document.getElementById("boardPrevBtn"),
  boardNextBtn: document.getElementById("boardNextBtn"),
  boardUndoBtn: document.getElementById("boardUndoBtn"),
  boardRedoBtn: document.getElementById("boardRedoBtn"),
  boardPageLabel: document.getElementById("boardPageLabel"),
  boardWiringHint: document.getElementById("boardWiringHint"),
  boardClearConnectionsBtn: document.getElementById("boardClearConnectionsBtn"),
  connectionErrorCta: document.getElementById("connectionErrorCta")
};

const BOARD_UI_STORAGE_KEY = "kps6010_board_ui_v4";

function getBoardTerminalLabel(leadId) {
  const terminal = BOARD_KPS_TERMINALS.find((item) => item.id === String(leadId || ""));
  return terminal ? terminal.label : String(leadId || "");
}

function getBoardTargetMeta(targetId, slideIndex = getActiveBoardSlideIndex()) {
  return getBoardTargetsForSlide(slideIndex).find((target) => target.id === String(targetId || "")) || null;
}

function getBoardTargetLabel(targetId, slideIndex = getActiveBoardSlideIndex()) {
  const target = getBoardTargetMeta(targetId, slideIndex);
  return target ? target.label : String(targetId || "");
}

function getCompactBoardTargetLabel(targetId, slideIndex = getActiveBoardSlideIndex()) {
  const compactMap = {
    pe_bar_top: "Regleta PE",
    pe_bar_bottom: "Regleta PE",
    c1_n_inf: "C10A N",
    c1_l_inf: "C10A L",
    c2_n_inf: "C16A N",
    c2_l_inf: "C16A L",
    socket4_s: "Conector Schuko",
    socket2_s: "Conector Schuko",
    socket4_pe: "Enchufe PE",
    socket2_pe: "Enchufe PE"
  };
  return compactMap[String(targetId || "")] || getBoardTargetLabel(targetId, slideIndex);
}

function getBoardHintElement() {
  const activeSlide = getActiveBoardSlide();
  if (activeSlide) {
    const localHint = activeSlide.querySelector("[data-board-help-copy]");
    if (localHint) return localHint;
  }
  return refs.boardWiringHint || null;
}

function setBoardHintText(text, tone = "neutral") {
  const hintEl = getBoardHintElement();
  if (!hintEl) return;
  hintEl.textContent = text;
  hintEl.classList.remove("is-info", "is-warn");
  if (tone === "info" || tone === "warn") {
    hintEl.classList.add(`is-${tone}`);
  }
}

function clearCompCalibrationState() {
  state.compCalibrationSignature = "";
  if (state.params && state.params.r_low) {
    state.params.r_low.leadComp = "OFF";
  }
}

function getCompCalibrationSignature() {
  if (String(state.selectedTest || "") !== "r_low") return "";
  const leadL = getLeadMeasurementDetails("M_L");
  const leadN = getLeadMeasurementDetails("M_N");
  if (!leadL.targetId || !leadN.targetId) return "";
  return `r_low|slide:${getActiveBoardSlideIndex()}|L:${leadL.targetId}|N:${leadN.targetId}`;
}

function hasCompCalibrationAppliedForCurrentConnection() {
  return Boolean(state.compCalibrationSignature);
}

function isCompCalibrationPending() {
  return Boolean(getCompCalibrationSignature()) && !Boolean(state.compCalibrationSignature);
}

function renderCompensationPromptState() {
  const pending = state.deviceUi.mode === "measure" && isCompCalibrationPending();
  if (refs.softComp) {
    refs.softComp.textContent = pending ? "COMP" : "";
    refs.softComp.classList.toggle("active", pending);
    refs.softComp.classList.toggle("needs-comp", pending);
  }
  document.querySelectorAll(".machine-key[data-action=\"comp-key\"]").forEach((btn) => {
    btn.classList.toggle("needs-comp", pending);
  });
}

function hasConnectionErrorResult() {
  return Boolean(
    state.lastResult &&
    state.lastResult.testId === state.selectedTest &&
    state.lastResult.status === "warn" &&
    String(state.lastResult.main || "") === "Error de conexion"
  );
}

function renderConnectionErrorCta() {
  if (!refs.connectionErrorCta) return;
  const shouldShow = state.deviceUi.mode === "measure" && hasConnectionErrorResult();
  refs.connectionErrorCta.hidden = !shouldShow;
}

function jumpToBoardArea() {
  if (!refs.boardArea) return;
  try {
    refs.boardArea.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
  } catch (_error) {
    refs.boardArea.scrollIntoView();
  }
  if (refs.appShell && typeof refs.appShell.scrollTo === "function") {
    const left = Math.max(0, refs.boardArea.offsetLeft - 8);
    try {
      refs.appShell.scrollTo({ left, behavior: "smooth" });
    } catch (_error) {
      refs.appShell.scrollLeft = left;
    }
  }
}

function focusDeviceAreaOnMobileStart() {
  if (!refs.appShell) return;
  if (!refs.deviceArea || window.innerWidth > 920) {
    refs.appShell.classList.remove("is-positioning-start");
    return;
  }
  window.requestAnimationFrame(() => {
    const left = Math.max(0, refs.deviceArea.offsetLeft - 8);
    try {
      refs.appShell.scrollTo({ left, behavior: "auto" });
    } catch (_error) {
      refs.appShell.scrollLeft = left;
    }
    window.requestAnimationFrame(() => {
      refs.appShell?.classList.remove("is-positioning-start");
    });
  });
}

function renderInsulationConfigTip() {
  if (!refs.insulationConfigTip) return;
  const shouldShow = String(state.selectedTest || "") === "insulation" && !state.insulationConfigTipDismissed;
  refs.insulationConfigTip.hidden = !shouldShow;
}

function renderLineDistanceTip() {
  if (!refs.lineDistanceTip) return;
  const shouldShow = String(state.selectedTest || "") === "line_impedance";
  refs.lineDistanceTip.hidden = !shouldShow;
  if (!shouldShow) return;
  const activeDistance = Number(state.params?.line_impedance?.distance ?? 5);
  refs.lineDistanceTip.querySelectorAll("[data-line-distance]").forEach((btn) => {
    const value = Number(btn.getAttribute("data-line-distance"));
    btn.classList.toggle("is-active", value === activeDistance);
    btn.setAttribute("aria-pressed", value === activeDistance ? "true" : "false");
  });
}

function getBoardCalibrationReminder() {
  if (!isCompCalibrationPending()) return "";
  return "COMP antes de medir para calibrar puntas.";
}

function clearBoardRecommendationState() {
  state.boardRecommendation.visible = false;
  state.boardRecommendation.slideIndex = null;
  state.boardRecommendation.connections = [];
  state.boardRecommendation.message = "";
  state.boardRecommendation.tone = "neutral";
  state.boardRecommendation.variantIndex = 0;
  state.boardRecommendation.variantCount = 0;
}

function clearBoardRecommendationMessage() {
  if (state.boardRecommendation.visible) return;
  state.boardRecommendation.message = "";
  state.boardRecommendation.tone = "neutral";
}

function getSocketLowOhmRecommendationForSlide(slideIndex = getActiveBoardSlideIndex()) {
  const normalizedSlide = Number(slideIndex) === 3 ? 3 : 2;
  const socketPeTarget = normalizedSlide === 3 ? "socket2_pe" : "socket4_pe";
  return {
    slideIndex: normalizedSlide,
    connections: [
      { source: "M_L", target: "pe_bar_bottom", validationNode: "SOCKET_PE" },
      { source: "M_N", target: socketPeTarget, validationNode: "SOCKET_PE" }
    ]
  };
}

function getInsulationRecommendationPresets(slideIndex = getActiveBoardSlideIndex()) {
  const activeSlideIndex = Number.isFinite(Number(slideIndex)) ? Number(slideIndex) : getActiveBoardSlideIndex();
  const breakerPrefix = activeSlideIndex <= 1 ? "c1" : "c2";
  const neutralTarget = `${breakerPrefix}_n_inf`;
  const phaseTarget = `${breakerPrefix}_l_inf`;
  return [
    {
      label: "F - N",
      slideIndex: activeSlideIndex,
      connections: [
        { source: "M_L", target: neutralTarget, validationNode: "DUT_N" },
        { source: "M_N", target: phaseTarget, validationNode: "DUT_L" }
      ]
    },
    {
      label: "F - CP",
      slideIndex: activeSlideIndex,
      connections: [
        { source: "M_L", target: "pe_bar_bottom", validationNode: "DUT_PE" },
        { source: "M_N", target: phaseTarget, validationNode: "DUT_L" }
      ]
    },
    {
      label: "N - CP",
      slideIndex: activeSlideIndex,
      connections: [
        { source: "M_L", target: "pe_bar_bottom", validationNode: "DUT_PE" },
        { source: "M_N", target: neutralTarget, validationNode: "DUT_N" }
      ]
    }
  ];
}

function getSchukoOnlyRecommendationForSlide(slideIndex = getActiveBoardSlideIndex()) {
  const normalizedSlide = Number(slideIndex) === 3 ? 3 : 2;
  const shukoTarget = normalizedSlide === 3 ? "socket2_s" : "socket4_s";
  return {
    slideIndex: normalizedSlide,
    connections: [
      { source: "M_S", target: shukoTarget, validationNode: "SOCKET_S" }
    ]
  };
}

function getBoardRecommendationSpec() {
  const test = getTestById(state.selectedTest);
  const params = state.params[state.selectedTest] || {};
  if (!test) {
    return { supported: false, message: "No hay una medida activa para recomendar conexiones." };
  }

  if (test.id === "phase_sequence") {
    return {
      supported: false,
      message: "La secuencia de fases se hace fuera de este cuadro interactivo. Usa el esquema trifasico del panel izquierdo."
    };
  }
  if (["earth_re_4w", "earth_re_3w", "earth_ro"].includes(test.id)) {
    return {
      supported: false,
      message: "Las medidas de tierra se hacen fuera de este cuadro interactivo. Usa el esquema de puesta a tierra del panel izquierdo."
    };
  }
  if (test.id === "line_impedance" && getLineImpedanceCircuit(params) === "L-L") {
    return {
      supported: false,
      message: "La impedancia de linea L-L requiere una conexion trifasica, no disponible en este cuadro interactivo."
    };
  }
  if (test.id === "voltage_frequency" && Number(params.nominal || 230) === 400) {
    return {
      supported: false,
      message: "La tension de 400 V requiere una conexion trifasica, no disponible en este cuadro interactivo."
    };
  }

  if (["r_low", "continuity"].includes(test.id)) {
    const activeSlideIndex = getActiveBoardSlideIndex();
    return {
      supported: true,
      preset: getSocketLowOhmRecommendationForSlide(activeSlideIndex)
    };
  }

  if (test.id === "insulation") {
    return {
      supported: true,
      presets: getInsulationRecommendationPresets(getActiveBoardSlideIndex())
    };
  }

  if (["line_impedance", "loop_rcd", "rcd_trip_time", "rcd_trip_current"].includes(test.id)) {
    return {
      supported: true,
      preset: getSchukoOnlyRecommendationForSlide(getActiveBoardSlideIndex())
    };
  }

  const preferredSlides = ["insulation", "r_low", "continuity"].includes(test.id)
    ? [0, 1, 3]
    : [2, 3];

  return {
    supported: true,
    alternatives: getRequiredAlternatives(test, params),
    preferredSlides
  };
}

function buildBoardRecommendationPairsForSlide(alternative, slideIndex) {
  if (!Array.isArray(alternative) || !alternative.length) return null;
  const targetMap = BOARD_PREFERRED_TARGETS_BY_SLIDE[slideIndex];
  if (!targetMap) return null;

  const pairs = [];
  for (const pair of alternative) {
    if (!Array.isArray(pair) || pair.length < 2) return null;
    const source = String(pair[0] || "");
    const validationNode = String(pair[1] || "");
    const target = targetMap[validationNode];
    if (!target) return null;
    pairs.push({ source, target, validationNode });
  }
  return pairs;
}

function buildBoardRecommendationMessage(slideIndex, connections) {
  const slideLabel = `Circuito ${Number(slideIndex) + 1}`;
  const connectionsText = connections.map((connection) => {
    const leadLabel = getBoardTerminalLabel(connection.source);
    const targetLabel = getCompactBoardTargetLabel(connection.target, slideIndex);
    return `${leadLabel} -> ${targetLabel}`;
  });
  return `${slideLabel}: ${connectionsText.join(" | ")}`;
}

function buildBoardRecommendationVariantMessage(slideIndex, label, variantIndex, variantCount, connections) {
  const base = buildBoardRecommendationMessage(slideIndex, connections);
  if (!variantCount || variantCount <= 1) return base;
  const prefix = `Hipotesis ${Number(variantIndex) + 1}/${variantCount}`;
  return label ? `${prefix} ${label}: ${base}` : `${prefix}: ${base}`;
}

function buildBoardConnectionEntries(connections) {
  if (!Array.isArray(connections)) return [];
  return connections
    .map((connection) => {
      const source = String(connection?.source || "");
      const target = String(connection?.target || "");
      if (!source || !target) return null;
      const terminal = BOARD_KPS_TERMINALS.find((item) => item.id === source);
      return {
        key: `${source}|${target}`,
        source,
        target,
        color: terminal ? terminal.color : "#2f9f49"
      };
    })
    .filter(Boolean);
}

function syncBoardConnectionsToRecommendation(slideIndex, connections, preserveExistingConnections = false) {
  const nextConnections = buildBoardConnectionEntries(connections);
  const currentConnections = ensureBoardSlideConnections(slideIndex);
  const beforeSnapshot = cloneBoardConnections(currentConnections);
  const beforeSignature = boardConnectionsSignature(beforeSnapshot);
  let mergedConnections = nextConnections;
  if (preserveExistingConnections) {
    const bySource = new Map(beforeSnapshot.map((connection) => [connection.source, { ...connection }]));
    nextConnections.forEach((connection) => {
      bySource.set(connection.source, { ...connection });
    });
    mergedConnections = Array.from(bySource.values());
  }
  const afterSignature = boardConnectionsSignature(mergedConnections);
  if (beforeSignature === afterSignature) return false;

  pushBoardUndoSnapshot(slideIndex, beforeSnapshot);
  state.boardConnectionsBySlide[slideIndex] = cloneBoardConnections(mergedConnections);
  persistBoardUiState();
  vibrationPulse(12);
  return true;
}

function resolveBoardRecommendation(variantIndex = 0) {
  const spec = getBoardRecommendationSpec();
  const activeSlideIndex = getActiveBoardSlideIndex();
  if (!spec.supported) {
    return {
      supported: false,
      slideIndex: activeSlideIndex,
      connections: [],
      message: spec.message
    };
  }

  if (spec.preset) {
    return {
      supported: true,
      slideIndex: spec.preset.slideIndex,
      connections: spec.preset.connections,
      message: buildBoardRecommendationMessage(spec.preset.slideIndex, spec.preset.connections),
      preserveExistingConnections: Boolean(spec.preset.preserveExistingConnections),
      variantIndex: 0,
      variantCount: 1
    };
  }

  if (Array.isArray(spec.presets) && spec.presets.length) {
    const normalizedIndex = Math.max(0, Math.min(Number(variantIndex) || 0, spec.presets.length - 1));
    const preset = spec.presets[normalizedIndex];
    return {
      supported: true,
      slideIndex: preset.slideIndex,
      connections: preset.connections,
      message: buildBoardRecommendationVariantMessage(
        preset.slideIndex,
        preset.label,
        normalizedIndex,
        spec.presets.length,
        preset.connections
      ),
      preserveExistingConnections: Boolean(preset.preserveExistingConnections),
      variantIndex: normalizedIndex,
      variantCount: spec.presets.length
    };
  }

  const candidateSlides = [];
  if (!candidateSlides.includes(activeSlideIndex)) {
    candidateSlides.push(activeSlideIndex);
  }
  spec.preferredSlides.forEach((slideIndex) => {
    if (!candidateSlides.includes(slideIndex)) {
      candidateSlides.push(slideIndex);
    }
  });

  for (const slideIndex of candidateSlides) {
    for (const alternative of spec.alternatives) {
      const connections = buildBoardRecommendationPairsForSlide(alternative, slideIndex);
      if (!connections) continue;
      return {
      supported: true,
      slideIndex,
      connections,
      message: buildBoardRecommendationMessage(slideIndex, connections),
      preserveExistingConnections: false,
      variantIndex: 0,
      variantCount: 1
    };
  }
  }

  return {
    supported: false,
    slideIndex: activeSlideIndex,
    connections: [],
    message: "No hay una recomendacion disponible para esta medida en el cuadro actual.",
    preserveExistingConnections: false,
    variantIndex: 0,
    variantCount: 0
  };
}

function applyBoardRecommendation(forceVisible = false) {
  const canCycleInsulation = String(state.selectedTest || "") === "insulation"
    && state.boardRecommendation.visible
    && state.boardRecommendation.variantCount > 1;
  const hasRecommendationState = state.boardRecommendation.visible || Boolean(state.boardRecommendation.message);
  let nextVisible = forceVisible ? true : !hasRecommendationState;
  let nextVariantIndex = 0;

  if (forceVisible) {
    nextVariantIndex = Math.max(0, Number(state.boardRecommendation.variantIndex) || 0);
  } else if (canCycleInsulation) {
    nextVariantIndex = (Number(state.boardRecommendation.variantIndex) || 0) + 1;
    if (nextVariantIndex >= state.boardRecommendation.variantCount) {
      clearBoardRecommendationState();
      renderBoardConnections();
      return;
    }
    nextVisible = true;
  }

  if (!nextVisible) {
    clearBoardRecommendationState();
    renderBoardConnections();
    return;
  }

  const recommendation = resolveBoardRecommendation(nextVariantIndex);
  state.boardRecommendation.visible = recommendation.supported;
  state.boardRecommendation.slideIndex = recommendation.slideIndex;
  state.boardRecommendation.connections = recommendation.supported ? recommendation.connections : [];
  state.boardRecommendation.message = recommendation.message;
  state.boardRecommendation.tone = recommendation.supported ? "info" : "warn";
  state.boardRecommendation.variantIndex = recommendation.variantIndex || 0;
  state.boardRecommendation.variantCount = recommendation.variantCount || 0;

  if (recommendation.supported) {
    syncBoardConnectionsToRecommendation(
      recommendation.slideIndex,
      recommendation.connections,
      Boolean(recommendation.preserveExistingConnections)
    );
  }

  if (recommendation.supported && recommendation.slideIndex !== state.boardSlideIndex) {
    state.boardSlideIndex = recommendation.slideIndex;
    state.boardLeadSelected = null;
    state.boardHoverTargetId = null;
    state.boardDrag = null;
    state.boardDragSuppressClick = false;
    renderBoardCarousel();
    persistBoardUiState();
    return;
  }

  renderBoardConnections();
}

function refreshBoardRecommendationIfVisible() {
  if (state.boardRecommendation.visible) {
    applyBoardRecommendation(true);
    return;
  }
  if (state.boardRecommendation.message) {
    renderBoardConnections();
  }
}

function setDeviceMode(mode) {
  state.deviceUi.mode = mode;
}

function clearDeviceNotice() {
  state.deviceUi.notice = "";
}

function setDeviceNotice(text) {
  state.deviceUi.notice = text;
}

function clearVoltagePulse() {
  if (state.deviceUi.voltagePulseTimer) {
    window.clearTimeout(state.deviceUi.voltagePulseTimer);
    state.deviceUi.voltagePulseTimer = null;
  }
  state.deviceUi.voltagePulseActive = false;
}

function triggerVoltagePulse(durationMs = 2000) {
  clearVoltagePulse();
  state.deviceUi.voltagePulseActive = true;
  state.deviceUi.voltagePulseTimer = window.setTimeout(() => {
    state.deviceUi.voltagePulseTimer = null;
    state.deviceUi.voltagePulseActive = false;
    renderScreen();
  }, durationMs);
}

function getCurrentTestParams() {
  return state.params[state.selectedTest] || {};
}

function initBoardState() {
  state.boardSwitches = {
    iga: false,
    id: false,
    c1: false,
    c2: false,
    c3: false,
    c4: false,
    c5: false
  };
  state.boardIdTripLatched = false;
}

function initCircuitSwitchState() {
  state.circuitSwitches = {};
  document.querySelectorAll(".circuit-switch[data-circuit-switch]").forEach((btn) => {
    const key = btn.getAttribute("data-circuit-switch");
    if (key) state.circuitSwitches[key] = false;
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
  state.boardHoverTargetId = null;
  state.boardConnectionsBySlide = {};
  state.boardUndoBySlide = {};
  state.boardRedoBySlide = {};
  if (!refs.boardTrack) return;
  refs.boardTrack.querySelectorAll(".board-slide[data-board-slide]").forEach((slide) => {
    const idx = Number(slide.getAttribute("data-board-slide"));
    if (Number.isFinite(idx)) {
      state.boardConnectionsBySlide[idx] = [];
      state.boardUndoBySlide[idx] = [];
      state.boardRedoBySlide[idx] = [];
    }
  });
}

function cloneBoardConnections(connections) {
  if (!Array.isArray(connections)) return [];
  return connections.map((connection) => ({ ...connection }));
}

function boardConnectionsSignature(connections) {
  if (!Array.isArray(connections) || !connections.length) return "";
  return connections
    .map((connection) => `${connection.source}|${connection.target}`)
    .sort()
    .join(";");
}

function ensureBoardHistoryBuckets(slideIndex) {
  const idx = Number.isFinite(slideIndex) ? slideIndex : 0;
  if (!Array.isArray(state.boardUndoBySlide[idx])) state.boardUndoBySlide[idx] = [];
  if (!Array.isArray(state.boardRedoBySlide[idx])) state.boardRedoBySlide[idx] = [];
  return idx;
}

function pushBoardUndoSnapshot(slideIndex, previousConnections) {
  const idx = ensureBoardHistoryBuckets(slideIndex);
  state.boardUndoBySlide[idx].push(cloneBoardConnections(previousConnections));
  if (state.boardUndoBySlide[idx].length > 40) {
    state.boardUndoBySlide[idx].shift();
  }
  state.boardRedoBySlide[idx] = [];
}

function vibrationPulse(pattern) {
  if (!("vibrate" in navigator)) return;
  try {
    navigator.vibrate(pattern);
  } catch (_error) {
    // Ignore unsupported vibration errors.
  }
}

function serializeBoardUiState() {
  const serializedConnections = {};
  Object.keys(state.boardConnectionsBySlide || {}).forEach((key) => {
    serializedConnections[key] = cloneBoardConnections(state.boardConnectionsBySlide[key]);
  });
  return {
    version: 4,
    boardConnectionsBySlide: serializedConnections
  };
}

function persistBoardUiState() {
  try {
    window.localStorage.setItem(BOARD_UI_STORAGE_KEY, JSON.stringify(serializeBoardUiState()));
  } catch (_error) {
    // Ignore storage quota/availability issues.
  }
}

function loadBoardUiState() {
  let raw = "";
  try {
    raw = window.localStorage.getItem(BOARD_UI_STORAGE_KEY) || "";
  } catch (_error) {
    raw = "";
  }
  if (!raw) return;

  let parsed = null;
  try {
    parsed = JSON.parse(raw);
  } catch (_error) {
    return;
  }
  if (!parsed || typeof parsed !== "object") return;

  const validSources = new Set(BOARD_KPS_TERMINALS.map((terminal) => terminal.id));
  if (parsed.boardConnectionsBySlide && typeof parsed.boardConnectionsBySlide === "object") {
    Object.keys(state.boardConnectionsBySlide).forEach((key) => {
      const sourceList = Array.isArray(parsed.boardConnectionsBySlide[key]) ? parsed.boardConnectionsBySlide[key] : [];
      const bySource = new Map();
      sourceList.forEach((connection) => {
        if (!connection || typeof connection !== "object") return;
        const source = String(connection.source || "");
        const target = String(connection.target || "");
        if (!validSources.has(source) || !target) return;
        bySource.set(source, {
          key: `${source}|${target}`,
          source,
          target,
          color: typeof connection.color === "string" && connection.color ? connection.color : "#2f9f49"
        });
      });
      state.boardConnectionsBySlide[key] = Array.from(bySource.values());
    });
  }
}

function renderBoardHistoryControls() {
  const idx = ensureBoardHistoryBuckets(getActiveBoardSlideIndex());
  const undoCount = state.boardUndoBySlide[idx].length;
  const redoCount = state.boardRedoBySlide[idx].length;

  if (refs.boardUndoBtn) {
    refs.boardUndoBtn.disabled = undoCount === 0;
    refs.boardUndoBtn.title = undoCount ? `Deshacer (${undoCount})` : "Sin acciones para deshacer";
  }
  if (refs.boardRedoBtn) {
    refs.boardRedoBtn.disabled = redoCount === 0;
    refs.boardRedoBtn.title = redoCount ? `Rehacer (${redoCount})` : "Sin acciones para rehacer";
  }
}

function undoBoardConnectionChange() {
  const slideIndex = ensureBoardHistoryBuckets(getActiveBoardSlideIndex());
  if (!state.boardUndoBySlide[slideIndex].length) return;
  const current = cloneBoardConnections(ensureBoardSlideConnections(slideIndex));
  const previous = state.boardUndoBySlide[slideIndex].pop();
  state.boardRedoBySlide[slideIndex].push(current);
  if (state.boardRedoBySlide[slideIndex].length > 40) {
    state.boardRedoBySlide[slideIndex].shift();
  }
  state.boardConnectionsBySlide[slideIndex] = cloneBoardConnections(previous);
  state.boardLeadSelected = null;
  state.boardHoverTargetId = null;
  renderBoardConnections();
  persistBoardUiState();
  vibrationPulse(8);
}

function redoBoardConnectionChange() {
  const slideIndex = ensureBoardHistoryBuckets(getActiveBoardSlideIndex());
  if (!state.boardRedoBySlide[slideIndex].length) return;
  const current = cloneBoardConnections(ensureBoardSlideConnections(slideIndex));
  const next = state.boardRedoBySlide[slideIndex].pop();
  state.boardUndoBySlide[slideIndex].push(current);
  if (state.boardUndoBySlide[slideIndex].length > 40) {
    state.boardUndoBySlide[slideIndex].shift();
  }
  state.boardConnectionsBySlide[slideIndex] = cloneBoardConnections(next);
  state.boardLeadSelected = null;
  state.boardHoverTargetId = null;
  renderBoardConnections();
  persistBoardUiState();
  vibrationPulse(8);
}

function buildBoardKpsRack(rackEl) {
  if (!rackEl || rackEl.dataset.ready === "1") return;
  const row = document.createElement("div");
  row.className = "board-kps-row";
  BOARD_KPS_TERMINALS.forEach((terminal) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "board-kps-terminal";
    if (terminal.id === "M_S") {
      btn.classList.add("terminal-shuko");
    }
    btn.setAttribute("data-kps-node", terminal.id);
    btn.setAttribute("aria-label", `Borne KPS ${terminal.label}`);
    btn.title = `KPS ${terminal.label}`;

    const dot = document.createElement("span");
    dot.className = "board-kps-dot";
    dot.style.setProperty("--lead-color", terminal.color);
    btn.appendChild(dot);

    const text = document.createElement("span");
    text.className = "board-kps-label";
    text.textContent = terminal.label;
    btn.appendChild(text);

    row.appendChild(btn);
  });

  const strip = document.createElement("div");
  strip.className = "board-connection-strip";

  const recommendBtn = document.createElement("button");
  recommendBtn.type = "button";
  recommendBtn.className = "board-recommend-btn";
  recommendBtn.setAttribute("data-board-recommend", "toggle");
  recommendBtn.setAttribute("aria-pressed", "false");
  recommendBtn.textContent = "Recomendacion";
  strip.appendChild(recommendBtn);

  const copy = document.createElement("span");
  copy.className = "board-wiring-hint";
  copy.setAttribute("data-board-help-copy", "1");
  copy.textContent = BOARD_HELP_DEFAULT_TEXT;
  strip.appendChild(copy);

  rackEl.innerHTML = "";
  rackEl.appendChild(row);
  rackEl.appendChild(strip);
  rackEl.dataset.ready = "1";
}

function buildBoardTargets(slide) {
  if (!slide) return;
  const overlay = slide.querySelector(".board-overlay");
  if (!overlay) return;
  overlay.querySelectorAll(".board-target-node").forEach((node) => node.remove());
  overlay.querySelectorAll(".board-schuko-cover").forEach((node) => node.remove());

  const slideIndex = Number(slide.getAttribute("data-board-slide"));
  const targets = getBoardTargetsForSlide(Number.isFinite(slideIndex) ? slideIndex : 0);
  targets.forEach((target) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "board-target-node";
    if (/^s\d(?:[ab])?_t\d$/.test(target.id)) {
      btn.classList.add("target-switch-node");
    } else if (/^socket\d+_s$/.test(target.id)) {
      btn.classList.add("target-shuko-node");
    }
    btn.style.left = `${target.x}%`;
    btn.style.top = `${target.y}%`;
    btn.style.setProperty("--target-color", target.color || "#f4b032");
    btn.setAttribute("data-target-node", target.id);
    btn.setAttribute("data-target-label", target.label);
    btn.setAttribute("aria-label", target.label);
    btn.title = target.label;
    overlay.appendChild(btn);
  });

  const schukoCover = BOARD_SCHUKO_SOCKET_COVERS[slideIndex];
  if (schukoCover) {
    const cover = document.createElement("span");
    cover.className = "board-schuko-cover";
    cover.style.left = `${schukoCover.x}%`;
    cover.style.top = `${schukoCover.y}%`;
    cover.setAttribute("data-schuko-cover", "1");
    cover.setAttribute("aria-hidden", "true");
    cover.title = schukoCover.label;
    overlay.appendChild(cover);
  }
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

function getBoardLeadAnchorPoint(element, rootRect) {
  const rect = element.getBoundingClientRect();
  return {
    x: rect.left - rootRect.left + rect.width / 2,
    y: Math.max(0, rect.top - rootRect.top - 4)
  };
}

function getClosestBoardTargetAtPoint(clientX, clientY, maxDistancePx = 26, slide = null) {
  const activeSlide = slide || getActiveBoardSlide();
  if (!activeSlide) return null;
  let best = null;
  activeSlide.querySelectorAll(".board-target-node[data-target-node]").forEach((btn) => {
    const rect = btn.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const distance = Math.hypot(clientX - cx, clientY - cy);
    const isSwitchTarget = btn.classList.contains("target-switch-node");
    const allowedDistance = maxDistancePx + (isSwitchTarget ? 12 : 0);
    if (distance > allowedDistance) return;
    const normalizedScore = distance / Math.max(1, allowedDistance);
    if (!best || normalizedScore < best.score) {
      best = { btn, score: normalizedScore };
    }
  });
  return best ? best.btn : null;
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function buildBoardWirePathD(sourcePoint, targetPoint, laneIndex = 0, laneTotal = 1) {
  const dx = targetPoint.x - sourcePoint.x;
  const dy = targetPoint.y - sourcePoint.y;
  const laneCenter = (laneTotal - 1) / 2;
  const laneOffset = (laneIndex - laneCenter) * 14;

  const c1x = sourcePoint.x + dx * 0.22 + laneOffset;
  const c1y = sourcePoint.y + dy * 0.14 - Math.sign(dy || 1) * 6;
  const c2x = sourcePoint.x + dx * 0.78 + laneOffset;
  const c2y = sourcePoint.y + dy * 0.86 + Math.sign(dy || 1) * 6;

  return `M ${sourcePoint.x.toFixed(1)} ${sourcePoint.y.toFixed(1)} C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${targetPoint.x.toFixed(1)} ${targetPoint.y.toFixed(1)}`;
}

function drawBoardWirePath(wireLayer, sourcePoint, targetPoint, color, preview = false, laneIndex = 0, laneTotal = 1) {
  if (!wireLayer) return;
  const svgNS = "http://www.w3.org/2000/svg";
  const path = document.createElementNS(svgNS, "path");
  path.setAttribute("class", preview ? "board-wire board-wire-preview" : "board-wire");
  path.setAttribute("d", buildBoardWirePathD(sourcePoint, targetPoint, laneIndex, laneTotal));
  path.setAttribute("stroke", color);
  wireLayer.appendChild(path);
}

function startBoardLeadDragCandidate(nodeId, event) {
  if (!nodeId) return;
  state.boardLeadSelected = nodeId;
  state.boardHoverTargetId = null;
  state.boardDrag = {
    source: nodeId,
    pointerId: event.pointerId,
    startX: event.clientX,
    startY: event.clientY,
    clientX: event.clientX,
    clientY: event.clientY,
    pending: true,
    active: false
  };
  renderBoardConnections();
}

function updateBoardLeadDrag(event) {
  const drag = state.boardDrag;
  if (!drag) return;
  if (typeof drag.pointerId === "number" && typeof event.pointerId === "number" && drag.pointerId !== event.pointerId) return;

  drag.clientX = event.clientX;
  drag.clientY = event.clientY;
  if (drag.pending) {
    const dx = drag.clientX - drag.startX;
    const dy = drag.clientY - drag.startY;
    if (Math.hypot(dx, dy) >= 2) {
      drag.pending = false;
      drag.active = true;
      state.boardDragSuppressClick = true;
    }
  }
  if (drag.active) {
    const nearTarget = getClosestBoardTargetAtPoint(event.clientX, event.clientY, 28);
    state.boardHoverTargetId = nearTarget ? nearTarget.getAttribute("data-target-node") : null;
    renderBoardConnections();
  }
}

function finishBoardLeadDrag(event) {
  const drag = state.boardDrag;
  if (!drag) return false;
  if (typeof drag.pointerId === "number" && typeof event.pointerId === "number" && drag.pointerId !== event.pointerId) return false;

  state.boardDrag = null;
  state.boardHoverTargetId = null;
  if (!drag.active) {
    const activeConnections = ensureBoardSlideConnections(getActiveBoardSlideIndex());
    const sourceHasConnection = activeConnections.some((connection) => connection.source === drag.source);
    if (sourceHasConnection) {
      removeBoardConnectionForLead(drag.source);
      state.boardDragSuppressClick = true;
      return true;
    }
    state.boardLeadSelected = drag.source;
    state.boardHoverTargetId = null;
    renderBoardConnections();
    state.boardDragSuppressClick = true;
    return true;
  }

  const dropEl = document.elementFromPoint(event.clientX, event.clientY);
  let targetBtn = dropEl ? dropEl.closest(".board-target-node[data-target-node]") : null;
  if (!targetBtn) {
    targetBtn = getClosestBoardTargetAtPoint(event.clientX, event.clientY, 34);
  }
  if (targetBtn) {
    connectBoardLeadToTarget(targetBtn.getAttribute("data-target-node"));
  } else {
    renderBoardConnections();
  }
  state.boardDragSuppressClick = true;
  return true;
}

function cancelBoardLeadDrag() {
  if (!state.boardDrag) return;
  state.boardDrag = null;
  state.boardHoverTargetId = null;
  renderBoardConnections();
}

function renderBoardConnectionHint() {
  const reminder = getBoardCalibrationReminder();
  if (state.boardDrag && state.boardDrag.active) {
    setBoardHintText("Arrastra el cable hasta el borne deseado y suelta para conectar.");
    return;
  }
  if (state.boardRecommendation.message) {
    const message = reminder ? `${state.boardRecommendation.message}\n${reminder}` : state.boardRecommendation.message;
    setBoardHintText(message, state.boardRecommendation.tone);
    return;
  }
  const activeConnections = ensureBoardSlideConnections(getActiveBoardSlideIndex());
  if (state.boardLeadSelected) {
    const lead = BOARD_KPS_TERMINALS.find((item) => item.id === state.boardLeadSelected);
    setBoardHintText(`Borne KPS seleccionado: ${lead ? lead.label : state.boardLeadSelected}. Pulsa ahora un borne del esquema.`);
    return;
  }
  if (activeConnections.length > 0) {
    const message = reminder
      ? `Conexiones activas en este circuito: ${activeConnections.length}.\n${reminder}`
      : `Conexiones activas en este circuito: ${activeConnections.length}.`;
    setBoardHintText(message, reminder ? "info" : "neutral");
    return;
  }
  setBoardHintText(BOARD_HELP_DEFAULT_TEXT);
}

function renderBoardConnections() {
  if (!refs.boardTrack) return;

  const activeSlide = getActiveBoardSlide();
  const activeIndex = getActiveBoardSlideIndex();
  const activeConnections = ensureBoardSlideConnections(activeIndex);
  const connectedSources = new Set(activeConnections.map((connection) => connection.source));
  const activeRecommendation = state.boardRecommendation.visible && state.boardRecommendation.slideIndex === activeIndex
    ? state.boardRecommendation.connections
    : [];
  const recommendedSources = new Set(activeRecommendation.map((connection) => connection.source));
  const recommendedTargets = new Set(activeRecommendation.map((connection) => connection.target));

  refs.boardTrack.querySelectorAll(".board-kps-terminal[data-kps-node]").forEach((btn) => {
    const nodeId = btn.getAttribute("data-kps-node");
    const selected = nodeId === state.boardLeadSelected;
    const connected = connectedSources.has(nodeId) || recommendedSources.has(nodeId);
    btn.classList.toggle("active", selected);
    btn.classList.toggle("connected", connected);
    btn.classList.remove("recommended");
    btn.setAttribute("aria-pressed", selected ? "true" : "false");
  });

  refs.boardTrack.querySelectorAll(".board-recommend-btn[data-board-recommend]").forEach((btn) => {
    const isOn = state.boardRecommendation.visible || Boolean(state.boardRecommendation.message);
    btn.classList.toggle("is-active", isOn);
    btn.setAttribute("aria-pressed", isOn ? "true" : "false");
    if (
      isOn &&
      String(state.selectedTest || "") === "insulation" &&
      Number(state.boardRecommendation.variantCount || 0) > 1
    ) {
      const isLastVariant = Number(state.boardRecommendation.variantIndex || 0) >= Number(state.boardRecommendation.variantCount || 0) - 1;
      btn.textContent = isLastVariant ? "Ocultar ayuda" : "Siguiente ayuda";
    } else {
      btn.textContent = isOn ? "Ocultar ayuda" : "Recomendacion";
    }
  });

  refs.boardTrack.querySelectorAll(".board-target-node[data-target-node]").forEach((btn) => {
    btn.classList.remove("connected");
    btn.classList.remove("hover-target");
    btn.classList.remove("recommended");
  });

  if (activeSlide) {
    const connectedTargets = new Set(activeConnections.map((conn) => conn.target));
    activeSlide.querySelectorAll(".board-target-node[data-target-node]").forEach((btn) => {
      const targetId = btn.getAttribute("data-target-node");
      const isConnected = connectedTargets.has(targetId);
      const isRecommended = recommendedTargets.has(targetId);
      btn.classList.toggle("connected", isConnected);
      btn.classList.toggle("hover-target", targetId === state.boardHoverTargetId);
      btn.classList.toggle("recommended", isRecommended);
      const baseLabel = btn.getAttribute("data-target-label") || targetId;
      btn.title = isConnected ? `${baseLabel} (conectado)` : baseLabel;
    });

    const schukoConnected = connectedTargets.has("socket4_s") || connectedTargets.has("socket2_s");
    activeSlide.querySelectorAll(".board-schuko-cover[data-schuko-cover]").forEach((cover) => {
      cover.classList.toggle("active", schukoConnected);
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
      const wireCanvas = activeSlide.querySelector(".board-wire-canvas");
      if (wireCanvas) {
        const vw = Math.max(1, rootRect.width);
        const vh = Math.max(1, rootRect.height);
        wireCanvas.setAttribute("viewBox", `0 0 ${vw.toFixed(1)} ${vh.toFixed(1)}`);
      }

      const sourceOrder = new Map(BOARD_KPS_TERMINALS.map((terminal, idx) => [terminal.id, idx]));
      const drawConnections = [...activeConnections].sort((a, b) => {
        const sa = sourceOrder.has(a.source) ? sourceOrder.get(a.source) : 99;
        const sb = sourceOrder.has(b.source) ? sourceOrder.get(b.source) : 99;
        if (sa !== sb) return sa - sb;
        return String(a.target).localeCompare(String(b.target));
      });
      const totalConnections = Math.max(1, drawConnections.length);

      drawConnections.forEach((connection, index) => {
        const sourceNode = activeSlide.querySelector(`.board-kps-terminal[data-kps-node="${connection.source}"]`);
        const targetNode = activeSlide.querySelector(`.board-target-node[data-target-node="${connection.target}"]`);
        if (!sourceNode || !targetNode) return;

        const sourcePoint = getBoardLeadAnchorPoint(sourceNode, rootRect);
        const targetPoint = getCenterRelativeToRoot(targetNode, rootRect);
        drawBoardWirePath(wireLayer, sourcePoint, targetPoint, connection.color, false, index, totalConnections);
      });

      activeRecommendation.forEach((connection, index) => {
        const sourceNode = activeSlide.querySelector(`.board-kps-terminal[data-kps-node="${connection.source}"]`);
        const targetNode = activeSlide.querySelector(`.board-target-node[data-target-node="${connection.target}"]`);
        if (!sourceNode || !targetNode) return;

        const sourcePoint = getBoardLeadAnchorPoint(sourceNode, rootRect);
        const targetPoint = getCenterRelativeToRoot(targetNode, rootRect);
        const terminal = BOARD_KPS_TERMINALS.find((item) => item.id === connection.source);
        drawBoardWirePath(
          wireLayer,
          sourcePoint,
          targetPoint,
          terminal ? terminal.color : "#f2a21e",
          true,
          index,
          Math.max(1, activeRecommendation.length)
        );
      });

      if (state.boardDrag && state.boardDrag.active) {
        const sourceNode = activeSlide.querySelector(`.board-kps-terminal[data-kps-node="${state.boardDrag.source}"]`);
        if (sourceNode) {
          const sourcePoint = getBoardLeadAnchorPoint(sourceNode, rootRect);
          const dragPoint = {
            x: clamp(state.boardDrag.clientX - rootRect.left, 0, rootRect.width),
            y: clamp(state.boardDrag.clientY - rootRect.top, 0, rootRect.height)
          };
          const lead = BOARD_KPS_TERMINALS.find((item) => item.id === state.boardDrag.source);
          drawBoardWirePath(wireLayer, sourcePoint, dragPoint, lead ? lead.color : "#2f9f49", true, totalConnections, totalConnections + 1);
        }
      }
    }
  }

  renderBoardHistoryControls();
  renderBoardConnectionHint();
  renderCompensationPromptState();
  refreshElectricalMonitor();
}

function selectBoardLead(nodeId) {
  if (!nodeId) return;
  clearBoardRecommendationMessage();
  state.boardLeadSelected = state.boardLeadSelected === nodeId ? null : nodeId;
  renderBoardConnections();
}

function removeBoardConnectionForLead(nodeId) {
  if (!nodeId) return false;
  const slideIndex = getActiveBoardSlideIndex();
  const connections = ensureBoardSlideConnections(slideIndex);
  const existingIndex = connections.findIndex((connection) => connection.source === nodeId);
  if (existingIndex < 0) return false;

  const beforeSnapshot = cloneBoardConnections(connections);
  connections.splice(existingIndex, 1);
  pushBoardUndoSnapshot(slideIndex, beforeSnapshot);
  clearBoardRecommendationMessage();
  state.boardLeadSelected = null;
  state.boardHoverTargetId = null;
  persistBoardUiState();
  vibrationPulse(8);
  renderBoardConnections();
  return true;
}

function connectBoardLeadToTarget(targetId) {
  if (!targetId || !state.boardLeadSelected) {
    renderBoardConnectionHint();
    return;
  }
  clearBoardRecommendationMessage();
  const slideIndex = getActiveBoardSlideIndex();
  const connections = ensureBoardSlideConnections(slideIndex);
  const beforeSnapshot = cloneBoardConnections(connections);
  const beforeSignature = boardConnectionsSignature(beforeSnapshot);
  const source = state.boardLeadSelected;

  // Enforce exactly one cable per KPS terminal (source) on each slide.
  let currentForSource = null;
  for (let idx = connections.length - 1; idx >= 0; idx -= 1) {
    if (connections[idx].source === source) {
      if (!currentForSource) {
        currentForSource = connections[idx];
      }
      connections.splice(idx, 1);
    }
  }

  if (currentForSource && currentForSource.target === targetId) {
    connections.push(currentForSource);
    renderBoardConnections();
    return;
  }

  const terminal = BOARD_KPS_TERMINALS.find((item) => item.id === source);
  connections.push({
    key: `${source}|${targetId}`,
    source,
    target: targetId,
    color: terminal ? terminal.color : "#2f9f49"
  });
  const afterSignature = boardConnectionsSignature(connections);
  if (afterSignature !== beforeSignature) {
    pushBoardUndoSnapshot(slideIndex, beforeSnapshot);
    persistBoardUiState();
    vibrationPulse(12);
  }
  renderBoardConnections();
}

function clearBoardConnectionsForActiveSlide() {
  const slideIndex = getActiveBoardSlideIndex();
  const current = ensureBoardSlideConnections(slideIndex);
  clearBoardRecommendationMessage();
  if (!current.length) {
    state.boardLeadSelected = null;
    state.boardDrag = null;
    state.boardDragSuppressClick = false;
    state.boardHoverTargetId = null;
    renderBoardConnections();
    return;
  }
  pushBoardUndoSnapshot(slideIndex, current);
  state.boardConnectionsBySlide[slideIndex] = [];
  state.boardLeadSelected = null;
  state.boardHoverTargetId = null;
  state.boardDrag = null;
  state.boardDragSuppressClick = false;
  renderBoardConnections();
  persistBoardUiState();
  vibrationPulse(10);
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
  if (slideIndex === 1) return Boolean(state.circuitSwitches.s1a) === Boolean(state.circuitSwitches.s1b);
  if (slideIndex === 3) return Boolean(state.circuitSwitches.s2a) === Boolean(state.circuitSwitches.s2b);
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
  clearBoardRecommendationMessage();
  state.boardSlideIndex += step;
  state.boardLeadSelected = null;
  state.boardHoverTargetId = null;
  state.boardDrag = null;
  state.boardDragSuppressClick = false;
  renderBoardCarousel();
  persistBoardUiState();
  if (state.boardRecommendation.visible) {
    applyBoardRecommendation(true);
  }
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

  const idCanTrip = Boolean(state.boardSwitches.iga && state.boardSwitches.id);
  document.querySelectorAll(".id-test-btn[data-id-test]").forEach((btn) => {
    btn.disabled = !idCanTrip;
    btn.title = idCanTrip ? "TEST diferencial: disparar ID" : "TEST diferencial no disponible";
  });

  const idSwitchOn = Boolean(state.boardSwitches.id);
  document.querySelectorAll(".board-switch[data-switch=\"id\"]").forEach((btn) => {
    btn.classList.toggle("tripped", !idSwitchOn && state.boardIdTripLatched);
    const base = BOARD_SWITCH_META.id ? BOARD_SWITCH_META.id.label : "ID";
    if (!idSwitchOn && state.boardIdTripLatched) {
      btn.title = `${base}: DISPARADO (rearme manual)`;
    }
  });

  renderCircuitSwitches();
  renderBoardConnectionHint();
  refreshElectricalMonitor();
}

function toggleBoardSwitch(key) {
  if (!(key in state.boardSwitches)) return;
  clearBoardRecommendationMessage();
  const nextOn = !state.boardSwitches[key];
  state.boardSwitches[key] = !state.boardSwitches[key];
  if (key === "id" && nextOn) {
    state.boardIdTripLatched = false;
  }
  renderBoardPanel();
  persistBoardUiState();
  vibrationPulse(8);
}

function triggerIdTestButton() {
  if (!state.boardSwitches.iga) return;
  if (!state.boardSwitches.id) return;
  clearBoardRecommendationMessage();
  state.boardSwitches.id = false;
  state.boardIdTripLatched = true;
  renderBoardPanel();
  persistBoardUiState();
  vibrationPulse([10, 25, 14]);
}

function toggleCircuitSwitch(key) {
  if (!(key in state.circuitSwitches)) return;
  clearBoardRecommendationMessage();
  state.circuitSwitches[key] = !state.circuitSwitches[key];
  renderBoardPanel();
  persistBoardUiState();
  vibrationPulse(7);
}

function resetBoardState() {
  initBoardState();
  state.boardIdTripLatched = false;
  renderBoardPanel();
  persistBoardUiState();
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

function screenParamLabel(field) {
  return PARAM_KEY_SCREEN_LABEL[field.key] || field.label || field.key;
}

function screenParamValue(field, value) {
  const label = optionLabelForFieldValue(field, value);
  if (label === "undefined" || label === "null") return "---";
  if (field.key === "iDeltaN") return `${label}mA`;
  if (field.key === "corr" || field.key === "fuse") return `${label}A`;
  if (field.key === "volt" || field.key === "nominal" || field.key === "ucLimit") return `${label}V`;
  if (field.key === "distance") return `${label}m`;
  if (field.key === "loopTime") {
    const current = getCurrentTestParams();
    const type = String(current.loopType ?? "C");
    const time = Number(value);
    return `${getLoopTripFactor(type, time)}In`;
  }
  if (field.key === "mult") return `${label}x`;
  return localizeDeviceText(label);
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

function getSetupFieldByCursor() {
  if (SETUP_MENU_FIELDS.length === 0) return null;
  const cursor = ((state.deviceUi.setupCursor % SETUP_MENU_FIELDS.length) + SETUP_MENU_FIELDS.length) % SETUP_MENU_FIELDS.length;
  return SETUP_MENU_FIELDS[cursor];
}

function setupFieldValueLabel(field, value) {
  if (!field) return "---";
  if (typeof field.format === "function") {
    return field.format(value);
  }
  if (field.type === "select") {
    return optionLabelForFieldValue(field, value);
  }
  if (field.key === "elv") return `${value}V`;
  if (field.key === "powerOffTime") return Number(value) === 0 ? "OFF" : `${value} min`;
  return String(value ?? "---");
}

function enterSetupMenu() {
  state.deviceUi.setupCursor = 0;
  setDeviceMode("setup_menu");
  setDeviceNotice("SETUP: ▲▼ campo  ◀▶ valor");
  renderScreen();
}

function moveSetupCursor(delta) {
  const count = SETUP_MENU_FIELDS.length;
  if (count <= 0) return;
  state.deviceUi.setupCursor = ((state.deviceUi.setupCursor + delta) % count + count) % count;
  clearDeviceNotice();
  renderScreen();
}

function adjustSetupValue(delta) {
  const field = getSetupFieldByCursor();
  if (!field) return;
  if (field.type === "readonly") {
    setDeviceNotice("Campo informativo");
    renderScreen();
    return;
  }

  if (field.type === "number") {
    const step = Number(field.step || 1);
    const min = typeof field.min === "number" ? field.min : -Infinity;
    const max = typeof field.max === "number" ? field.max : Infinity;
    let next = Number(state.setup[field.key] ?? field.default ?? 0) + delta * step;
    next = Math.max(min, Math.min(max, next));
    state.setup[field.key] = Number(next.toFixed(6));
    clearDeviceNotice();
    renderScreen();
    return;
  }

  if (field.type === "select" && Array.isArray(field.options) && field.options.length > 0) {
    const values = field.options.map((opt) => optionValueForFieldOption(opt));
    const currentIndex = Math.max(0, values.findIndex((v) => String(v) === String(state.setup[field.key])));
    const nextIndex = ((currentIndex + delta) % values.length + values.length) % values.length;
    state.setup[field.key] = values[nextIndex];
    clearDeviceNotice();
    renderScreen();
  }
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

  const cursor = state.deviceUi.paramCursor;
  let field = null;
  if (state.deviceUi.mode === "measure") {
    const keys = MEASURE_MONITOR_KEYS_BY_TEST[state.selectedTest];
    if (Array.isArray(keys) && keys.length > 0) {
      const key = keys[((cursor % keys.length) + keys.length) % keys.length];
      field = test.params.find((entry) => entry.key === key) || null;
    }
  }
  if (!field) {
    field = test.params[cursor];
  }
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
    if (state.boardRecommendation.visible || state.boardRecommendation.message) {
      refreshBoardRecommendationIfVisible();
    }
  }
}

function applyCompensationAction() {
  const test = getTestById(state.selectedTest);
  if (!test) return;
  if (String(test.id || "") !== "r_low") {
    setDeviceNotice("COMP solo disponible en R baja");
    renderScreen();
    return;
  }
  const params = getCurrentTestParams();
  const calibrationSignature = getCompCalibrationSignature();
  if (!calibrationSignature) {
    if (state.compCalibrationSignature) {
      params.leadComp = "ON";
      renderParams();
      setDeviceNotice("Compensacion ya realizada");
      renderScreen();
      return;
    }
    params.leadComp = "OFF";
    renderParams();
    setDeviceNotice("Conecta primero las dos puntas");
    renderScreen();
    return;
  }
  if (!state.compCalibrationSignature) {
    params.leadComp = "ON";
    state.compCalibrationSignature = "session";
    renderParams();
    setDeviceNotice("Compensacion calibrada");
    renderScreen();
    return;
  }
  params.leadComp = "ON";
  renderParams();
  setDeviceNotice("Compensacion ya realizada");
  renderScreen();
}

function getSoftKeyLegend() {
  if (state.deviceUi.mode === "function_menu") {
    return "R1=OK  R3=SALIR  FCT=VOLVER";
  }
  if (state.deviceUi.mode === "param_menu") {
    return "R1=OK  R3=CANCELAR  IZQ/DER=VALOR";
  }
  if (state.deviceUi.mode === "setup_menu") {
    return "R3=VOLVER  ▲▼=CAMPO  ◀▶=VALOR";
  }
  if (state.deviceUi.mode === "memory") {
    return "R1=BORRAR  R3=SALIR";
  }
  return "R1=SETUP  R2=MEM  FCT=FUNCIÓN";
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
  state.params.line_impedance.circuit = "L-N";
  state.params.line_impedance.distance = 5;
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

function getBoardValidationNodeFamily(slideIndex = getActiveBoardSlideIndex()) {
  const idx = Number(slideIndex);
  if (idx === 2) return "socket";
  if (idx === 3) return "mixed";
  return "dut";
}

function classifyBoardTargetForValidation(targetId) {
  const id = String(targetId || "");
  if (!id) return null;
  if (id.startsWith("pe_bar_") || id.includes("_pe_") || id.endsWith("_pe")) return "pe";
  if (id.endsWith("_s")) return "s";
  if (id.includes("_n_") || id.endsWith("_n")) return "n";
  if (id.includes("_l_") || id.endsWith("_l")) return "l";
  if (id.startsWith("s0_") || id.startsWith("s1") || id.startsWith("s2")) return "l";
  return null;
}

function mapBoardTargetToValidationNode(targetId, slideIndex = getActiveBoardSlideIndex()) {
  const family = String(targetId || "").startsWith("socket")
    ? "socket"
    : getBoardValidationNodeFamily(slideIndex);
  const kind = classifyBoardTargetForValidation(targetId);
  if (!kind) return null;

  if (family === "socket") {
    if (kind === "l") return "SOCKET_L";
    if (kind === "n") return "SOCKET_N";
    if (kind === "pe") return "SOCKET_PE";
    if (kind === "s") return "SOCKET_S";
    return null;
  }

  if (kind === "l") return "DUT_L";
  if (kind === "n") return "DUT_N";
  if (kind === "pe") return "DUT_PE";
  return null;
}

function getLegacyConnectionNodeForLead(leadId) {
  for (const wire of state.connections) {
    if (wire.a === leadId) return wire.b;
    if (wire.b === leadId) return wire.a;
  }
  return null;
}

function getValidationNodeForLead(leadId) {
  const boardConnection = findBoardConnectionForLead(leadId);
  if (boardConnection) {
    return mapBoardTargetToValidationNode(boardConnection.target, getActiveBoardSlideIndex());
  }
  return getLegacyConnectionNodeForLead(leadId);
}

function getBoardValidationConnectionKeys() {
  const slideIndex = getActiveBoardSlideIndex();
  return ensureBoardSlideConnections(slideIndex)
    .map((connection) => {
      const mappedNode = mapBoardTargetToValidationNode(connection.target, slideIndex);
      return mappedNode ? pairKey(connection.source, mappedNode) : null;
    })
    .filter(Boolean);
}

function isSchukoOnlyMeasurementTest(testId = state.selectedTest) {
  return SCHUKO_ONLY_TEST_IDS.has(String(testId || ""));
}

function getActiveSocketTargetsForSlide(slideIndex = getActiveBoardSlideIndex()) {
  const preferredTargets = BOARD_PREFERRED_TARGETS_BY_SLIDE[slideIndex] || null;
  if (!preferredTargets || !preferredTargets.SOCKET_S) return null;
  return {
    l: preferredTargets.SOCKET_L || null,
    n: preferredTargets.SOCKET_N || null,
    pe: preferredTargets.SOCKET_PE || null,
    s: preferredTargets.SOCKET_S || null
  };
}

function hasSchukoSocketConnection() {
  const socketTargets = getActiveSocketTargetsForSlide();
  if (!socketTargets?.s) return false;
  const schukoConnection = findBoardConnectionForLead("M_S");
  return Boolean(schukoConnection && schukoConnection.target === socketTargets.s);
}

function hasManualRcdTripTimeConnection() {
  const leadL = getLeadMeasurementDetails("M_L");
  const leadN = getLeadMeasurementDetails("M_N");
  const leadPE = getLeadMeasurementDetails("M_PE");
  const allowedNodes = new Set(["DUT_L", "DUT_N", "DUT_PE", "SOCKET_L", "SOCKET_N", "SOCKET_PE"]);
  if (!allowedNodes.has(leadL.validationNode) || !allowedNodes.has(leadN.validationNode) || !allowedNodes.has(leadPE.validationNode)) {
    return false;
  }
  const distinctTargets = new Set([
    leadL.targetId || leadL.validationNode,
    leadN.targetId || leadN.validationNode,
    leadPE.targetId || leadPE.validationNode
  ]);
  return distinctTargets.size === 3;
}

function shouldShowSchukoLiveIndicator(testId = state.selectedTest) {
  if (!LIVE_SCHUKO_TEST_IDS.has(String(testId || ""))) return false;
  if (String(testId || "") === "line_impedance") {
    const params = state.params?.[testId] || {};
    if (getLineImpedanceCircuit(params) === "L-L") return false;
  }
  return hasSchukoSocketConnection() && breakerIsOn("c2");
}

function buildSyntheticSocketLeadDetails(leadId, targetId, validationNode) {
  return {
    leadId,
    targetId,
    validationNode,
    nodeKind: getValidationNodeKind(validationNode),
    branchKind: classifyBoardMeasurementBranch(targetId, validationNode),
    potential: mapBoardTargetToPotential(targetId, getActiveBoardSlideIndex())
  };
}

function validateFlexibleTwoLeadConnections(test) {
  const family = getBoardValidationNodeFamily();
  const allowedNodes = family === "socket"
    ? new Set(["SOCKET_L", "SOCKET_N", "SOCKET_PE"])
    : family === "mixed"
      ? new Set(["DUT_L", "DUT_N", "DUT_PE", "SOCKET_L", "SOCKET_N", "SOCKET_PE"])
      : new Set(["DUT_L", "DUT_N", "DUT_PE"]);
  const leadL = getLeadMeasurementDetails("M_L");
  const leadN = getLeadMeasurementDetails("M_N");
  const leadLNode = leadL.validationNode;
  const leadNNode = leadN.validationNode;
  const missing = [];

  if (!leadLNode || !allowedNodes.has(leadLNode)) {
    missing.push("Conecta Equipo L a un punto valido del circuito");
  }
  if (!leadNNode || !allowedNodes.has(leadNNode)) {
    missing.push("Conecta Equipo N a un punto valido del circuito");
  }
  if (!missing.length) {
    const samePhysicalTarget = Boolean(leadL.targetId) && Boolean(leadN.targetId) && leadL.targetId === leadN.targetId;
    const sameLegacyNode = !leadL.targetId && !leadN.targetId && Boolean(leadLNode) && leadLNode === leadNNode;
    const sameValidationNode = leadLNode === leadNNode;
    const allowsSameNodeDirectMethod = ["r_low", "continuity"].includes(String(test?.id || ""));

    if (samePhysicalTarget || sameLegacyNode) {
      missing.push(
        allowsSameNodeDirectMethod
          ? "Usa dos puntos fisicos distintos del cuadro (por ejemplo, regleta PE y enchufe PE)"
          : "Conecta las puntas en dos puntos fisicos distintos"
      );
    } else if (sameValidationNode && !allowsSameNodeDirectMethod) {
      missing.push("Conecta las puntas a dos conductores distintos del circuito");
    }
  }

  return {
    ok: missing.length === 0,
    missing,
    matched: missing.length === 0 ? [leadL.targetId || leadLNode, leadN.targetId || leadNNode] : null
  };
}

function validateConnections(test, params) {
  if (FLEXIBLE_TWO_LEAD_TEST_IDS.has(String(test?.id || ""))) {
    return validateFlexibleTwoLeadConnections(test);
  }

  if (String(test?.id || "") === "rcd_trip_time") {
    if (hasSchukoSocketConnection() || hasManualRcdTripTimeConnection()) {
      return {
        ok: true,
        missing: [],
        matched: hasSchukoSocketConnection()
          ? [["M_S", "SOCKET_S"]]
          : [["M_L", "DUT_L"], ["M_N", "DUT_N"], ["M_PE", "DUT_PE"]]
      };
    }
    return {
      ok: false,
      missing: ["Conecta Schuko al enchufe o usa L, N y PE en el diferencial"],
      matched: null
    };
  }

  const useSchukoOnlyValidation = isSchukoOnlyMeasurementTest(test?.id)
    && !(String(test?.id || "") === "line_impedance" && getLineImpedanceCircuit(params) === "L-L");

  if (useSchukoOnlyValidation) {
    const socketTargets = getActiveSocketTargetsForSlide();
    const schukoConnection = findBoardConnectionForLead("M_S");
    if (socketTargets?.s && schukoConnection?.target === socketTargets.s) {
      return {
        ok: true,
        missing: [],
        matched: [["M_S", "SOCKET_S"]]
      };
    }
    return {
      ok: false,
      missing: [["M_S", "SOCKET_S"]],
      matched: null
    };
  }

  const alternatives = getRequiredAlternatives(test, params);
  const userSet = new Set([
    ...state.connections.map((c) => c.key),
    ...getBoardValidationConnectionKeys()
  ]);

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

function formatValidationMissingItem(item) {
  if (Array.isArray(item)) {
    return pairLabel(item);
  }
  return String(item || "");
}

function updateClock() {
  refs.clock.textContent = new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false
  });
  refreshElectricalMonitor();
}

function getSelectedTestIndex() {
  const index = ACTIVE_TESTS.findIndex((test) => test.id === state.selectedTest);
  return index >= 0 ? index : 0;
}

function normalizeIndex(index) {
  const total = ACTIVE_TESTS.length;
  return ((index % total) + total) % total;
}

function setSelectedTestByIndex(index, keepResult = false) {
  const normalized = normalizeIndex(index);
  const next = ACTIVE_TESTS[normalized];
  state.deviceUi.functionCursor = normalized;
  state.deviceUi.paramCursor = 0;
  if (next.id === state.selectedTest && keepResult) {
    return;
  }
  state.selectedTest = next.id;
  state.circuitScenario = getRecommendedScenarioForCurrentTest();
  state.selectedNode = null;
  state.connections = [];
  clearBoardRecommendationMessage();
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
  if (state.boardRecommendation.visible) {
    applyBoardRecommendation(true);
  }
}

function setSelectedTestById(id) {
  const index = ACTIVE_TESTS.findIndex((test) => test.id === id);
  if (index >= 0) {
    setSelectedTestByIndex(index);
  }
}

function renderSelector() {
  refs.testSelector.innerHTML = "";
  ACTIVE_TESTS.forEach((test) => {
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
    if (HIDDEN_CIRCUIT_SCENARIO_IDS.has(id)) return;
    const option = document.createElement("option");
    option.value = id;
    option.textContent = scenario.label;
    refs.circuitSelector.appendChild(option);
  });
  if (!ACTIVE_CIRCUIT_SCENARIO_IDS.includes(String(state.circuitScenario || ""))) {
    state.circuitScenario = "simple";
  }
  refs.circuitSelector.value = state.circuitScenario;
}

function getRecommendedScenarioForCurrentTest() {
  const test = getTestById(state.selectedTest);
  const params = state.params[state.selectedTest] || {};
  if (!test) return "simple";

  if (test.id === "insulation") {
    return "simple";
  }
  if (["r_low", "continuity"].includes(test.id)) {
    return "socket";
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
  if (!CIRCUIT_SCENARIOS[scenarioId] || HIDDEN_CIRCUIT_SCENARIO_IDS.has(scenarioId)) return;
  clearBoardRecommendationMessage();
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
  if (state.boardRecommendation.visible || state.boardRecommendation.message) {
    refreshBoardRecommendationIfVisible();
  }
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
        if (state.boardRecommendation.visible || state.boardRecommendation.message) {
          refreshBoardRecommendationIfVisible();
        }
      }
    });

    wrap.appendChild(input);
    refs.paramGrid.appendChild(wrap);
  });
}

function drawBenchGuides() {
  if (!refs.benchGuides) return;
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
  if (!refs.nodeLayer) return;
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
  if (!refs.wireLayer) return;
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
  if (!refs.activeLeads) return;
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
  refs.connectionGuide.innerHTML = "";

  const escenario = document.createElement("li");
  escenario.textContent = `Escenario recomendado: ${CIRCUIT_SCENARIOS[getRecommendedScenarioForCurrentTest()].label}`;
  refs.connectionGuide.appendChild(escenario);

  if (String(test?.id || "") === "insulation") {
    const li = document.createElement("li");
    li.textContent = "Conecta Equipo L y Equipo N a dos conductores distintos del circuito. Puedes comprobar L-N, L-PE o N-PE segun la prueba que quieras hacer.";
    refs.connectionGuide.appendChild(li);
    return;
  }

  if (["r_low", "continuity"].includes(String(test?.id || ""))) {
    const li = document.createElement("li");
    li.textContent = "Metodo directo recomendado: usa el circuito del enchufe y conecta las puntas sobre el mismo conductor en dos puntos fisicos distintos.";
    refs.connectionGuide.appendChild(li);

    const li2 = document.createElement("li");
    li2.textContent = "En este cuadro: rojo a la barra de tierra del cuadro y azul al borne PE del enchufe.";
    refs.connectionGuide.appendChild(li2);
    return;
  }

  if (FLEXIBLE_TWO_LEAD_TEST_IDS.has(String(test?.id || ""))) {
    const li = document.createElement("li");
    li.textContent = "Conecta Equipo L y Equipo N a dos puntos utiles del circuito segun la medida.";
    refs.connectionGuide.appendChild(li);
    return;
  }

  if (String(test?.id || "") === "phase_sequence") {
    const li = document.createElement("li");
    li.textContent = "Conecta Equipo L, N y PE a tres fases distintas. El equipo detecta el orden real L1-L2-L3 segun donde conectes cada punta.";
    refs.connectionGuide.appendChild(li);
    return;
  }

  const alternatives = getRequiredAlternatives(test, params);
  alternatives.forEach((alt, index) => {
    const li = document.createElement("li");
    const prefix = alternatives.length > 1 ? `Opcion ${index + 1}: ` : "";
    li.textContent = `${prefix}${alt.map((pair) => pairLabel(pair)).join(" | ")}`;
    refs.connectionGuide.appendChild(li);
  });
}

function getGridSample() {
  const now = Date.now();
  const current = state.deviceUi.gridSample;
  if (current && now - current.ts < 900) return current;
  const npe = randomBetween(0.2, 3.6);
  const ln = randomBetween(233.5, 238.8);
  const freq = randomBetween(49.8, 50.2);
  const next = { ts: now, npe, ln, freq };
  state.deviceUi.gridSample = next;
  return next;
}

function getSupplyPotentials() {
  const sample = getGridSample();
  const pe = 0;
  const n = sample.npe;
  const l = n + sample.ln;
  return { l, n, pe };
}

function breakerIsOn(key) {
  return Boolean(state.boardSwitches.iga && state.boardSwitches.id && state.boardSwitches[key]);
}

function mapBoardTargetToPotential(targetId, slideIndex) {
  const id = String(targetId || "");
  const { l, n, pe } = getSupplyPotentials();
  const igaOn = Boolean(state.boardSwitches.iga);
  const idOn = Boolean(state.boardSwitches.id);
  const sourceOn = Boolean(igaOn && idOn);
  const c1On = breakerIsOn("c1");
  const c2On = breakerIsOn("c2");

  if (!id) return null;
  if (id.startsWith("pe_bar_") || id.includes("_pe_")) return pe;

  if (id === "iga_l_sup") return l;
  if (id === "iga_n_sup") return n;
  if (id === "iga_l_inf") return igaOn ? l : null;
  if (id === "iga_n_inf") return igaOn ? n : null;
  if (id === "id_l_sup") return igaOn ? l : null;
  if (id === "id_n_sup") return igaOn ? n : null;
  if (id === "id_l_inf") return sourceOn ? l : null;
  if (id === "id_n_inf") return sourceOn ? n : null;

  const breakerTargetMatch = id.match(/^c([1-5])_([ln])_(sup|inf)$/);
  if (breakerTargetMatch) {
    const breaker = `c${breakerTargetMatch[1]}`;
    const pole = breakerTargetMatch[2];
    const side = breakerTargetMatch[3];
    if (side === "sup") return sourceOn ? (pole === "l" ? l : n) : null;
    return breakerIsOn(breaker) ? (pole === "l" ? l : n) : null;
  }

  if (id.startsWith("r1_") || id.startsWith("r2_")) {
    if (id.includes("_n_")) return c1On ? n : null;
    if (id.includes("_l_")) return c1On ? l : null;
  }
  if (id.startsWith("r4_")) {
    if (id.includes("_n_")) return c2On ? n : null;
    if (id.includes("_l_")) return c2On ? l : null;
  }
  if (id.startsWith("r3a_")) {
    if (id.includes("_n_")) return c1On ? n : null;
    if (id.includes("_l_")) return c1On ? l : null;
  }
  if (id.startsWith("r3b_")) {
    if (id.includes("_n_")) return c2On ? n : null;
    if (id.includes("_l_")) return c2On ? l : null;
  }

  if (id.startsWith("socket2_") || id.startsWith("socket4_")) {
    if (id.endsWith("_l")) return c2On ? l : null;
    if (id.endsWith("_n")) return c2On ? n : null;
    if (id.endsWith("_pe")) return pe;
    if (id.endsWith("_s")) return pe;
  }

  if (id.startsWith("lamp0_") || id.startsWith("lamp1_") || id.startsWith("lamp2_")) {
    if (id.endsWith("_l")) return getLampStateForSlide(slideIndex) ? l : null;
    if (id.endsWith("_n")) return c1On ? n : null;
    if (id.endsWith("_pe")) return pe;
  }

  if (id.startsWith("s0_t")) {
    if (!c1On) return null;
    if (id === "s0_t1") return l;
    return state.circuitSwitches.s0a ? l : null;
  }
  if (id.startsWith("s1a_t")) {
    if (!c1On) return null;
    if (id === "s1a_t1") return l;
    if (id === "s1a_t2") return state.circuitSwitches.s1a ? l : null;
    if (id === "s1a_t3") return state.circuitSwitches.s1a ? null : l;
  }
  if (id.startsWith("s1b_t")) {
    if (!c1On) return null;
    const traveler = state.circuitSwitches.s1a ? "2" : "3";
    if (id === `s1b_t${traveler}`) return l;
    if (id === "s1b_t1") return getLampStateForSlide(1) ? l : null;
    return null;
  }
  if (id.startsWith("s2a_t")) {
    if (!c1On) return null;
    if (id === "s2a_t1") return l;
    if (id === "s2a_t2") return state.circuitSwitches.s2a ? l : null;
    if (id === "s2a_t3") return state.circuitSwitches.s2a ? null : l;
  }
  if (id.startsWith("s2b_t")) {
    if (!c1On) return null;
    const traveler = state.circuitSwitches.s2a ? "2" : "3";
    if (id === `s2b_t${traveler}`) return l;
    if (id === "s2b_t1") return getLampStateForSlide(3) ? l : null;
    return null;
  }

  return null;
}

function findBoardConnectionForLead(leadId) {
  const slideIndex = getActiveBoardSlideIndex();
  if (state.boardRecommendation.visible && state.boardRecommendation.slideIndex === slideIndex) {
    const recommendedConnection = (state.boardRecommendation.connections || []).find((connection) => connection.source === leadId);
    if (recommendedConnection) {
      return recommendedConnection;
    }
  }
  const activeConnections = ensureBoardSlideConnections(slideIndex);
  return activeConnections.find((connection) => connection.source === leadId) || null;
}

function mapLegacyNodeToPotential(nodeId) {
  const id = String(nodeId || "");
  const { l, n, pe } = getSupplyPotentials();
  if (id.includes("_PE") || id.startsWith("EARTH_")) return pe;
  if (id.includes("_S")) return pe;
  if (id.includes("_N")) return n;
  if (id.includes("_L") || id.startsWith("PHASE_")) return l;
  return null;
}

function getLeadPotential(leadId) {
  const boardConnection = findBoardConnectionForLead(leadId);
  if (boardConnection) {
    const slideIndex = getActiveBoardSlideIndex();
    return mapBoardTargetToPotential(boardConnection.target, slideIndex);
  }

  for (const wire of state.connections) {
    if (wire.a === leadId) return mapLegacyNodeToPotential(wire.b);
    if (wire.b === leadId) return mapLegacyNodeToPotential(wire.a);
  }
  return null;
}

function monitorVoltages() {
  let l = getLeadPotential("M_L");
  let pe = getLeadPotential("M_PE");
  let n = getLeadPotential("M_N");

  if (hasSchukoSocketConnection()) {
    const socketTargets = getActiveSocketTargetsForSlide();
    if (socketTargets) {
      const slideIndex = getActiveBoardSlideIndex();
      if (l == null && socketTargets.l) l = mapBoardTargetToPotential(socketTargets.l, slideIndex);
      if (pe == null && socketTargets.pe) pe = mapBoardTargetToPotential(socketTargets.pe, slideIndex);
      if (n == null && socketTargets.n) n = mapBoardTargetToPotential(socketTargets.n, slideIndex);
    }
  }

  return {
    lToPe: l == null || pe == null ? null : Math.abs(l - pe),
    peRef: pe == null ? null : 0,
    nToPe: n == null || pe == null ? null : Math.abs(n - pe),
    lToN: l == null || n == null ? null : Math.abs(l - n)
  };
}

function hashText(text) {
  let hash = 2166136261;
  const input = String(text ?? "");
  for (let index = 0; index < input.length; index += 1) {
    hash ^= input.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function stableUnitFromKey(key) {
  return hashText(key) / 4294967295;
}

function stableRangeFromKey(key, min, max) {
  if (!Number.isFinite(min) || !Number.isFinite(max) || max <= min) return min;
  return min + (max - min) * stableUnitFromKey(key);
}

function getBoardElectricalStateSignature() {
  const boardState = Object.keys(state.boardSwitches)
    .sort()
    .map((key) => `${key}:${state.boardSwitches[key] ? 1 : 0}`)
    .join(",");
  const circuitState = Object.keys(state.circuitSwitches)
    .sort()
    .map((key) => `${key}:${state.circuitSwitches[key] ? 1 : 0}`)
    .join(",");
  return `slide:${getActiveBoardSlideIndex()}|board:${boardState}|circuit:${circuitState}`;
}

function getValidationNodeKind(nodeId) {
  const id = String(nodeId || "");
  if (!id) return null;
  if (id.endsWith("_PE")) return "pe";
  if (id.endsWith("_N")) return "n";
  if (id.endsWith("_L")) return "l";
  if (id.endsWith("_S")) return "s";
  return null;
}

function classifyBoardMeasurementBranch(targetId, validationNode = null) {
  const id = String(targetId || "");
  if (id.startsWith("socket")) return "socket_load";
  if (id.startsWith("lamp")) return "luminaire_load";
  if (id.startsWith("s0_") || id.startsWith("s1") || id.startsWith("s2")) return "switch_contact";
  if (id.startsWith("r1_") || id.startsWith("r2_") || id.startsWith("r3a_")) return "lighting_feed";
  if (id.startsWith("r4_") || id.startsWith("r3b_")) return "socket_feed";
  if (id.startsWith("pe_bar_")) return "earth_bar";
  if (id.startsWith("iga_") || id.startsWith("id_")) return "main_board";
  if (id.startsWith("c1_")) return "lighting_breaker";
  if (id.startsWith("c2_")) return "socket_breaker";
  if (id.startsWith("c3_") || id.startsWith("c4_") || id.startsWith("c5_")) return "aux_breaker";
  if (String(validationNode || "").startsWith("SOCKET_")) return "socket_load";
  if (String(validationNode || "").startsWith("DUT_")) return "lighting_feed";
  return "generic";
}

function getLeadMeasurementDetails(leadId) {
  const boardConnection = findBoardConnectionForLead(leadId);
  const targetId = boardConnection ? boardConnection.target : null;
  const validationNode = getValidationNodeForLead(leadId);
  return {
    leadId,
    targetId,
    validationNode,
    nodeKind: getValidationNodeKind(validationNode),
    branchKind: classifyBoardMeasurementBranch(targetId, validationNode),
    potential: getLeadPotential(leadId)
  };
}

function inferMeasurementZone(detailsA, detailsB) {
  const branchKinds = [detailsA.branchKind, detailsB.branchKind];
  if (branchKinds.some((kind) => String(kind).includes("socket"))) return "socket";
  if (branchKinds.some((kind) => ["main_board", "earth_bar", "aux_breaker"].includes(String(kind)))) return "board";
  if (branchKinds.some((kind) => String(kind).includes("breaker"))) return "board";
  return "lighting";
}

function buildMeasurementPairKind(detailsA, detailsB) {
  const kinds = [detailsA.nodeKind, detailsB.nodeKind].filter(Boolean).sort();
  return kinds.join("-");
}

function getTwoLeadMeasurementContext() {
  const slideIndex = getActiveBoardSlideIndex();
  const leadA = getLeadMeasurementDetails("M_L");
  const leadB = getLeadMeasurementDetails("M_N");
  return {
    slideIndex,
    leadA,
    leadB,
    pairKind: buildMeasurementPairKind(leadA, leadB),
    zone: inferMeasurementZone(leadA, leadB),
    electricalStateSignature: getBoardElectricalStateSignature()
  };
}

function contextTouchesTarget(context, pattern) {
  const ids = [context.leadA.targetId, context.leadB.targetId].filter(Boolean);
  return ids.some((id) => pattern.test(id));
}

function getInsulationRangeForContext(context, params) {
  const volt = Number(params?.volt ?? 1000);
  const pairKind = context.pairKind || "l-n";
  const rangeTable = {
    lighting: {
      "l-n": [940, 999],
      "l-pe": [955, 999],
      "n-pe": [965, 999]
    },
    socket: {
      "l-n": [920, 999],
      "l-pe": [945, 999],
      "n-pe": [955, 999]
    },
    board: {
      "l-n": [950, 999],
      "l-pe": [965, 999],
      "n-pe": [975, 999]
    }
  };

  let range = (rangeTable[context.zone] && rangeTable[context.zone][pairKind]) || [850, 999];
  const touchesLuminaire = contextTouchesTarget(context, /^lamp\d+_(?:l|n|pe)$/);
  const touchesSocket = contextTouchesTarget(context, /^socket\d+_(?:l|n|pe|s)$/);
  const closedLampPath = pairKind === "l-n" && touchesLuminaire && getLampStateForSlide(context.slideIndex);

  if (closedLampPath) {
    range = [0.01, 0.9];
  } else if (touchesLuminaire && pairKind === "l-n") {
    range = [905, 998];
  } else if (touchesSocket && pairKind === "l-n") {
    range = [900, 997];
  }

  let voltFactor = 1;
  if (volt <= 100) {
    voltFactor = 1.04;
  } else if (volt <= 250) {
    voltFactor = 1.02;
  }

  return {
    min: Math.min(999, range[0] * voltFactor),
    max: Math.min(999, range[1] * voltFactor)
  };
}

function getMeasurementMemoryEntry(key, min, max) {
  const memory = state.measurementMemory;
  let entry = memory[key];
  if (!entry) {
    entry = {
      base: stableRangeFromKey(`${key}:base`, min, max),
      last: null,
      hits: 0
    };
    memory[key] = entry;
  }
  return entry;
}

function getModeledSeriesValue(key, min, max, options = {}) {
  const low = Math.min(min, max);
  const high = Math.max(min, max);
  const entry = getMeasurementMemoryEntry(key, low, high);
  const jitterRatio = Number.isFinite(options.jitterRatio) ? options.jitterRatio : 0.018;
  const minJitter = Number.isFinite(options.minJitter) ? options.minJitter : 0.15;
  const blend = Number.isFinite(options.blend) ? options.blend : 0.42;
  const jitterSpan = Math.max(minJitter, entry.base * jitterRatio);
  const sampled = entry.base + randomBetween(-jitterSpan, jitterSpan);
  const next = entry.last == null ? sampled : entry.last * blend + sampled * (1 - blend);
  entry.last = clamp(next, low, high);
  entry.hits += 1;
  return entry.last;
}

function simulateInsulationMeasurement(params) {
  const context = getTwoLeadMeasurementContext();
  const range = getInsulationRangeForContext(context, params);
  const targetSignature = [context.leadA.targetId || context.leadA.validationNode || "x", context.leadB.targetId || context.leadB.validationNode || "y"]
    .sort()
    .join("&");
  const valueKey = `insulation|${context.zone}|${context.pairKind}|${targetSignature}|${context.electricalStateSignature}|volt:${Number(params?.volt ?? 1000)}`;
  const r = getModeledSeriesValue(valueKey, range.min, range.max, {
    jitterRatio: range.max <= 1 ? 0.08 : 0.02,
    minJitter: range.max <= 1 ? 0.01 : 0.2,
    blend: 0.55
  });
  const um = getModeledSeriesValue(`${valueKey}|um`, Number(params?.volt ?? 1000) * 0.992, Number(params?.volt ?? 1000) * 1.012, {
    jitterRatio: 0.002,
    minJitter: 0.6,
    blend: 0.35
  });
  return { r, um, context };
}

function getMeasurementTargetSignature(context) {
  return [context.leadA.targetId || context.leadA.validationNode || "x", context.leadB.targetId || context.leadB.validationNode || "y"]
    .sort()
    .join("&");
}

function getLowOhmProfileForContext(context) {
  const pairKind = context.pairKind || "";
  const touchesLuminaire = contextTouchesTarget(context, /^lamp\d+_(?:l|n|pe)$/);
  const touchesSocket = contextTouchesTarget(context, /^socket\d+_(?:l|n|pe|s)$/);
  const touchesBoard = contextTouchesTarget(context, /^(?:iga_|id_|c[1-5]_)/);
  const touchesEarthBar = contextTouchesTarget(context, /^pe_bar_/);
  const sameKind = Boolean(context.leadA.nodeKind) && context.leadA.nodeKind === context.leadB.nodeKind;
  const peBarToSocketPe = pairKind === "pe-pe" && touchesEarthBar && touchesSocket;
  const directPathRanges = {
    board: [0.02, 0.18],
    lighting: [0.05, 0.85],
    socket: [0.03, 0.35]
  };

  if (peBarToSocketPe) {
    return {
      profile: "pe_socket_path",
      min: 0.06,
      max: 0.15,
      currentMin: 197,
      currentMax: 204
    };
  }

  if (sameKind) {
    const range = directPathRanges[context.zone] || [0.08, 1.2];
    return {
      profile: `${context.zone}_continuity`,
      min: range[0],
      max: range[1],
      currentMin: 196,
      currentMax: 205
    };
  }

  if (pairKind === "n-pe" && (touchesEarthBar || touchesBoard || context.zone === "board")) {
    return {
      profile: "n_pe_bond",
      min: 0.35,
      max: 2.8,
      currentMin: 175,
      currentMax: 202
    };
  }

  if (pairKind === "l-n" && touchesLuminaire) {
    return getLampStateForSlide(context.slideIndex)
      ? {
          profile: "lamp_load_closed",
          min: 45,
          max: 150,
          currentMin: 24,
          currentMax: 82
        }
      : {
          profile: "lamp_load_open",
          min: 90,
          max: 260,
          currentMin: 4,
          currentMax: 18
        };
  }

  if (pairKind === "l-n" && touchesSocket) {
    return {
      profile: "socket_open",
      min: 120,
      max: 280,
      currentMin: 3,
      currentMax: 14
    };
  }

  return {
    profile: "cross_isolated",
    min: 95,
    max: 260,
    currentMin: 4,
    currentMax: 24
  };
}

function simulateLowOhmMeasurement(params) {
  const context = getTwoLeadMeasurementContext();
  const profile = getLowOhmProfileForContext(context);
  const targetSignature = getMeasurementTargetSignature(context);
  const baseKey = `r_low|${profile.profile}|${context.pairKind}|${targetSignature}|${context.electricalStateSignature}`;
  const isDirectPeSocketPath = profile.profile === "pe_socket_path";
  let resistance = getModeledSeriesValue(baseKey, profile.min, profile.max, {
    jitterRatio: isDirectPeSocketPath ? 0.085 : profile.max <= 3 ? 0.05 : 0.025,
    minJitter: isDirectPeSocketPath ? 0.018 : profile.max <= 3 ? 0.01 : 0.35,
    blend: isDirectPeSocketPath ? 0.26 : 0.52
  });

  const leadCompOn = String(params?.leadComp ?? "OFF") === "ON" || hasCompCalibrationAppliedForCurrentConnection();
  if (!leadCompOn && resistance <= 5) {
    const leadOffset = getModeledSeriesValue(`${baseKey}|lead_offset`, 0.05, 0.14, {
      jitterRatio: 0.1,
      minJitter: 0.005,
      blend: 0.3
    });
    resistance += leadOffset;
  }

  const spreadBase = resistance <= 2 ? 0.012 : resistance <= 20 ? 0.03 : 0.06;
  const spread = Math.max(0.005, resistance * spreadBase);
  const plusDelta = stableRangeFromKey(`${baseKey}|plus`, spread * 0.55, spread);
  const minusDelta = stableRangeFromKey(`${baseKey}|minus`, spread * 0.55, spread);
  const rPlus = clamp(resistance + plusDelta, profile.min, Math.max(profile.max, resistance + plusDelta));
  const rMinus = Math.max(0, resistance - minusDelta);
  const currentMa = getModeledSeriesValue(`${baseKey}|current`, profile.currentMin, profile.currentMax, {
    jitterRatio: 0.015,
    minJitter: 0.6,
    blend: 0.45
  });

  return {
    r: resistance,
    rPlus,
    rMinus,
    currentMa,
    context,
    profile
  };
}

function getContinuityProfileForContext(context) {
  const pairKind = context.pairKind || "";
  const touchesLuminaire = contextTouchesTarget(context, /^lamp\d+_(?:l|n|pe)$/);
  const touchesSocket = contextTouchesTarget(context, /^socket\d+_(?:l|n|pe|s)$/);
  const touchesBoard = contextTouchesTarget(context, /^(?:iga_|id_|c[1-5]_)/);
  const touchesEarthBar = contextTouchesTarget(context, /^pe_bar_/);
  const sameKind = Boolean(context.leadA.nodeKind) && context.leadA.nodeKind === context.leadB.nodeKind;
  const peBarToSocketPe = pairKind === "pe-pe" && touchesEarthBar && touchesSocket;
  const directPathRanges = {
    board: [0.02, 0.09],
    lighting: [0.06, 0.35],
    socket: [0.04, 0.18]
  };

  if (peBarToSocketPe) {
    return {
      profile: "pe_socket_path",
      min: 0.07,
      max: 0.12,
      currentMin: 6.8,
      currentMax: 7.2
    };
  }

  if (sameKind) {
    const range = directPathRanges[context.zone] || [0.08, 0.5];
    return {
      profile: `${context.zone}_direct`,
      min: range[0],
      max: range[1],
      currentMin: 6.8,
      currentMax: 7.2
    };
  }

  if (pairKind === "n-pe" && (touchesEarthBar || touchesBoard || context.zone === "board")) {
    return {
      profile: "n_pe_bond",
      min: 0.18,
      max: 1.6,
      currentMin: 6.7,
      currentMax: 7.1
    };
  }

  if (pairKind === "l-n" && touchesLuminaire) {
    return getLampStateForSlide(context.slideIndex)
      ? {
          profile: "lamp_load_closed",
          min: 55,
          max: 140,
          currentMin: 6.4,
          currentMax: 6.9
        }
      : {
          profile: "lamp_load_open",
          min: 120,
          max: 320,
          currentMin: 5.8,
          currentMax: 6.5
        };
  }

  if (pairKind === "l-n" && touchesSocket) {
    return {
      profile: "socket_open",
      min: 150,
      max: 360,
      currentMin: 5.6,
      currentMax: 6.4
    };
  }

  return {
    profile: "cross_isolated",
    min: 130,
    max: 340,
    currentMin: 5.8,
    currentMax: 6.6
  };
}

function simulateContinuityMeasurement(params) {
  const context = getTwoLeadMeasurementContext();
  const profile = getContinuityProfileForContext(context);
  const targetSignature = getMeasurementTargetSignature(context);
  const baseKey = `continuity|${profile.profile}|${context.pairKind}|${targetSignature}|${context.electricalStateSignature}`;
  const resistance = getModeledSeriesValue(baseKey, profile.min, profile.max, {
    jitterRatio: profile.max <= 2 ? 0.06 : 0.03,
    minJitter: profile.max <= 2 ? 0.008 : 0.3,
    blend: 0.5
  });
  const currentMa = getModeledSeriesValue(`${baseKey}|current`, profile.currentMin, profile.currentMax, {
    jitterRatio: 0.01,
    minJitter: 0.04,
    blend: 0.45
  });
  return {
    r: resistance,
    currentMa,
    context,
    profile
  };
}

function inferMeasurementZoneFromDetails(detailsList) {
  const branchKinds = detailsList.map((detail) => detail.branchKind);
  if (branchKinds.some((kind) => String(kind).includes("socket"))) return "socket";
  if (branchKinds.some((kind) => ["main_board", "earth_bar", "aux_breaker"].includes(String(kind)))) return "board";
  if (branchKinds.some((kind) => String(kind).includes("breaker"))) return "board";
  return "lighting";
}

function getThreeLeadMeasurementTargetSignature(detailsList) {
  return detailsList
    .map((detail) => detail.targetId || detail.validationNode || detail.leadId || "x")
    .sort()
    .join("&");
}

function getLoopMeasurementContext() {
  let leadL = getLeadMeasurementDetails("M_L");
  let leadN = getLeadMeasurementDetails("M_N");
  let leadPE = getLeadMeasurementDetails("M_PE");
  if (isSchukoOnlyMeasurementTest() && hasSchukoSocketConnection()) {
    const socketTargets = getActiveSocketTargetsForSlide();
    if (socketTargets?.l && socketTargets?.n && socketTargets?.pe) {
      leadL = buildSyntheticSocketLeadDetails("M_L", socketTargets.l, "SOCKET_L");
      leadN = buildSyntheticSocketLeadDetails("M_N", socketTargets.n, "SOCKET_N");
      leadPE = buildSyntheticSocketLeadDetails("M_PE", socketTargets.pe, "SOCKET_PE");
    }
  }
  const details = [leadL, leadN, leadPE];
  const lToPe = leadL.potential == null || leadPE.potential == null ? null : Math.abs(leadL.potential - leadPE.potential);
  const lToN = leadL.potential == null || leadN.potential == null ? null : Math.abs(leadL.potential - leadN.potential);
  return {
    slideIndex: getActiveBoardSlideIndex(),
    leadL,
    leadN,
    leadPE,
    zone: inferMeasurementZoneFromDetails(details),
    electricalStateSignature: getBoardElectricalStateSignature(),
    lToPe,
    lToN
  };
}

function getLoopProfileForContext(context) {
  const targetIds = [context.leadL.targetId, context.leadN.targetId, context.leadPE.targetId].filter(Boolean);
  const touchesSocket = targetIds.some((id) => /^socket\d+_(?:l|n|pe|s)$/.test(id));
  const touchesLuminaire = targetIds.some((id) => /^lamp\d+_(?:l|n|pe)$/.test(id));
  const touchesBoard = targetIds.some((id) => /^(?:iga_|id_|c[1-5]_)/.test(id));
  const touchesSocketFeed = targetIds.some((id) => /^(?:r4_|r3b_)/.test(id));
  const touchesLightingFeed = targetIds.some((id) => /^(?:r1_|r2_|r3a_)/.test(id));

  if (touchesBoard && !touchesSocket && !touchesLuminaire) {
    return { profile: "main_board", min: 0.08, max: 0.28 };
  }
  if (touchesSocket) {
    if (context.slideIndex === 3) {
      return { profile: "mixed_socket", min: 0.42, max: 1.18 };
    }
    return { profile: "socket_final", min: 0.32, max: 0.92 };
  }
  if (touchesSocketFeed) {
    return { profile: "socket_feed", min: 0.24, max: 0.72 };
  }
  if (touchesLuminaire) {
    return { profile: "lighting_load", min: 0.58, max: 1.85 };
  }
  if (touchesLightingFeed) {
    return { profile: "lighting_feed", min: 0.34, max: 1.02 };
  }
  return { profile: context.zone || "generic", min: 0.3, max: 1.1 };
}

function getLoopRcdProfileForContext(context, params) {
  if (context.zone === "socket") {
    return {
      profile: `socket_rcd_reference_${context.slideIndex}`,
      min: 10,
      max: 15,
      jitterRatio: 0.03,
      minJitter: 0.08,
      blend: 0.42
    };
  }
  const baseProfile = getLoopProfileForContext(context);
  const rawIdn = Number(params?.iDeltaN ?? 30);
  const idn = Number.isFinite(rawIdn) && rawIdn > 0 ? rawIdn : 30;
  const nonTripFactor = idn <= 30 ? 1.1 : idn <= 100 ? 1.07 : idn <= 300 ? 1.05 : 1.03;
  const maxHeadroom = idn <= 30 ? 1.24 : idn <= 100 ? 1.2 : 1.17;
  return {
    profile: `${baseProfile.profile}_non_trip`,
    min: baseProfile.min * nonTripFactor,
    max: baseProfile.max * maxHeadroom,
    jitterRatio: idn <= 30 ? 0.042 : idn <= 100 ? 0.036 : 0.031,
    minJitter: context.zone === "board" ? 0.012 : 0.018,
    blend: idn <= 30 ? 0.48 : 0.52
  };
}

function buildNoVoltageWarningResult(message = "No llega tension al punto de medida") {
  return {
    status: "warn",
    main: "Sin tension",
    subs: [
      "Activa IGA, ID y magnetotermico",
      message
    ],
    message: "Medicion bloqueada: falta tension en el circuito"
  };
}

function simulateLoopImpedanceMeasurement(params) {
  const context = getLoopMeasurementContext();
  const auto = getProtectionSettings(params);
  const limA = auto.corr * auto.factor;
  const computedLimit = getLoopLimitFromProtection(auto.loopType, auto.loopTime, auto.corr, 230);
  const configuredLimit = typeof params?.limit === "number" ? params.limit : computedLimit;

  if (!Number.isFinite(context.lToPe) || context.lToPe < 50 || !Number.isFinite(context.lToN) || context.lToN < 50) {
    return buildNoVoltageWarningResult("No llega tension al punto de medida");
  }

  const profile = getLoopProfileForContext(context);
  const targetSignature = getThreeLeadMeasurementTargetSignature([context.leadL, context.leadN, context.leadPE]);
  const baseKey = `loop|${profile.profile}|${targetSignature}|${context.electricalStateSignature}|prot:${auto.loopType}-${auto.loopTime}-${auto.corr}`;
  const z = getModeledSeriesValue(baseKey, profile.min, profile.max, {
    jitterRatio: 0.03,
    minJitter: 0.01,
    blend: 0.54
  });
  const nominalVoltage = Number.isFinite(context.lToPe) ? context.lToPe : 230;
  const ipfc = (nominalVoltage / z) * getIscScaleFactor();
  const pass = z <= configuredLimit;

  return {
    status: pass ? "pass" : "fail",
    main: `Z: ${formatNumber(z, 2)}Ω`,
    subs: [
      `Isc: ${formatNumber(ipfc, 2)}A`,
      `Lim: ${limA.toFixed(1)}A`
    ],
    message: pass ? "Loop impedance acceptable" : "Loop impedance above configured limit"
  };
}

function simulateLoopRcdMeasurement(params) {
  const context = getLoopMeasurementContext();
  const auto = getProtectionSettings(params);
  const configuredLimit = 37;
  const limA = auto.corr * auto.factor;

  if (!Number.isFinite(context.lToPe) || context.lToPe < 50 || !Number.isFinite(context.lToN) || context.lToN < 50) {
    return buildNoVoltageWarningResult("No llega tension al punto de medida");
  }

  const profile = getLoopRcdProfileForContext(context, params);
  const targetSignature = getThreeLeadMeasurementTargetSignature([context.leadL, context.leadN, context.leadPE]);
  const idn = Number.isFinite(Number(params?.iDeltaN)) ? Number(params.iDeltaN) : 30;
  const baseKey = `loop_rcd|${profile.profile}|${targetSignature}|${context.electricalStateSignature}|idn:${idn}|prot:${auto.loopType}-${auto.loopTime}-${auto.corr}`;
  const z = getModeledSeriesValue(baseKey, profile.min, profile.max, {
    jitterRatio: profile.jitterRatio,
    minJitter: profile.minJitter,
    blend: profile.blend
  });
  const nominalVoltage = Number.isFinite(context.lToPe) ? context.lToPe : 230;
  const ipfc = nominalVoltage / z;
  const pass = z <= configuredLimit;

  return {
    status: pass ? "pass" : "fail",
    main: `Z: ${formatFixedNumber(z, 2)}Ω`,
    subs: [
      `Isc: ${formatFixedNumber(ipfc, 2)}A`,
      `Lim: ${formatFixedNumber(limA, 1)}A`
    ],
    message: pass ? "Non-trip loop test completed" : "Non-trip loop result above configured threshold"
  };
}

function isPhaseValidationNode(nodeId) {
  return /^PHASE_L[123]$/.test(String(nodeId || ""));
}

function getPhaseToPhaseVoltage() {
  const sample = getGridSample();
  const derived = Number(sample?.ln) * Math.sqrt(3);
  return clamp(derived, 380, 415);
}

function inferLineMeasurementZone(detailsA, detailsB) {
  if (isPhaseValidationNode(detailsA.validationNode) || isPhaseValidationNode(detailsB.validationNode)) {
    return "phase";
  }
  return inferMeasurementZone(detailsA, detailsB);
}

function getLineMeasurementContext(params) {
  const circuit = getLineImpedanceCircuit(params);
  let leadA = getLeadMeasurementDetails("M_L");
  let leadB = getLeadMeasurementDetails("M_N");
  if (circuit !== "L-L" && isSchukoOnlyMeasurementTest("line_impedance") && hasSchukoSocketConnection()) {
    const socketTargets = getActiveSocketTargetsForSlide();
    if (socketTargets?.l && socketTargets?.n) {
      leadA = buildSyntheticSocketLeadDetails("M_L", socketTargets.l, "SOCKET_L");
      leadB = buildSyntheticSocketLeadDetails("M_N", socketTargets.n, "SOCKET_N");
    }
  }
  const validationNodes = [leadA.validationNode, leadB.validationNode];
  const targetSignature = [leadA.targetId || leadA.validationNode || "x", leadB.targetId || leadB.validationNode || "y"]
    .sort()
    .join("&");
  let measuredVoltage = null;

  if (circuit === "L-L") {
    const distinctPhaseNodes = validationNodes.filter(isPhaseValidationNode);
    if (distinctPhaseNodes.length === 2 && distinctPhaseNodes[0] !== distinctPhaseNodes[1]) {
      measuredVoltage = getPhaseToPhaseVoltage();
    }
  } else if (Number.isFinite(leadA.potential) && Number.isFinite(leadB.potential)) {
    measuredVoltage = Math.abs(leadA.potential - leadB.potential);
  }

  return {
    circuit,
    leadA,
    leadB,
    distance: Number(params?.distance ?? 5),
    zone: inferLineMeasurementZone(leadA, leadB),
    targetSignature,
    measuredVoltage,
    electricalStateSignature: `${getBoardElectricalStateSignature()}|scene:${state.circuitScenario}`
  };
}

function getLineDistanceProfile(distance) {
  const normalized = Number(distance);
  if (normalized <= 1) {
    return { profile: "line_distance_1m", min: 0.25, max: 0.39 };
  }
  if (normalized <= 5) {
    return { profile: "line_distance_5m", min: 0.45, max: 0.69 };
  }
  return { profile: "line_distance_12m", min: 0.95, max: 1.24 };
}

function getLineImpedanceProfileForContext(context) {
  const targetIds = [context.leadA.targetId, context.leadB.targetId].filter(Boolean);
  const validationNodes = [context.leadA.validationNode, context.leadB.validationNode];
  const touchesSocket = targetIds.some((id) => /^socket\d+_(?:l|n|pe|s)$/.test(id)) || validationNodes.some((node) => String(node).startsWith("SOCKET_"));
  const touchesLuminaire = targetIds.some((id) => /^lamp\d+_(?:l|n|pe)$/.test(id));
  const touchesBoard = targetIds.some((id) => /^(?:iga_|id_|c[1-5]_)/.test(id));
  const touchesSocketFeed = targetIds.some((id) => /^(?:r4_|r3b_)/.test(id));
  const touchesLightingFeed = targetIds.some((id) => /^(?:r1_|r2_|r3a_)/.test(id));

  if (context.circuit === "L-L" || validationNodes.some(isPhaseValidationNode)) {
    return { profile: "phase_phase", min: 0.06, max: 0.22 };
  }
  if (touchesBoard && !touchesSocket && !touchesLuminaire) {
    return { profile: "line_board", min: 0.05, max: 0.16 };
  }
  if (touchesSocket) {
    return getLineDistanceProfile(context.distance);
  }
  if (touchesSocketFeed) {
    return { profile: "line_socket_feed", min: 0.09, max: 0.28 };
  }
  if (touchesLuminaire) {
    return { profile: "line_lighting_load", min: 0.24, max: 0.74 };
  }
  if (touchesLightingFeed) {
    return { profile: "line_lighting_feed", min: 0.14, max: 0.46 };
  }
  return { profile: context.zone || "line_generic", min: 0.12, max: 0.5 };
}

function simulateLineImpedanceMeasurement(params) {
  const context = getLineMeasurementContext(params);
  const nominal = context.circuit === "L-L" ? 400 : 230;
  const auto = getProtectionSettings(params);
  const limA = auto.corr * auto.factor;
  const effectiveVoltage = Number.isFinite(context.measuredVoltage) ? context.measuredVoltage : nominal;
  const computedLimit = getLoopLimitFromProtection(auto.loopType, auto.loopTime, auto.corr, effectiveVoltage);
  const configuredLimit = typeof params?.limit === "number" ? params.limit : computedLimit;

  if (!Number.isFinite(context.measuredVoltage) || context.measuredVoltage < nominal * 0.55) {
    return buildNoVoltageWarningResult(
      context.circuit === "L-L"
        ? "Falta tension entre fases para la medida"
        : "No llega tension al punto de medida"
    );
  }

  const profile = getLineImpedanceProfileForContext(context);
  const baseKey = `line_impedance|${context.circuit}|${profile.profile}|${context.targetSignature}|${context.electricalStateSignature}|prot:${auto.loopType}-${auto.loopTime}-${auto.corr}`;
  const z = getModeledSeriesValue(baseKey, profile.min, profile.max, {
    jitterRatio: context.circuit === "L-L" ? 0.028 : 0.032,
    minJitter: context.circuit === "L-L" ? 0.008 : 0.01,
    blend: context.circuit === "L-L" ? 0.58 : 0.54
  });
  const ipsc = context.measuredVoltage / z;
  const pass = z <= configuredLimit;

  return {
    status: pass ? "pass" : "fail",
    main: `Z: ${formatFixedNumber(z, 2)}Ω`,
    subs: [
      `Isc: ${formatFixedNumber(ipsc, 2)}A`,
      `Lim: ${limA.toFixed(1)}A`
    ],
    message: pass ? "Line impedance accepted" : "Line impedance out of accepted range"
  };
}

function getRcdContactMeasurementContext() {
  const leadL = getLeadMeasurementDetails("M_L");
  const leadN = getLeadMeasurementDetails("M_N");
  const leadPE = getLeadMeasurementDetails("M_PE");
  const leadS = getLeadMeasurementDetails("M_S");
  const details = [leadL, leadN, leadPE, leadS];
  return {
    slideIndex: getActiveBoardSlideIndex(),
    leadL,
    leadN,
    leadPE,
    leadS,
    zone: inferMeasurementZoneFromDetails(details),
    electricalStateSignature: getBoardElectricalStateSignature(),
    lToPe: leadL.potential == null || leadPE.potential == null ? null : Math.abs(leadL.potential - leadPE.potential),
    lToN: leadL.potential == null || leadN.potential == null ? null : Math.abs(leadL.potential - leadN.potential),
    targetSignature: details
      .map((detail) => detail.targetId || detail.validationNode || detail.leadId || "x")
      .sort()
      .join("&")
  };
}

function getRcdContactProfileForContext(context) {
  const targetIds = [context.leadL.targetId, context.leadN.targetId, context.leadPE.targetId, context.leadS.targetId].filter(Boolean);
  const touchesSocket = targetIds.some((id) => /^socket\d+_(?:l|n|pe|s)$/.test(id));
  const touchesLuminaire = targetIds.some((id) => /^lamp\d+_(?:l|n|pe)$/.test(id));
  const touchesBoard = targetIds.some((id) => /^(?:iga_|id_|c[1-5]_)/.test(id));
  const touchesEarthBar = targetIds.some((id) => /^pe_bar_/.test(id));
  const touchesSocketFeed = targetIds.some((id) => /^(?:r4_|r3b_)/.test(id));
  const touchesLightingFeed = targetIds.some((id) => /^(?:r1_|r2_|r3a_)/.test(id));
  const sameSocketReference = Boolean(context.leadPE.targetId && context.leadS.targetId)
    && context.leadPE.targetId.replace(/_pe$/, "") === context.leadS.targetId.replace(/_s$/, "");

  let profile;
  if (touchesEarthBar || (touchesBoard && !touchesSocket && !touchesLuminaire)) {
    profile = { profile: "touch_board", min: 18, max: 70 };
  } else if (touchesSocket) {
    profile = context.slideIndex === 3
      ? { profile: "touch_mixed_socket", min: 75, max: 260 }
      : { profile: "touch_socket_final", min: 40, max: 155 };
  } else if (touchesSocketFeed) {
    profile = { profile: "touch_socket_feed", min: 32, max: 120 };
  } else if (touchesLuminaire) {
    profile = { profile: "touch_lighting_load", min: 65, max: 240 };
  } else if (touchesLightingFeed) {
    profile = { profile: "touch_lighting_feed", min: 48, max: 180 };
  } else {
    profile = { profile: context.zone || "touch_generic", min: 35, max: 160 };
  }

  if (sameSocketReference) {
    profile = {
      ...profile,
      min: profile.min * 0.82,
      max: profile.max * 0.88
    };
  }
  return profile;
}

function simulateRcdContactMeasurement(params) {
  const context = getRcdContactMeasurementContext();
  const limit = Number.isFinite(Number(params?.ucLimit)) ? Number(params.ucLimit) : 50;

  if (!Number.isFinite(context.lToPe) || context.lToPe < 50 || !Number.isFinite(context.lToN) || context.lToN < 50) {
    return {
      status: "warn",
      main: "Uc: --- V",
      subs: ["Rl: --- Ω"],
      message: "Medida Uc no valida: falta tension en el circuito"
    };
  }

  const profile = getRcdContactProfileForContext(context);
  const rlKey = `rcd_contact|${profile.profile}|${context.targetSignature}|${context.electricalStateSignature}`;
  const rl = getModeledSeriesValue(rlKey, profile.min, profile.max, {
    jitterRatio: 0.035,
    minJitter: 0.45,
    blend: 0.56
  });
  const idnMa = Number.isFinite(Number(params?.iDeltaN)) ? Number(params.iDeltaN) : 30;
  const ucBase = rl * (idnMa / 1000);
  const ucFactor = getModeledSeriesValue(`${rlKey}|uc_factor`, 0.985, 1.015, {
    jitterRatio: 0.003,
    minJitter: 0.001,
    blend: 0.62
  });
  const uc = clamp(ucBase * ucFactor, 0.1, Math.max(1, context.lToPe * 0.92));
  const pass = uc <= limit;

  return {
    status: pass ? "pass" : "fail",
    main: `Uc: ${formatNumber(uc, 1)} V`,
    subs: [
      `Rl: ${formatNumber(rl, 1)} Ω`
    ],
    message: pass ? "Contact voltage test passed" : "Contact voltage over selected limit"
  };
}

function getRcdTripEarthProfileForContext(context) {
  const targetIds = [context.leadL.targetId, context.leadN.targetId, context.leadPE.targetId].filter(Boolean);
  const touchesSocket = targetIds.some((id) => /^socket\d+_(?:l|n|pe|s)$/.test(id));
  const touchesLuminaire = targetIds.some((id) => /^lamp\d+_(?:l|n|pe)$/.test(id));
  const touchesBoard = targetIds.some((id) => /^(?:iga_|id_|c[1-5]_)/.test(id));
  const touchesSocketFeed = targetIds.some((id) => /^(?:r4_|r3b_)/.test(id));
  const touchesLightingFeed = targetIds.some((id) => /^(?:r1_|r2_|r3a_)/.test(id));

  if (touchesBoard && !touchesSocket && !touchesLuminaire) {
    return { profile: "trip_touch_board", min: 18, max: 64 };
  }
  if (touchesSocket) {
    return context.slideIndex === 3
      ? { profile: "trip_touch_mixed_socket", min: 70, max: 220 }
      : { profile: "trip_touch_socket_final", min: 38, max: 140 };
  }
  if (touchesSocketFeed) {
    return { profile: "trip_touch_socket_feed", min: 30, max: 105 };
  }
  if (touchesLuminaire) {
    return { profile: "trip_touch_lighting_load", min: 60, max: 210 };
  }
  if (touchesLightingFeed) {
    return { profile: "trip_touch_lighting_feed", min: 44, max: 160 };
  }
  return { profile: context.zone || "trip_touch_generic", min: 34, max: 150 };
}

function hasValidRcdMeasurementContext(context) {
  return Number.isFinite(context?.lToPe) && context.lToPe >= 50 && Number.isFinite(context?.lToN) && context.lToN >= 50;
}

function getSharedRcdEarthModel(context) {
  const targetSignature = getThreeLeadMeasurementTargetSignature([context.leadL, context.leadN, context.leadPE]);
  const earthProfile = getRcdTripEarthProfileForContext(context);
  const earthKey = `rcd_shared_earth|${earthProfile.profile}|${targetSignature}|${context.electricalStateSignature}`;
  const rl = getModeledSeriesValue(earthKey, earthProfile.min, earthProfile.max, {
    jitterRatio: 0.03,
    minJitter: 0.35,
    blend: 0.6
  });
  const resistanceRatio = clamp((rl - earthProfile.min) / Math.max(1, earthProfile.max - earthProfile.min), 0, 1);
  return {
    rl,
    earthProfile,
    targetSignature,
    resistanceRatio
  };
}

function buildRcdTripTimePoint(context, earthModel, options = {}) {
  const curve = String(options.curve || "inst");
  const type = String(options.type || "A");
  const mult = Number(options.mult ?? 1);
  const idnMa = Number.isFinite(Number(options.iDeltaN)) ? Number(options.iDeltaN) : 30;
  const polarity = String(options.polarity || "0deg");
  const pointKey = String(options.pointKey || "std");
  const window = getIecTripWindow(curve, idnMa, mult);
  const uc = clamp(earthModel.rl * ((idnMa * mult) / 1000), 0.1, Math.max(1, context.lToPe * 0.92));

  if (window.mode === "no_trip") {
    return {
      tripped: false,
      pass: true,
      measured: null,
      display: "No dispara",
      uc,
      window
    };
  }

  const polarityBias = polarity === "180deg" ? 0.04 : 0;
  const typeBias = type === "AC" ? 0.02 : ["B", "B+"].includes(type) ? 0.03 : 0;
  const idnBias = idnMa >= 300 ? 0.03 : idnMa <= 30 ? -0.01 : 0;
  const bias = clamp(earthModel.resistanceRatio * 0.12 + polarityBias + typeBias + idnBias, -0.02, 0.18);
  const timeKey = `rcd_trip_time|${curve}|${type}|${idnMa}|x${mult}|${polarity}|${pointKey}|${earthModel.targetSignature}|${context.electricalStateSignature}`;

  let measured;
  let pass;
  if (window.mode === "window") {
    const officialSpan = Math.max(8, window.maxMs - window.minMs);
    const innerMin = window.minMs + Math.max(4, officialSpan * 0.08);
    const innerMax = window.maxMs - Math.max(4, officialSpan * 0.1);
    const lower = clamp(innerMin + officialSpan * (0.06 + bias * 0.3), innerMin, innerMax - 2);
    const upper = clamp(innerMax - officialSpan * (0.04 - bias * 0.15), lower + 2, innerMax);
    measured = getModeledSeriesValue(timeKey, lower, upper, {
      jitterRatio: 0.02,
      minJitter: 1.2,
      blend: 0.62
    });
    pass = measured >= window.minMs && measured <= window.maxMs;
  } else {
    const lowerFactor = mult >= 5 ? 0.16 : mult >= 2 ? 0.22 : 0.3;
    const upperFactor = mult >= 5 ? 0.62 : mult >= 2 ? 0.72 : 0.84;
    const lower = Math.max(6, window.maxMs * (lowerFactor + bias * 0.08));
    const upper = Math.min(window.maxMs * 0.96, window.maxMs * (upperFactor + bias * 0.15));
    const safeUpper = Math.max(lower + 2, upper);
    measured = getModeledSeriesValue(timeKey, lower, safeUpper, {
      jitterRatio: mult >= 5 ? 0.018 : 0.022,
      minJitter: mult >= 5 ? 0.8 : 1.4,
      blend: 0.6
    });
    pass = measured <= window.maxMs;
  }

  return {
    tripped: true,
    pass,
    measured,
    display: `${formatNumber(measured, 1)} ms`,
    uc,
    window
  };
}

function buildTypicalRcdTripTimePoint(context, params) {
  const mult = Number(params?.mult ?? 1);
  const type = String(params?.type || "A");
  const idnMa = Number.isFinite(Number(params?.iDeltaN)) ? Number(params.iDeltaN) : 30;
  const curve = String(params?.curve || "inst");
  const pointKey = `rcd_trip_time_typical|${type}|${idnMa}|${curve}|x${mult}|${context.electricalStateSignature}|${getThreeLeadMeasurementTargetSignature([context.leadL, context.leadN, context.leadPE])}`;

  let minMs = 15;
  let maxMs = 40;
  if (mult < 1) {
    return {
      tripped: false,
      pass: true,
      measured: null,
      display: "No dispara",
      uc: getModeledSeriesValue(`${pointKey}|uc_half`, 1.2, 2.4, {
        jitterRatio: 0.04,
        minJitter: 0.06,
        blend: 0.35
      }),
      window: { mode: "no_trip", maxMs: 300 }
    };
  }
  if (mult >= 5) {
    minMs = 6;
    maxMs = 16;
  } else if (mult >= 2) {
    minMs = 9;
    maxMs = 24;
  }

  const measured = getModeledSeriesValue(pointKey, minMs, maxMs, {
    jitterRatio: 0.05,
    minJitter: 0.8,
    blend: 0.34
  });
  const uc = getModeledSeriesValue(`${pointKey}|uc`, 2, 5, {
    jitterRatio: 0.04,
    minJitter: 0.08,
    blend: 0.32
  });
  return {
    tripped: true,
    pass: measured <= 300,
    measured,
    display: `${formatFixedNumber(measured, 1)} ms`,
    uc,
    window: { mode: "max", maxMs: 300 }
  };
}

function simulateRcdTripTimeMeasurement(params) {
  const context = getLoopMeasurementContext();

  if (!hasValidRcdMeasurementContext(context)) {
    return buildNoVoltageWarningResult("No llega tension al punto de medida");
  }

  const point = (hasSchukoSocketConnection() || hasManualRcdTripTimeConnection())
    ? buildTypicalRcdTripTimePoint(context, params)
    : buildRcdTripTimePoint(context, getSharedRcdEarthModel(context), {
        curve: String(params?.curve || "inst"),
        type: params?.type,
        iDeltaN: params?.iDeltaN,
        mult: params?.mult,
        polarity: params?.pol,
        pointKey: "single"
      });

  return {
    status: point.pass ? "pass" : "fail",
    main: `t: ${point.tripped ? point.display : "No dispara"}`,
    subs: [
      `Uc: ${formatNumber(point.uc, 1)} V`
    ],
    message: point.pass
      ? "Tiempo de disparo validado segun curva IEC"
      : "Tiempo de disparo fuera de la envolvente IEC"
  };
}

function getRcdTripCurrentRatioRange(type, iDeltaN, curve) {
  if (type === "B" || type === "B+") {
    return curve === "selective"
      ? { min: 0.74, max: 1.45 }
      : { min: 0.68, max: 1.28 };
  }
  if (type === "A" || type === "F") {
    if (iDeltaN < 30) {
      return curve === "selective"
        ? { min: 0.72, max: 1.2 }
        : { min: 0.66, max: 1.08 };
    }
    return curve === "selective"
      ? { min: 0.7, max: 0.95 }
      : { min: 0.64, max: 0.88 };
  }
  return curve === "selective"
    ? { min: 0.72, max: 0.96 }
    : { min: 0.65, max: 0.9 };
}

function buildRcdTripCurrentPoint(context, earthModel, options = {}) {
  const curve = String(options.curve || "inst");
  const type = String(options.type || "A");
  const idnMa = Number.isFinite(Number(options.iDeltaN)) ? Number(options.iDeltaN) : 30;
  const polarity = String(options.polarity || "0deg");
  const pointKey = String(options.pointKey || "std");
  const band = getIecTripCurrentBand(type, idnMa);
  const ratioRange = getRcdTripCurrentRatioRange(type, idnMa, curve);
  const polarityBias = polarity === "180deg" ? 0.025 : 0;
  const resistanceBias = earthModel.resistanceRatio * 0.05;
  const lowCurrentBias = idnMa < 30 ? 0.03 : 0;
  const ratioMin = clamp(ratioRange.min + polarityBias * 0.4 + resistanceBias * 0.25 + lowCurrentBias * 0.3, band.minRatio, band.maxRatio - 0.03);
  const ratioMax = clamp(ratioRange.max + polarityBias + resistanceBias + lowCurrentBias, ratioMin + 0.03, band.maxRatio);
  const currentKey = `rcd_trip_current|${curve}|${type}|${idnMa}|${polarity}|${pointKey}|${earthModel.targetSignature}|${context.electricalStateSignature}`;
  const ratio = getModeledSeriesValue(currentKey, ratioMin, ratioMax, {
    jitterRatio: 0.018,
    minJitter: 0.012,
    blend: 0.64
  });
  const itrip = idnMa * ratio;
  const uci = clamp(earthModel.rl * (itrip / 1000), 0.1, Math.max(1, context.lToPe * 0.92));
  const timeBaseMin = 45 + ratio * 55 + (curve === "selective" ? 24 : 0);
  const timeBaseMax = 85 + ratio * 95 + (curve === "selective" ? 42 : 0);
  const tripMs = getModeledSeriesValue(`${currentKey}|t`, timeBaseMin, timeBaseMax, {
    jitterRatio: 0.024,
    minJitter: 1.4,
    blend: 0.6
  });
  const pass = ratio >= band.minRatio && ratio <= band.maxRatio;

  return {
    band,
    ratio,
    itrip,
    uci,
    tripMs,
    pass
  };
}

function simulateRcdTripCurrentMeasurement(params) {
  const context = getLoopMeasurementContext();
  const curve = String(params?.curve || "inst");

  if (!hasValidRcdMeasurementContext(context)) {
    return {
      status: "warn",
      main: "I: --- mA",
      subs: [
        "Uci: --- V",
        "t: --- ms"
      ],
      message: "Medida RCD no valida: falta tension en el circuito"
    };
  }

  const point = buildRcdTripCurrentPoint(context, getSharedRcdEarthModel(context), {
    curve,
    type: params?.type,
    iDeltaN: params?.iDeltaN,
    polarity: params?.pol,
    pointKey: "single"
  });

  return {
    status: point.pass ? "pass" : "fail",
    main: `I: ${formatNumber(point.itrip, 1)} mA`,
    subs: [
      `Uci: ${formatNumber(point.uci, 1)} V`,
      `t: ${formatNumber(point.tripMs, 1)} ms`
    ],
    message: point.pass
      ? "Corriente de disparo dentro de la banda IEC"
      : "Corriente de disparo fuera de la banda IEC tipo/corriente"
  };
}

function simulateRcdAutoSequenceMeasurement(params) {
  const context = getLoopMeasurementContext();
  const curve = String(params?.curve || "inst");
  const type = String(params?.type || "A");
  const idnMa = Number.isFinite(Number(params?.iDeltaN)) ? Number(params.iDeltaN) : 30;

  if (!hasValidRcdMeasurementContext(context)) {
    return {
      status: "warn",
      main: "x1: ---ms  ---ms",
      subs: ["x5: ---ms  ---ms", "x½: ---ms  ---ms", "⌳: ---mA  ---mA", "Uc: ---V"],
      message: "Medida RCD no valida: falta tension en el circuito"
    };
  }

  const earthModel = getSharedRcdEarthModel(context);
  const halfA = buildRcdTripTimePoint(context, earthModel, { curve, type, iDeltaN: idnMa, mult: 0.5, polarity: "0deg", pointKey: "auto_half_a" });
  const halfB = buildRcdTripTimePoint(context, earthModel, { curve, type, iDeltaN: idnMa, mult: 0.5, polarity: "180deg", pointKey: "auto_half_b" });
  const x1a = buildRcdTripTimePoint(context, earthModel, { curve, type, iDeltaN: idnMa, mult: 1, polarity: "0deg", pointKey: "auto_x1_a" });
  const x1b = buildRcdTripTimePoint(context, earthModel, { curve, type, iDeltaN: idnMa, mult: 1, polarity: "180deg", pointKey: "auto_x1_b" });
  const x5a = buildRcdTripTimePoint(context, earthModel, { curve, type, iDeltaN: idnMa, mult: 5, polarity: "0deg", pointKey: "auto_x5_a" });
  const x5b = buildRcdTripTimePoint(context, earthModel, { curve, type, iDeltaN: idnMa, mult: 5, polarity: "180deg", pointKey: "auto_x5_b" });
  const currentA = buildRcdTripCurrentPoint(context, earthModel, { curve, type, iDeltaN: idnMa, polarity: "0deg", pointKey: "auto_a" });
  const currentB = buildRcdTripCurrentPoint(context, earthModel, { curve, type, iDeltaN: idnMa, polarity: "180deg", pointKey: "auto_b" });
  const uc = Math.max(currentA.uci, currentB.uci, x1a.uc, x1b.uc);
  const pass = halfA.pass && halfB.pass && x1a.pass && x1b.pass && x5a.pass && x5b.pass && currentA.pass && currentB.pass;

  return {
    status: pass ? "pass" : "fail",
    main: `x1: ${formatAutoRcdPairDisplay(x1a)}  ${formatAutoRcdPairDisplay(x1b)}`,
    subs: [
      `x5: ${formatAutoRcdPairDisplay(x5a)}  ${formatAutoRcdPairDisplay(x5b)}`,
      `x1/2: ${formatAutoRcdPairDisplay(halfA)}  ${formatAutoRcdPairDisplay(halfB)}`,
      `Rampa ↗: ${formatNumber(currentA.itrip, 1)}mA  ${formatNumber(currentB.itrip, 1)}mA`,
      `Uc: ${formatNumber(uc, 1)}V`
    ],
    message: pass
      ? `RCD auto sequence completed (${IEC_RCD_CURVES[curve].label})`
      : "Tiempo/corriente fuera de la envolvente IEC"
  };
}

function getEarthMeasurementContext() {
  const eNode = getLegacyConnectionNodeForLead("M_E");
  const esNode = getLegacyConnectionNodeForLead("M_ES");
  const sNode = getLegacyConnectionNodeForLead("M_S");
  const hNode = getLegacyConnectionNodeForLead("M_H");
  const positions = {
    e: eNode ? getNodePosition(eNode) : null,
    es: esNode ? getNodePosition(esNode) : null,
    s: sNode ? getNodePosition(sNode) : null,
    h: hNode ? getNodePosition(hNode) : null
  };
  const distance = (pointA, pointB) => {
    if (!pointA || !pointB) return null;
    return Math.hypot(pointA.x - pointB.x, pointA.y - pointB.y);
  };
  return {
    eNode,
    esNode,
    sNode,
    hNode,
    positions,
    distances: {
      eEs: distance(positions.e, positions.es),
      eS: distance(positions.e, positions.s),
      sH: distance(positions.s, positions.h),
      eH: distance(positions.e, positions.h)
    },
    signature: [eNode, esNode, sNode, hNode].map((value) => value || "?").join("|"),
    scenario: state.circuitScenario
  };
}

function hasValidEarth4WireContext(context) {
  return context?.eNode === "EARTH_E"
    && context?.esNode === "EARTH_ES"
    && context?.sNode === "EARTH_S"
    && context?.hNode === "EARTH_H";
}

function hasValidEarth3WireContext(context) {
  return context?.eNode === "EARTH_E"
    && context?.esNode === "EARTH_E"
    && context?.sNode === "EARTH_S"
    && context?.hNode === "EARTH_H";
}

function getEarthSiteModel(context) {
  const geometry = context?.distances || {};
  const eS = Number.isFinite(geometry.eS) ? geometry.eS : 100;
  const sH = Number.isFinite(geometry.sH) ? geometry.sH : 90;
  const eH = Number.isFinite(geometry.eH) ? geometry.eH : 160;
  const spreadFactor = clamp((eS + sH) / Math.max(80, eH), 0.9, 1.55);
  const siteKey = `earth_site|${context?.signature || "unknown"}|${context?.scenario || "unknown"}`;
  const soilResistivity = stableRangeFromKey(`${siteKey}|rho`, 45, 180);
  const moistureFactor = stableRangeFromKey(`${siteKey}|moist`, 0.86, 1.12);
  const electrodeQuality = stableRangeFromKey(`${siteKey}|electrode`, 0.62, 1.18);
  const probeContact = stableRangeFromKey(`${siteKey}|probe`, 0.9, 1.22);
  return {
    siteKey,
    soilResistivity,
    moistureFactor,
    electrodeQuality,
    probeContact,
    spreadFactor
  };
}

function simulateEarthResistance4WireMeasurement(params) {
  const context = getEarthMeasurementContext();
  if (!hasValidEarth4WireContext(context)) {
    return {
      status: "warn",
      main: "Re: --- Ohm",
      subs: [
        "Rs: --- Ohm",
        "Rh: --- Ohm",
        `Limit: ${formatNumber(Number(params?.limit ?? 20), 1)} Ohm`
      ],
      message: "Medida de tierra no valida: revisa E, ES, S y H"
    };
  }

  const site = getEarthSiteModel(context);
  const limit = Number(params?.limit ?? 20);
  const reBaseMin = Math.max(0.4, site.soilResistivity * 0.06 * site.moistureFactor * site.electrodeQuality);
  const reBaseMax = Math.max(reBaseMin + 0.8, site.soilResistivity * 0.18 * site.moistureFactor * site.electrodeQuality);
  const rsBaseMin = Math.max(0.2, site.soilResistivity * 0.05 * site.probeContact / site.spreadFactor);
  const rsBaseMax = Math.max(rsBaseMin + 0.4, site.soilResistivity * 0.13 * site.probeContact / site.spreadFactor);
  const rhBaseMin = Math.max(0.3, site.soilResistivity * 0.08 * site.probeContact);
  const rhBaseMax = Math.max(rhBaseMin + 0.5, site.soilResistivity * 0.22 * site.probeContact);
  const baseKey = `${site.siteKey}|4w`;
  const re = getModeledSeriesValue(`${baseKey}|re`, reBaseMin, reBaseMax, {
    jitterRatio: 0.028,
    minJitter: 0.08,
    blend: 0.58
  });
  const rs = getModeledSeriesValue(`${baseKey}|rs`, rsBaseMin, rsBaseMax, {
    jitterRatio: 0.03,
    minJitter: 0.08,
    blend: 0.56
  });
  const rh = getModeledSeriesValue(`${baseKey}|rh`, rhBaseMin, rhBaseMax, {
    jitterRatio: 0.03,
    minJitter: 0.1,
    blend: 0.56
  });
  const pass = re <= limit;

  return {
    status: pass ? "pass" : "fail",
    main: `Re: ${formatNumber(re, 2)} Ohm`,
    subs: [
      `Rs: ${formatNumber(rs, 2)} Ohm`,
      `Rh: ${formatNumber(rh, 2)} Ohm`,
      `Limit: ${formatNumber(limit, 1)} Ohm`
    ],
    message: pass ? "4-wire earth resistance within limit" : "4-wire earth resistance above limit"
  };
}

function simulateEarthResistance3WireMeasurement(params) {
  const context = getEarthMeasurementContext();
  if (!hasValidEarth3WireContext(context)) {
    return {
      status: "warn",
      main: "Re: --- Ohm",
      subs: [
        "Rs: --- Ohm",
        "Rh: --- Ohm",
        `Limit: ${formatNumber(Number(params?.limit ?? 20), 1)} Ohm`
      ],
      message: "Medida de tierra 3H no valida: revisa E, ES, S y H"
    };
  }

  const site = getEarthSiteModel(context);
  const limit = Number(params?.limit ?? 20);
  const methodBias = stableRangeFromKey(`${site.siteKey}|3w|bias`, 1.04, 1.18);
  const leadInfluence = stableRangeFromKey(`${site.siteKey}|3w|lead`, 0.98, 1.14);
  const reBaseMin = Math.max(0.5, site.soilResistivity * 0.065 * site.moistureFactor * site.electrodeQuality * methodBias);
  const reBaseMax = Math.max(reBaseMin + 0.9, site.soilResistivity * 0.195 * site.moistureFactor * site.electrodeQuality * methodBias);
  const rsBaseMin = Math.max(0.2, site.soilResistivity * 0.05 * site.probeContact * leadInfluence / site.spreadFactor);
  const rsBaseMax = Math.max(rsBaseMin + 0.45, site.soilResistivity * 0.14 * site.probeContact * leadInfluence / site.spreadFactor);
  const rhBaseMin = Math.max(0.35, site.soilResistivity * 0.085 * site.probeContact * leadInfluence);
  const rhBaseMax = Math.max(rhBaseMin + 0.6, site.soilResistivity * 0.24 * site.probeContact * leadInfluence);
  const baseKey = `${site.siteKey}|3w`;
  const re = getModeledSeriesValue(`${baseKey}|re`, reBaseMin, reBaseMax, {
    jitterRatio: 0.034,
    minJitter: 0.1,
    blend: 0.54
  });
  const rs = getModeledSeriesValue(`${baseKey}|rs`, rsBaseMin, rsBaseMax, {
    jitterRatio: 0.034,
    minJitter: 0.09,
    blend: 0.54
  });
  const rh = getModeledSeriesValue(`${baseKey}|rh`, rhBaseMin, rhBaseMax, {
    jitterRatio: 0.034,
    minJitter: 0.11,
    blend: 0.54
  });
  const pass = re <= limit;

  return {
    status: pass ? "pass" : "fail",
    main: `Re: ${formatNumber(re, 2)} Ohm`,
    subs: [
      `Rs: ${formatNumber(rs, 2)} Ohm`,
      `Rh: ${formatNumber(rh, 2)} Ohm`,
      `Limit: ${formatNumber(limit, 1)} Ohm`
    ],
    message: pass ? "3-wire earth resistance measured" : "3-wire earth resistance above limit"
  };
}

function simulateEarthResistivityMeasurement(params) {
  const context = getEarthMeasurementContext();
  if (!hasValidEarth4WireContext(context)) {
    return {
      status: "warn",
      main: "Ro: --- Ohmm",
      subs: [
        `a: ${formatNumber(Number(params?.distance ?? 20), 0)} m`,
        "Rs: --- Ohm",
        `Limit: ${formatNumber(Number(params?.limit ?? 100), 0)} Ohmm`
      ],
      message: "Medida de resistividad no valida: revisa E, ES, S y H"
    };
  }

  const site = getEarthSiteModel(context);
  const spacing = clamp(Number(params?.distance ?? 20), 1, 50);
  const limit = Number(params?.limit ?? 100);
  const referenceSpacing = stableRangeFromKey(`${site.siteKey}|rho_ref_spacing`, 14, 24);
  const stratificationSlope = stableRangeFromKey(`${site.siteKey}|rho_slope`, -0.18, 0.22);
  const curvature = stableRangeFromKey(`${site.siteKey}|rho_curve`, -0.04, 0.09);
  const normalizedSpacing = (spacing - referenceSpacing) / Math.max(8, referenceSpacing);
  const spacingFactor = clamp(
    1 + stratificationSlope * normalizedSpacing + curvature * normalizedSpacing * normalizedSpacing,
    0.72,
    1.42
  );
  const apparentRhoBase = site.soilResistivity * site.moistureFactor * spacingFactor;
  const rhoMin = Math.max(5, apparentRhoBase * 0.9);
  const rhoMax = Math.max(rhoMin + 8, apparentRhoBase * 1.12);
  const baseKey = `${site.siteKey}|ro|a:${spacing}`;
  const ro = getModeledSeriesValue(`${baseKey}|rho`, rhoMin, rhoMax, {
    jitterRatio: 0.022,
    minJitter: 1.4,
    blend: 0.6
  });
  const rawResistance = ro / (2 * Math.PI * spacing);
  const contactFactor = stableRangeFromKey(`${baseKey}|contact`, 0.97, 1.08);
  const rs = getModeledSeriesValue(`${baseKey}|rs`, rawResistance * 0.94 * contactFactor, rawResistance * 1.06 * contactFactor, {
    jitterRatio: 0.02,
    minJitter: 0.06,
    blend: 0.58
  });
  const pass = ro <= limit;

  return {
    status: pass ? "pass" : "fail",
    main: `Ro: ${formatNumber(ro, 1)} Ohmm`,
    subs: [
      `a: ${formatNumber(spacing, 0)} m`,
      `Rs: ${formatNumber(rs, 1)} Ohm`,
      `Limit: ${formatNumber(limit, 0)} Ohmm`
    ],
    message: pass ? "Specific earth resistance accepted" : "Specific earth resistance above configured limit"
  };
}

function resolveMonitorVoltage(value, fallback, minValue = null) {
  const raw = value == null || !Number.isFinite(value) ? fallback : Math.round(value);
  const normalized = minValue == null ? raw : Math.max(minValue, raw);
  return `${normalized}`;
}

function formatLiveMonitorReading(value) {
  if (value == null || !Number.isFinite(value)) return "--";
  return `${Math.max(0, Math.round(Math.abs(value)))}`;
}

function formatMeasuredVoltageText(value) {
  if (value == null || !Number.isFinite(value)) return "---V";
  return `${formatNumber(value, 0)}V`;
}

function getValidationNodeDisplayLabel(nodeId) {
  const id = String(nodeId || "");
  const phaseMatch = id.match(/^PHASE_(L[123])$/);
  if (phaseMatch) return phaseMatch[1];
  if (id.endsWith("_L")) return "L";
  if (id.endsWith("_N")) return "N";
  if (id.endsWith("_PE")) return "PE";
  if (id.endsWith("_S")) return "S";
  return "?";
}

function getMeasuredVoltageBetweenDetails(detailA, detailB) {
  const nodeA = detailA?.validationNode;
  const nodeB = detailB?.validationNode;
  if (isPhaseValidationNode(nodeA) && isPhaseValidationNode(nodeB)) {
    return nodeA === nodeB ? 0 : getPhaseToPhaseVoltage();
  }
  if (!Number.isFinite(detailA?.potential) || !Number.isFinite(detailB?.potential)) return null;
  return Math.abs(detailA.potential - detailB.potential);
}

function buildVoltageLine(label, value) {
  return {
    label,
    value,
    valueText: formatMeasuredVoltageText(value)
  };
}

function getVoltageFrequencySnapshot() {
  const sample = getGridSample();
  const leadL = getLeadMeasurementDetails("M_L");
  const leadN = getLeadMeasurementDetails("M_N");
  const leadPE = getLeadMeasurementDetails("M_PE");
  const freq = Number.isFinite(sample.freq) ? Number(sample.freq) : randomBetween(49.8, 50.2);
  const phaseNodes = [leadL.validationNode, leadN.validationNode, leadPE.validationNode];
  const threePhase = phaseNodes.every(isPhaseValidationNode) && new Set(phaseNodes).size === 3;

  if (threePhase) {
    const labelL = getValidationNodeDisplayLabel(leadL.validationNode);
    const labelN = getValidationNodeDisplayLabel(leadN.validationNode);
    const labelPE = getValidationNodeDisplayLabel(leadPE.validationNode);
    const mainVoltage = getMeasuredVoltageBetweenDetails(leadL, leadN);
    const lineA = buildVoltageLine(`U ${labelL}-${labelPE}`, getMeasuredVoltageBetweenDetails(leadL, leadPE));
    const lineB = buildVoltageLine(`U ${labelN}-${labelPE}`, getMeasuredVoltageBetweenDetails(leadN, leadPE));
    return {
      mainLabel: `U ${labelL}-${labelN}`,
      mainVoltage,
      mainValueText: formatMeasuredVoltageText(mainVoltage),
      nominalBasis: mainVoltage,
      lines: [
        lineA,
        lineB,
        { label: "Frec", value: freq, valueText: `${formatNumber(freq, 1)}Hz` },
        { label: "Secuencia", value: null, valueText: formatPhaseSequenceFromNodes(phaseNodes) || "..." }
      ],
      freq,
      sequence: formatPhaseSequenceFromNodes(phaseNodes) || "..."
    };
  }

  const lineLn = buildVoltageLine("U L-N", getMeasuredVoltageBetweenDetails(leadL, leadN));
  const lineLpe = buildVoltageLine("U L-PE", getMeasuredVoltageBetweenDetails(leadL, leadPE));
  const lineNpe = buildVoltageLine("U N-PE", getMeasuredVoltageBetweenDetails(leadN, leadPE));
  const primaryLine = Number.isFinite(lineLn.value)
    ? lineLn
    : Number.isFinite(lineLpe.value)
      ? lineLpe
      : lineNpe;
  const secondaryLines = [lineLn, lineLpe, lineNpe].filter((line) => line.label !== primaryLine.label);

  return {
    mainLabel: primaryLine.label,
    mainVoltage: primaryLine.value,
    mainValueText: primaryLine.valueText,
    nominalBasis: Number.isFinite(lineLn.value) ? lineLn.value : Number.isFinite(lineLpe.value) ? lineLpe.value : lineNpe.value,
    lines: [
      secondaryLines[0] || buildVoltageLine("U L-PE", null),
      secondaryLines[1] || buildVoltageLine("U N-PE", null),
      { label: "Frec", value: freq, valueText: `${formatNumber(freq, 1)}Hz` },
      { label: "Secuencia", value: null, valueText: "..." }
    ],
    freq,
    sequence: "..."
  };
}

function getCurrentTestParamKeyByCursor() {
  const test = getTestById(state.selectedTest);
  if (!test || !Array.isArray(test.params) || test.params.length === 0) return null;
  const cursor = Math.max(0, Math.min(state.deviceUi.paramCursor, test.params.length - 1));
  return test.params[cursor]?.key || null;
}

function getMeasureMonitorKeysForCurrentTest() {
  if (usesLoopProtectionMenu()) {
    return state.selectedTest === "line_impedance" ? MONITOR_MENU_KEYS_LINE : MONITOR_MENU_KEYS;
  }
  return MEASURE_MONITOR_KEYS_BY_TEST[state.selectedTest] || null;
}

function getMeasureMonitorSelectionKey() {
  const keys = getMeasureMonitorKeysForCurrentTest();
  if (Array.isArray(keys) && keys.length > 0) {
    const idx = ((state.deviceUi.paramCursor % keys.length) + keys.length) % keys.length;
    return keys[idx];
  }
  return getCurrentTestParamKeyByCursor();
}

function getLoopModeLabel(testId = state.selectedTest) {
  const id = String(testId || "");
  if (id === "line_impedance") return "Linea";
  if (id === "loop_rcd") return "RCD";
  return "Bucle";
}

function getLowOhmModeLabel(testId = state.selectedTest) {
  return String(testId || "") === "continuity" ? "Cont" : "BajaΩ";
}

function rcdCurveShortLabel(curveValue) {
  return String(curveValue || "inst") === "selective" ? "S" : "G";
}

function formatAutoRcdPairDisplay(simulated, noTripText = ">300ms") {
  if (!simulated || simulated.tripped === false) return noTripText;
  return String(simulated.display || "---").replace(/\s+/g, "");
}

function getOriginalMonitorRows(params) {
  if (usesLoopProtectionMenu()) {
    const auto = getProtectionSettings(params || {});
    const rows = [
      { key: "loopType", label: "Tipo:", value: auto.loopType },
      { key: "loopTime", label: "Tiempo:", value: `${auto.factor}In` },
      { key: "corr", label: "Corr.:", value: `${auto.corr}A` }
    ];
    if (state.selectedTest !== "line_impedance") {
      rows.unshift({ key: "mode", label: "Modo:", value: getLoopModeLabel() });
    }
    return rows;
  }

  if (state.selectedTest === "insulation") {
    const volt = Number(params?.volt ?? 1000);
    const limit = Number(params?.limit ?? 0.5);
    return [
      { key: "volt", label: "Tens.:", value: `${formatNumber(volt, 0)}V` },
      { key: "limit", label: "Límite:", value: `${formatNumber(limit, 1)}MΩ` }
    ];
  }

  if (state.selectedTest === "r_low") {
    const limit = Number(params?.limit ?? 0.1);
    return [
      { key: "mode", label: "Modo:", value: getLowOhmModeLabel() },
      { key: "limit", label: "Límite:", value: `${formatNumber(limit, 1)}Ω` }
    ];
  }

  if (state.selectedTest === "continuity") {
    const limit = Number(params?.limit ?? 0.1);
    return [
      { key: "mode", label: "Modo:", value: getLowOhmModeLabel() },
      { key: "limit", label: "Límite:", value: `${formatNumber(limit, 1)}Ω` }
    ];
  }

  if (state.selectedTest === "rcd_contact") {
    const idn = Number(params?.iDeltaN ?? 30);
    const type = String(params?.type ?? "AC");
    const curve = String(params?.curve ?? "inst");
    const ucLimit = Number(params?.ucLimit ?? 50);
    return [
      { key: "mode", label: "Modo:", value: "Uc" },
      { key: "iDeltaN", label: "IΔn:", value: `${formatNumber(idn, 0)}mA` },
      { key: "type", label: "Tipo:", value: type },
      { key: "curve", label: "", value: rcdCurveShortLabel(curve) },
      { key: "ucLimit", label: "Límite:", value: `${formatNumber(ucLimit, 0)}V` }
    ];
  }

  if (state.selectedTest === "rcd_trip_time") {
    const idn = Number(params?.iDeltaN ?? 30);
    const type = String(params?.type ?? "AC");
    const curve = String(params?.curve ?? "inst");
    const pol = String(params?.pol ?? "0deg") === "180deg" ? "neg" : "pos";
    const mult = Number(params?.mult ?? 1);
    return [
      { key: "mode", label: "Modo:", value: "Tiempo" },
      { key: "iDeltaN", label: "IΔn:", value: `${formatNumber(idn, 0)}mA` },
      { key: "type", label: "Tipo:", value: type },
      { key: "curve", label: "", value: rcdCurveShortLabel(curve) },
      { key: "pol", label: "Pol.:", value: pol },
      { key: "mult", label: "Fac.:", value: `x${formatNumber(mult, 1)}` }
    ];
  }

  if (state.selectedTest === "rcd_trip_current") {
    const idn = Number(params?.iDeltaN ?? 30);
    const type = String(params?.type ?? "AC");
    const pol = String(params?.pol ?? "0deg") === "180deg" ? "Neg" : "Pos";
    const curve = String(params?.curve ?? "inst");
    return [
      { key: "mode", label: "Modo:", value: "Rampa" },
      { key: "iDeltaN", label: "IΔn:", value: `${formatNumber(idn, 0)}mA` },
      { key: "type", label: "Tipo:", value: type },
      { key: "curve", label: "", value: rcdCurveShortLabel(curve) },
      { key: "pol", label: "Pol.:", value: pol }
    ];
  }

  if (state.selectedTest === "rcd_auto") {
    const idn = Number(params?.iDeltaN ?? 30);
    const type = String(params?.type ?? "AC");
    const curve = String(params?.curve ?? "inst");
    return [
      { key: "mode", label: "Modo:", value: "Auto" },
      { key: "iDeltaN", label: "IΔn:", value: `${formatNumber(idn, 0)}mA` },
      { key: "type", label: "Tipo:", value: type },
      { key: "curve", label: "", value: rcdCurveShortLabel(curve) }
    ];
  }

  const test = getTestById(state.selectedTest);
  if (!test || !Array.isArray(test.params) || test.params.length === 0) return [];
  return test.params.slice(0, 3).map((field) => ({
    key: field.key,
    label: `${screenParamLabel(field)}:`,
    value: screenParamValue(field, params?.[field.key])
  }));
}

function getMonitorSelectionKey() {
  if (state.deviceUi.mode === "measure") return getMeasureMonitorSelectionKey();
  if (state.deviceUi.mode === "param_menu") return getCurrentTestParamKeyByCursor();
  return null;
}

function renderOriginalMonitorSnapshot(params) {
  const rows = getOriginalMonitorRows(params);
  const selectedKey = getMonitorSelectionKey();
  refs.optionSnapshot.innerHTML = "";
  rows.forEach((entry) => {
    const isSelected = selectedKey === entry.key;
    const row = document.createElement("div");
    row.className = `monitor-option-row${isSelected ? " is-selected" : ""}`;
    const labelSpan = document.createElement("span");
    labelSpan.className = "monitor-option-label";
    labelSpan.textContent = entry.label;
    const valueSpan = document.createElement("span");
    valueSpan.className = "monitor-option-value";
    valueSpan.textContent = entry.value ?? "---";
    row.appendChild(labelSpan);
    row.appendChild(valueSpan);
    refs.optionSnapshot.appendChild(row);
  });
}

function renderIdleMainMeasurement(test, params) {
  refs.subResults.innerHTML = "";
  if (state.selectedTest === "insulation") {
    refs.mainResult.textContent = localizeDeviceText("R: --- MOhm");
    const line = document.createElement("div");
    line.className = "idle-subline-insulation";
    line.textContent = "Um: --- V";
    refs.subResults.appendChild(line);
    return;
  }

  if (state.selectedTest === "r_low") {
    refs.mainResult.textContent = "R: ---Ω";
    ["R+: ---Ω", "R-: ---Ω", "I: ---mA"].forEach((text) => {
      const line = document.createElement("div");
      line.textContent = text;
      refs.subResults.appendChild(line);
    });
    return;
  }

  if (state.selectedTest === "continuity") {
    refs.mainResult.textContent = "R: ---Ω";
    const line = document.createElement("div");
    line.textContent = "I: ---mA";
    refs.subResults.appendChild(line);
    return;
  }

  if (state.selectedTest === "rcd_contact") {
    refs.mainResult.textContent = "Uc: --- V";
    const line = document.createElement("div");
    line.textContent = "Rl: --- Ω";
    refs.subResults.appendChild(line);
    return;
  }

  if (state.selectedTest === "rcd_trip_current") {
    refs.mainResult.textContent = "I: --- mA";
    ["Uci: --- V", "t: --- ms"].forEach((text) => {
      const line = document.createElement("div");
      line.textContent = text;
      refs.subResults.appendChild(line);
    });
    return;
  }

  if (state.selectedTest === "rcd_trip_time") {
    refs.mainResult.textContent = "t: --- ms";
    const line = document.createElement("div");
    line.textContent = "Uc: --- V";
    refs.subResults.appendChild(line);
    return;
  }

  if (state.selectedTest === "rcd_auto") {
    refs.mainResult.textContent = "AUTO";
    ["x1: ---ms  ---ms", "x5: ---ms  ---ms", "x1/2: ---ms  ---ms", "Rampa ↗: ---mA  ---mA", "Uc: ---V"].forEach((text) => {
      const line = document.createElement("div");
      if (text.startsWith("Rampa")) {
        line.className = "rcd-auto-ramp-line";
      }
      line.textContent = text;
      refs.subResults.appendChild(line);
    });
    return;
  }

  if (usesLoopProtectionMenu(state.selectedTest)) {
    refs.mainResult.textContent = "Z: --- Ω";
    const iscl = document.createElement("div");
    iscl.className = "idle-subline-loop";
    iscl.textContent = "Isc: --- A";
    refs.subResults.appendChild(iscl);
    if (!["line_impedance", "loop_rcd"].includes(String(state.selectedTest || ""))) {
      const auto = getProtectionSettings(params || {});
      const limA = auto.corr * auto.factor;
      const liml = document.createElement("div");
      liml.className = "idle-subline-loop";
      liml.textContent = `Lim: ${formatNumber(limA, 1)}A`;
      refs.subResults.appendChild(liml);
    }
    return;
  }

  refs.mainResult.textContent = `${test.screenTitle}: ---`;
}

function updateBottomStatusIndicators(test, params) {
  const testId = String(state.selectedTest || "");
  const isRcdMode = isRcdMeasurementMode(testId);
  const lastForCurrentTest = state.lastResult && state.lastResult.testId === testId ? state.lastResult : null;

  let ready = false;
  if (state.deviceUi.mode !== "measure") {
    ready = true;
  } else if (test) {
    const validation = validateConnections(test, params || {});
    ready = Boolean(validation && validation.ok);
  }

  renderCompensationPromptState();

  if (refs.softPlay) {
    refs.softPlay.classList.remove("indicator-rcd", "indicator-rcd-open", "indicator-rcd-closed");
    if (isRcdMode && state.deviceUi.mode === "measure") {
      const rcdOpen = Boolean(lastForCurrentTest) && rcdTripsInSelectedMode(testId);
      refs.softPlay.classList.add("indicator-rcd");
      refs.softPlay.classList.add(rcdOpen ? "indicator-rcd-open" : "indicator-rcd-closed");
      refs.softPlay.classList.remove("inactive");
    }
    refs.softPlay.classList.toggle("inactive", !ready);
  }

  if (refs.softAux) {
    refs.softAux.textContent = "";
    refs.softAux.classList.remove("state-pass", "state-fail", "state-warn", "state-live");

    const showLiveIndicator = Boolean(state.deviceUi.voltagePulseActive || shouldShowSchukoLiveIndicator(testId));

    if (state.deviceUi.voltagePulseActive) {
      refs.softAux.textContent = "\u26A0";
      refs.softAux.classList.add("state-live");
    } else if (state.deviceUi.mode === "measure" && lastForCurrentTest) {
      if (lastForCurrentTest.status === "pass") {
        refs.softAux.textContent = "\u2713";
        refs.softAux.classList.add("state-pass");
      } else if (lastForCurrentTest.status === "warn" && showLiveIndicator) {
        refs.softAux.textContent = "\u26A0";
        refs.softAux.classList.add("state-live");
      }
    } else if (showLiveIndicator) {
      refs.softAux.textContent = "\u26A0";
      refs.softAux.classList.add("state-live");
    }
  }

  if (refs.softCancel) {
    if (state.deviceUi.mode === "memory") {
      refs.softCancel.textContent = "⌫";
    } else if (state.deviceUi.mode === "measure" && lastForCurrentTest?.status === "fail") {
      refs.softCancel.textContent = "✖";
    } else if (isRcdMode && state.deviceUi.mode === "measure" && lastForCurrentTest?.status !== "fail") {
      refs.softCancel.textContent = "";
    } else {
      refs.softCancel.textContent = "";
    }
  }
}

function refreshElectricalMonitor() {
  const voltages = monitorVoltages();
  // Arriba izq: L-PE, arriba dcha: N-PE, abajo centro: L-N.
  refs.monitorL.textContent = formatLiveMonitorReading(voltages.lToPe);
  refs.monitorN.textContent = formatLiveMonitorReading(voltages.nToPe);
  if (refs.monitorLN) {
    refs.monitorLN.textContent = formatLiveMonitorReading(voltages.lToN);
  }
  const currentLevel = Number(state.deviceUi.batteryLevel);
  let level = Number.isFinite(currentLevel) ? currentLevel : randomBetween(0.72, 0.92);
  if (Math.random() < 0.05) {
    level -= randomBetween(0.01, 0.03);
  }
  if (level < 0.1) {
    level = randomBetween(0.82, 0.96);
  }
  level = Math.max(0.06, Math.min(1, level));
  state.deviceUi.batteryLevel = level;
  const pct = Math.round(level * 100);
  if (refs.batteryFill) {
    refs.batteryFill.style.height = `${Math.max(12, pct)}%`;
  }
  if (refs.battery) {
    refs.battery.classList.toggle("low", pct <= 25);
    refs.battery.setAttribute("aria-label", `Nivel de bateria ${pct}%`);
  }
}

function renderScreen() {
  const test = getTestById(state.selectedTest);
  const params = getCurrentTestParams();
  const uiMode = state.deviceUi.mode;
  if (refs.mainResult) {
    refs.mainResult.classList.toggle("main-result-inline", state.selectedTest === "rcd_auto");
  }
  if (refs.subResults) {
    const inMeasure = uiMode === "measure";
    refs.subResults.classList.toggle("sub-results-rlow", inMeasure && state.selectedTest === "r_low");
    refs.subResults.classList.toggle("sub-results-cont", inMeasure && state.selectedTest === "continuity");
    refs.subResults.classList.toggle("sub-results-rcd-uc", inMeasure && state.selectedTest === "rcd_contact");
    refs.subResults.classList.toggle("sub-results-rcd-time", inMeasure && state.selectedTest === "rcd_trip_time");
    refs.subResults.classList.toggle("sub-results-rcd-current", inMeasure && state.selectedTest === "rcd_trip_current");
    refs.subResults.classList.toggle("sub-results-rcd-auto", inMeasure && state.selectedTest === "rcd_auto");
  }

  if (uiMode === "function_menu") {
    refs.functionLine.textContent = "MENÚ FUNC";
    refs.statusBadge.className = "status ready";
    refs.statusBadge.textContent = STATUS_TEXT_ES.ready;
    refs.mainResult.textContent = "Selección de función";
    refs.subResults.innerHTML = "";
    for (let offset = -1; offset <= 2; offset += 1) {
      const idx = normalizeIndex(state.deviceUi.functionCursor + offset);
      const label = ACTIVE_TESTS[idx].label;
      const line = document.createElement("div");
      line.textContent = `${offset === 0 ? ">" : " "} ${label}`;
      refs.subResults.appendChild(line);
    }
    refs.screenMessage.textContent = state.deviceUi.notice || "ARR/ABAJO cambia, TEST confirma";
    renderOriginalMonitorSnapshot(params);
    refreshElectricalMonitor();
    updateBottomStatusIndicators(test, params);
    renderConnectionErrorCta();
    renderInsulationConfigTip();
    renderLineDistanceTip();
    return;
  }

  if (uiMode === "param_menu") {
    refs.functionLine.textContent = `${test.screenTitle} SET`;
    refs.statusBadge.className = "status ready";
    refs.statusBadge.textContent = STATUS_TEXT_ES.ready;
    refs.mainResult.textContent = "Parametros";
    refs.subResults.innerHTML = "";
    test.params.slice(0, 4).forEach((field, idx) => {
      const line = document.createElement("div");
      const value = screenParamValue(field, params[field.key]);
      line.textContent = `${idx === state.deviceUi.paramCursor ? ">" : " "} ${screenParamLabel(field)}: ${value}`;
      refs.subResults.appendChild(line);
    });
    refs.screenMessage.textContent = state.deviceUi.notice || "IZQ/DER ajusta, R1 guarda";
    renderOriginalMonitorSnapshot(params);
    refreshElectricalMonitor();
    updateBottomStatusIndicators(test, params);
    renderConnectionErrorCta();
    renderInsulationConfigTip();
    renderLineDistanceTip();
    return;
  }

  if (uiMode === "setup_menu") {
    refs.functionLine.textContent = "SETUP";
    refs.statusBadge.className = "status ready";
    refs.statusBadge.textContent = STATUS_TEXT_ES.ready;
    refs.mainResult.textContent = "Configuracion";
    refs.subResults.innerHTML = "";
    const total = SETUP_MENU_FIELDS.length;
    const visibleRows = 4;
    const start = Math.min(Math.max(0, state.deviceUi.setupCursor - 1), Math.max(0, total - visibleRows));
    for (let i = 0; i < visibleRows && start + i < total; i += 1) {
      const idx = start + i;
      const field = SETUP_MENU_FIELDS[idx];
      const value = setupFieldValueLabel(field, state.setup[field.key]);
      const line = document.createElement("div");
      line.textContent = `${idx === state.deviceUi.setupCursor ? ">" : " "} ${field.label}: ${value}`;
      refs.subResults.appendChild(line);
    }
    refs.screenMessage.textContent = state.deviceUi.notice || "▲▼ campo, ◀▶ cambia, R3 vuelve";
    renderOriginalMonitorSnapshot(params);
    refreshElectricalMonitor();
    updateBottomStatusIndicators(test, params);
    renderConnectionErrorCta();
    renderInsulationConfigTip();
    renderLineDistanceTip();
    return;
  }

  if (uiMode === "memory") {
    refs.functionLine.textContent = "MEMORIA";
    refs.statusBadge.className = "status ready";
    refs.statusBadge.textContent = STATUS_TEXT_ES.ready;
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
    renderOriginalMonitorSnapshot(params);
    refreshElectricalMonitor();
    updateBottomStatusIndicators(test, params);
    renderConnectionErrorCta();
    renderInsulationConfigTip();
    renderLineDistanceTip();
    return;
  }

  refs.functionLine.textContent = test.screenTitle;
  if (!state.lastResult || state.lastResult.testId !== state.selectedTest) {
    refs.statusBadge.className = "status ready";
    refs.statusBadge.textContent = STATUS_TEXT_ES.ready;
    if (state.selectedTest === "voltage_frequency") {
      const live = getVoltageFrequencySnapshot();
      refs.mainResult.textContent = `${live.mainLabel}: ${live.mainValueText}`;
      refs.subResults.innerHTML = "";
      live.lines.map((line) => `${line.label}: ${line.valueText}`).forEach((lineText) => {
        const line = document.createElement("div");
        line.textContent = lineText;
        refs.subResults.appendChild(line);
      });
      refs.screenMessage.textContent = state.deviceUi.notice || "";
    } else {
      renderIdleMainMeasurement(test, params);
      refs.screenMessage.textContent = state.deviceUi.notice || "Pulsa TEST para iniciar la medida";
    }
  } else {
    refs.statusBadge.className = `status ${state.lastResult.status}`;
    refs.statusBadge.textContent = STATUS_TEXT_ES[state.lastResult.status] || STATUS_TEXT_ES.ready;
    refs.subResults.innerHTML = "";
    if (state.selectedTest === "rcd_auto") {
      refs.mainResult.textContent = "AUTO";
      [state.lastResult.main, ...state.lastResult.subs].forEach((line) => {
        const div = document.createElement("div");
        if (String(line).startsWith("Rampa")) {
          div.className = "rcd-auto-ramp-line";
        }
        div.textContent = localizeDeviceText(line);
        refs.subResults.appendChild(div);
      });
    } else {
      refs.mainResult.textContent = localizeDeviceText(state.lastResult.main);
      state.lastResult.subs.forEach((line) => {
        const div = document.createElement("div");
        div.textContent = localizeDeviceText(line);
        refs.subResults.appendChild(div);
      });
    }
    refs.screenMessage.textContent = state.deviceUi.notice || localizeDeviceText(state.lastResult.message);
  }

  renderOriginalMonitorSnapshot(params);
  refreshElectricalMonitor();
  updateBottomStatusIndicators(test, params);
  renderConnectionErrorCta();
  renderInsulationConfigTip();
  renderLineDistanceTip();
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
  clearVoltagePulse();

  if (!validation.ok) {
    const missing = validation.missing.length
      ? validation.missing.map((item) => formatValidationMissingItem(item)).join(" | ")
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

  if (String(state.selectedTest || "") === "r_low" && isCompCalibrationPending()) {
    state.lastResult = {
      testId: state.selectedTest,
      status: "warn",
      main: "COMP pendiente",
      subs: [
        "Pulsa COMP antes de medir",
        "Calibra las puntas para una R baja realista"
      ],
      message: "Medicion bloqueada: calibracion pendiente"
    };
    setDeviceNotice("Haz COMP antes de TEST");
    renderScreen();
    return;
  }

  if (["r_low", "insulation"].includes(String(state.selectedTest || ""))) {
    triggerVoltagePulse(2000);
  }

  const result = localizeResult(test.run(params));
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
  if (!refs.nodeLayer) return;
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
  const ids = ACTIVE_CIRCUIT_SCENARIO_IDS;
  const current = ids.indexOf(state.circuitScenario);
  const base = current >= 0 ? current : 0;
  const next = (base + step + ids.length) % ids.length;
  setCircuitScenario(ids[next], true);
}

function cycleMeasurementMode(step) {
  clearDeviceNotice();
  setSelectedTestByIndex(getSelectedTestIndex() + step, true);
}

function cycleLoopSubMode(step) {
  const currentId = String(state.selectedTest || "");
  const baseIndex = LOOP_SUBMODE_ORDER.indexOf(currentId);
  if (baseIndex < 0) {
    cycleMeasurementMode(step);
    return;
  }
  const nextIndex = (baseIndex + step + LOOP_SUBMODE_ORDER.length) % LOOP_SUBMODE_ORDER.length;
  const nextId = LOOP_SUBMODE_ORDER[nextIndex];
  const targetIndex = ACTIVE_TESTS.findIndex((test) => test.id === nextId);
  if (targetIndex < 0) return;

  state.selectedTest = nextId;
  state.deviceUi.functionCursor = targetIndex;
  state.deviceUi.paramCursor = 0;
  state.lastResult = null;
  clearDeviceNotice();

  const recommended = getRecommendedScenarioForCurrentTest();
  if (recommended !== state.circuitScenario) {
    setCircuitScenario(recommended, false);
    return;
  }
  renderSelector();
  renderCircuitSelector();
  renderParams();
  renderGuide();
  renderNodes();
  renderWires();
  renderActiveLeads();
  renderScreen();
  if (state.boardRecommendation.visible) {
    applyBoardRecommendation(true);
  }
}

function cycleLowOhmSubMode(step) {
  const currentId = String(state.selectedTest || "");
  const baseIndex = LOW_OHM_SUBMODE_ORDER.indexOf(currentId);
  if (baseIndex < 0) {
    cycleMeasurementMode(step);
    return;
  }
  const nextIndex = (baseIndex + step + LOW_OHM_SUBMODE_ORDER.length) % LOW_OHM_SUBMODE_ORDER.length;
  const nextId = LOW_OHM_SUBMODE_ORDER[nextIndex];
  const targetIndex = ACTIVE_TESTS.findIndex((test) => test.id === nextId);
  if (targetIndex < 0) return;

  state.selectedTest = nextId;
  state.deviceUi.functionCursor = targetIndex;
  state.deviceUi.paramCursor = 0;
  state.lastResult = null;
  clearDeviceNotice();

  const recommended = getRecommendedScenarioForCurrentTest();
  if (recommended !== state.circuitScenario) {
    setCircuitScenario(recommended, false);
    return;
  }
  renderSelector();
  renderCircuitSelector();
  renderParams();
  renderGuide();
  renderNodes();
  renderWires();
  renderActiveLeads();
  renderScreen();
  if (state.boardRecommendation.visible) {
    applyBoardRecommendation(true);
  }
}

function cycleRcdSubMode(step) {
  const currentId = String(state.selectedTest || "");
  const baseIndex = RCD_SUBMODE_ORDER.indexOf(currentId);
  if (baseIndex < 0) {
    cycleMeasurementMode(step);
    return;
  }
  const nextIndex = (baseIndex + step + RCD_SUBMODE_ORDER.length) % RCD_SUBMODE_ORDER.length;
  const nextId = RCD_SUBMODE_ORDER[nextIndex];
  const targetIndex = ACTIVE_TESTS.findIndex((test) => test.id === nextId);
  if (targetIndex < 0) return;

  state.selectedTest = nextId;
  state.deviceUi.functionCursor = targetIndex;
  state.deviceUi.paramCursor = 0;
  state.lastResult = null;
  clearDeviceNotice();

  const recommended = getRecommendedScenarioForCurrentTest();
  if (recommended !== state.circuitScenario) {
    setCircuitScenario(recommended, false);
    return;
  }
  renderSelector();
  renderCircuitSelector();
  renderParams();
  renderGuide();
  renderNodes();
  renderWires();
  renderActiveLeads();
  renderScreen();
  if (state.boardRecommendation.visible) {
    applyBoardRecommendation(true);
  }
}

function cycleOptionValue(options, currentValue, delta) {
  if (!Array.isArray(options) || options.length === 0) return currentValue;
  const values = options.map((opt) => optionValueForFieldOption(opt));
  const currentIndex = Math.max(0, values.findIndex((value) => String(value) === String(currentValue)));
  const nextIndex = ((currentIndex + delta) % values.length + values.length) % values.length;
  return values[nextIndex];
}

function getOrInitMonitorParams() {
  const params = getCurrentTestParams();
  const auto = getProtectionSettings(params);
  params.loopType = auto.loopType;
  params.loopTime = auto.loopTime;
  params.corr = auto.corr;
  return params;
}

function moveMeasureParamCursor(delta) {
  const measureKeys = getMeasureMonitorKeysForCurrentTest();
  if (Array.isArray(measureKeys) && measureKeys.length > 0) {
    const count = measureKeys.length;
    state.deviceUi.paramCursor = ((state.deviceUi.paramCursor + delta) % count + count) % count;
    clearDeviceNotice();
    renderScreen();
    return;
  }

  if (!usesLoopProtectionMenu()) {
    const test = getTestById(state.selectedTest);
    const count = Array.isArray(test?.params) ? test.params.length : 0;
    if (count <= 0) {
      setDeviceNotice("Sin parámetros editables");
      renderScreen();
      return;
    }
    state.deviceUi.paramCursor = ((state.deviceUi.paramCursor + delta) % count + count) % count;
    clearDeviceNotice();
    renderScreen();
    return;
  }

  const keys = state.selectedTest === "line_impedance" ? MONITOR_MENU_KEYS_LINE : MONITOR_MENU_KEYS;
  const count = keys.length;
  if (count <= 0) return;
  state.deviceUi.paramCursor = ((state.deviceUi.paramCursor + delta) % count + count) % count;
  clearDeviceNotice();
  renderScreen();
}

function adjustMeasureMonitorValue(delta) {
  if (!usesLoopProtectionMenu()) {
    const selected = getMeasureMonitorSelectionKey();
    if (selected === "mode" && LOW_OHM_SUBMODE_ORDER.includes(String(state.selectedTest || ""))) {
      cycleLowOhmSubMode(delta);
      return;
    }
    adjustCurrentParamValue(delta);
    return;
  }
  const selected = getMeasureMonitorSelectionKey();
  if (selected === "mode") {
    cycleLoopSubMode(delta);
    return;
  }
  const params = getOrInitMonitorParams();
  if (selected === "loopType") {
    params.loopType = cycleOptionValue(MONITOR_TYPE_OPTIONS, params.loopType, delta);
  } else if (selected === "loopTime") {
    params.loopTime = Number(cycleOptionValue(MONITOR_TIME_OPTIONS, params.loopTime, delta));
  } else if (selected === "corr") {
    params.corr = Number(cycleOptionValue(MONITOR_CORR_OPTIONS, params.corr, delta));
  }
  clearDeviceNotice();
  renderParams();
  renderScreen();
}

function getPowerOnTestId() {
  const preferred = String(state.setup?.startFunction ?? "last");
  if (preferred === "last") {
    return state.selectedTest;
  }
  return ACTIVE_TESTS.some((test) => test.id === preferred) ? preferred : state.selectedTest;
}

function powerResetDevice() {
  const startTestId = getPowerOnTestId();
  const startIndex = Math.max(0, ACTIVE_TESTS.findIndex((test) => test.id === startTestId));
  clearBoardRecommendationState();
  state.selectedTest = ACTIVE_TESTS[startIndex]?.id || ACTIVE_TESTS[0].id;
  state.circuitScenario = getRecommendedScenarioForCurrentTest();
  state.selectedNode = null;
  state.connections = [];
  state.lastResult = null;
  state.history = [];
  state.deviceUi.functionCursor = startIndex;
  state.deviceUi.paramCursor = 0;
  state.deviceUi.setupCursor = 0;
  state.deviceUi.memoryCursor = 0;
  state.deviceUi.paramBackup = null;
  state.deviceUi.notice = "";
  resetBoardState();
  renderSelector();
  renderCircuitSelector();
  renderParams();
  drawBenchGuides();
  renderGuide();
  renderNodes();
  renderWires();
  renderActiveLeads();
  renderHistory();
  renderScreen();
  if (state.boardRecommendation.visible) {
    applyBoardRecommendation(true);
  }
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

  if (uiMode === "setup_menu") {
    if (mappedAction === "up-key") {
      moveSetupCursor(-1);
      return;
    }
    if (mappedAction === "down-key") {
      moveSetupCursor(1);
      return;
    }
    if (mappedAction === "left-key") {
      adjustSetupValue(-1);
      return;
    }
    if (mappedAction === "right-key" || mappedAction === "comp-key") {
      adjustSetupValue(1);
      return;
    }
    if (mappedAction === "r2-key" || mappedAction === "mem-key") {
      enterMemoryView();
      return;
    }
    if (mappedAction === "r3-key") {
      exitToMeasure();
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
  if (mappedAction === "up-key") {
    moveMeasureParamCursor(-1);
    return;
  }
  if (mappedAction === "down-key") {
    moveMeasureParamCursor(1);
    return;
  }
  if (mappedAction === "left-key") {
    const selected = getMeasureMonitorSelectionKey();
    if (usesRcdSubModeNavigation() && selected === "mode") {
      cycleRcdSubMode(-1);
      return;
    }
    adjustMeasureMonitorValue(-1);
    return;
  }
  if (mappedAction === "right-key") {
    const selected = getMeasureMonitorSelectionKey();
    if (usesRcdSubModeNavigation() && selected === "mode") {
      cycleRcdSubMode(1);
      return;
    }
    adjustMeasureMonitorValue(1);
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
  if (mappedAction === "fct-left-key") {
    cycleMeasurementMode(-1);
    return;
  }
  if (mappedAction === "fct-right-key" || mappedAction === "fct-key") {
    cycleMeasurementMode(1);
    return;
  }
  if (mappedAction === "r1-key") {
    enterSetupMenu();
    return;
  }
  if (mappedAction === "r3-key") {
    clearDeviceNotice();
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
    btn.addEventListener("click", (event) => {
      const rawAction = btn.getAttribute("data-action") || btn.getAttribute("data-hw-action");
      if (rawAction === "fct-key") {
        const rect = btn.getBoundingClientRect();
        const clickX = Number(event?.clientX);
        if (Number.isFinite(clickX) && rect.width > 0) {
          const relX = clickX - rect.left;
          if (relX < rect.width / 2) {
            handleMachineKeyAction("fct-left-key");
            return;
          }
          handleMachineKeyAction("fct-right-key");
          return;
        }
      }
      handleMachineKeyAction(rawAction);
    });
  });

  document.querySelectorAll(".board-switch[data-switch]").forEach((btn) => {
    btn.addEventListener("click", () => {
      toggleBoardSwitch(btn.getAttribute("data-switch"));
    });
  });
  document.querySelectorAll(".id-test-btn[data-id-test]").forEach((btn) => {
    btn.addEventListener("click", () => {
      triggerIdTestButton();
    });
  });
  document.querySelectorAll(".circuit-switch[data-circuit-switch]").forEach((btn) => {
    btn.addEventListener("click", () => {
      toggleCircuitSwitch(btn.getAttribute("data-circuit-switch"));
    });
  });
  if (refs.boardTrack) {
    refs.boardTrack.addEventListener("pointerdown", (event) => {
      const leadBtn = event.target.closest(".board-kps-terminal[data-kps-node]");
      if (!leadBtn) return;
      startBoardLeadDragCandidate(leadBtn.getAttribute("data-kps-node"), event);
      if (typeof refs.boardTrack.setPointerCapture === "function" && typeof event.pointerId === "number") {
        try {
          refs.boardTrack.setPointerCapture(event.pointerId);
        } catch (_error) {
          // Ignore capture errors on unsupported devices/browsers.
        }
      }
      if (event.cancelable) {
        event.preventDefault();
      }
    });
    refs.boardTrack.addEventListener("pointermove", (event) => {
      updateBoardLeadDrag(event);
    });
    refs.boardTrack.addEventListener("pointerup", (event) => {
      const completedByDrag = finishBoardLeadDrag(event);
      if (typeof refs.boardTrack.releasePointerCapture === "function" && typeof event.pointerId === "number") {
        try {
          refs.boardTrack.releasePointerCapture(event.pointerId);
        } catch (_error) {
          // Ignore release errors when pointer is not captured.
        }
      }
      if (completedByDrag && event.cancelable) {
        event.preventDefault();
      }
    });
    refs.boardTrack.addEventListener("pointercancel", (event) => {
      cancelBoardLeadDrag();
      if (typeof refs.boardTrack.releasePointerCapture === "function" && typeof event.pointerId === "number") {
        try {
          refs.boardTrack.releasePointerCapture(event.pointerId);
        } catch (_error) {
          // Ignore release errors when pointer is not captured.
        }
      }
    });
    window.addEventListener("pointermove", (event) => {
      updateBoardLeadDrag(event);
    });
    window.addEventListener("pointerup", (event) => {
      finishBoardLeadDrag(event);
    });
    window.addEventListener("pointercancel", () => {
      cancelBoardLeadDrag();
    });
    refs.boardTrack.addEventListener("click", (event) => {
      const recommendBtn = event.target.closest(".board-recommend-btn[data-board-recommend]");
      if (recommendBtn) {
        applyBoardRecommendation();
        return;
      }
      if (state.boardDragSuppressClick) {
        state.boardDragSuppressClick = false;
        return;
      }
      const leadBtn = event.target.closest(".board-kps-terminal[data-kps-node]");
      if (leadBtn) {
        selectBoardLead(leadBtn.getAttribute("data-kps-node"));
        return;
      }
      const targetBtn = event.target.closest(".board-target-node[data-target-node]");
      if (targetBtn) {
        connectBoardLeadToTarget(targetBtn.getAttribute("data-target-node"));
        return;
      }

      if (state.boardLeadSelected) {
        const nearTargetBtn = getClosestBoardTargetAtPoint(event.clientX, event.clientY, 26);
        if (nearTargetBtn) {
          connectBoardLeadToTarget(nearTargetBtn.getAttribute("data-target-node"));
        }
      }
    });
  }
  if (refs.boardClearConnectionsBtn) {
    refs.boardClearConnectionsBtn.addEventListener("click", clearBoardConnectionsForActiveSlide);
  }
  if (refs.boardUndoBtn) {
    refs.boardUndoBtn.addEventListener("click", undoBoardConnectionChange);
  }
  if (refs.boardRedoBtn) {
    refs.boardRedoBtn.addEventListener("click", redoBoardConnectionChange);
  }
  if (refs.connectionErrorCta) {
    refs.connectionErrorCta.addEventListener("click", jumpToBoardArea);
  }
  if (refs.insulationConfigTip) {
    refs.insulationConfigTip.addEventListener("click", () => {
      state.insulationConfigTipDismissed = true;
      renderInsulationConfigTip();
    });
  }
  if (refs.lineDistanceTip) {
    refs.lineDistanceTip.querySelectorAll("[data-line-distance]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const nextDistance = Number(btn.getAttribute("data-line-distance"));
        if (!LINE_DISTANCE_OPTIONS.includes(nextDistance)) return;
        state.params.line_impedance.circuit = "L-N";
        state.params.line_impedance.distance = nextDistance;
        renderScreen();
      });
    });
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
  applySpanishOutsideUi();
  applySpanishScreenTitles();
  if (refs.iecModal) {
    refs.iecModal.hidden = true;
  }
  initParams();
  clearCompCalibrationState();
  initBoardState();
  initCircuitSwitchState();
  initBoardConnectionsState();
  initBoardInteractiveConnectors();
  loadBoardUiState();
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
  focusDeviceAreaOnMobileStart();
  window.setInterval(updateClock, 1000);
}

bootstrap();




