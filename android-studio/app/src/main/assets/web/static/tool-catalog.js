(function () {
  "use strict";

  var catalogData = {
  "sections": [
    {
      "id": "calculos-principales",
      "kicker": "Calculo",
      "title": "Calculos principales",
      "description": "Calculos y comprobaciones que suelen abrirse primero para dimensionar, proteger y validar un circuito.",
      "tools": [
        "ExamenesTeorica",
        "Protecciones",
        "Seccion",
        "Fusible",
        "Cortocircuito",
        "PuestaTierra",
        "BT10"
      ]
    },
    {
      "id": "apoyo-y-practica",
      "kicker": "Apoyo",
      "title": "Apoyo y practica",
      "description": "Fundamentos, consumo, ejercicios y simulador para repasar conceptos o acompañar el calculo principal.",
      "tools": [
        "Intensidad",
        "Ohm",
        "Neutro",
        "Consumo",
        "KPS6010"
      ]
    }
  ],
  "tools": [
    {
      "id": "Protecciones",
      "path": "/Protecciones",
      "template": "Protecciones.html",
      "title": "Magnetotermico + diferencial",
      "mode": "Decision rapida",
      "cardMeta": "ITC-BT-22 - Proteccion",
      "quickMeta": "Decision rapida - ITC-BT-22",
      "description": "Seleccion orientativa de calibre, curva, poder de corte y diferencial segun Ib, Iz, Ik y esquema TT/TN.",
      "cta": "Abrir"
    },
    {
      "id": "Seccion",
      "path": "/Seccion",
      "template": "Seccion.html",
      "title": "Seccion y Caida de Tension",
      "mode": "Dimensionado",
      "cardMeta": "ITC-BT-19",
      "quickMeta": "Dimensionado - ITC-BT-19",
      "description": "Calculo de la seccion del conductor y la caida de tension para contrastar la solucion del circuito.",
      "cta": "Abrir"
    },
    {
      "id": "Fusible",
      "path": "/Fusible",
      "template": "Fusible.html",
      "title": "Fusible",
      "mode": "Seleccion comercial",
      "cardMeta": "ITC-BT-22",
      "quickMeta": "Seleccion comercial - ITC-BT-22",
      "description": "Seleccion de fusible comercial a partir de Ib e Iz con apoyo de tablas de referencia.",
      "cta": "Abrir"
    },
    {
      "id": "Cortocircuito",
      "path": "/Cortocircuito",
      "template": "Cortocircuito.html",
      "title": "Cortocircuito",
      "mode": "Verificacion",
      "cardMeta": "ITC-BT-22",
      "quickMeta": "Verificacion - ITC-BT-22",
      "description": "Calculo de corrientes de cortocircuito para comprobar capacidad de corte y condiciones de fallo.",
      "cta": "Abrir"
    },
    {
      "id": "PuestaTierra",
      "path": "/PuestaTierra",
      "template": "PuestaTierra.html",
      "title": "Puestas a Tierra",
      "mode": "Comprobacion",
      "cardMeta": "Guia-BT-26 - Tabla A",
      "quickMeta": "Comprobacion - Guia-BT-26",
      "description": "Dimensionado orientativo del numero de picas segun terreno, longitud enterrada y pararrayos.",
      "cta": "Abrir"
    },
    {
      "id": "ExamenesTeorica",
      "path": "/ExamenesTeorica",
      "template": "ExamenesTeorica.html",
      "title": "Examenes Teorica REBT",
      "mode": "Test teorico",
      "cardMeta": "REBT - Teoria",
      "quickMeta": "Test teorico - REBT",
      "description": "Acceso a examenes teoricos del REBT para repasar normativa, conceptos y preguntas tipo test.",
      "cta": "Abrir"
    },
    {
      "id": "Intensidad",
      "path": "/Intensidad",
      "template": "Intensidad.html",
      "title": "Intensidad y Potencia",
      "mode": "Fundamento",
      "cardMeta": "REBT - Calculo base",
      "quickMeta": "Fundamento - Calculo base",
      "description": "Calculo de intensidad y potencia como base para entender los modulos de dimensionado.",
      "cta": "Abrir"
    },
    {
      "id": "Ohm",
      "path": "/Ohm",
      "template": "Ohm.html",
      "title": "Ley de Ohm",
      "mode": "Fundamento",
      "cardMeta": "REBT - Calculo base",
      "quickMeta": "Fundamento - Calculo base",
      "description": "Calculo de tension, intensidad y resistencia con U = I x R para afianzar relaciones electricas basicas.",
      "cta": "Abrir"
    },
    {
      "id": "Neutro",
      "path": "/Neutro",
      "template": "Neutro.html",
      "title": "Intensidad del Neutro",
      "mode": "Concepto avanzado",
      "cardMeta": "REBT - Trifasica",
      "quickMeta": "Concepto avanzado - Trifasica",
      "description": "Calculo vectorial de la corriente en el conductor neutro para practicar desequilibrios en trifasica.",
      "cta": "Abrir"
    },
    {
      "id": "BT10",
      "path": "/BT10",
      "template": "BT10.html",
      "title": "Prevision de cargas",
      "mode": "Calculo completo",
      "cardMeta": "ITC-BT-10",
      "quickMeta": "Calculo completo - ITC-BT-10",
      "description": "Prevision de carga de viviendas, locales, servicios generales y vehiculos electricos con resumen global.",
      "cta": "Abrir"
    },
    {
      "id": "Consumo",
      "path": "/Consumo",
      "template": "Consumo.html",
      "title": "Consumo Energetico",
      "mode": "Apoyo",
      "cardMeta": "REBT - Apoyo",
      "quickMeta": "Apoyo - Energia",
      "description": "Calculo de consumo energetico para traducir potencias y tiempos a coste y energia.",
      "cta": "Abrir"
    },
    {
      "id": "KPS6010",
      "path": "/KPS6010",
      "template": "KPS6010.html",
      "title": "Comprobador Multifuncion",
      "mode": "Practica guiada",
      "cardMeta": "Simulador - Ensayo BT",
      "quickMeta": "Simulador - Ensayo BT",
      "description": "Simulador interactivo de pruebas, conexionado y lectura de resultados para entrenamiento practico.",
      "cta": "Abrir"
    }
  ]
};
  var sections = Array.isArray(catalogData.sections) ? catalogData.sections : [];
  var toolList = Array.isArray(catalogData.tools) ? catalogData.tools : [];
  var tools = toolList.reduce(function (acc, tool) {
    acc[tool.id] = tool;
    return acc;
  }, {});

  function hasOwn(object, key) {
    return Object.prototype.hasOwnProperty.call(object, key);
  }

  function isOfflinePage() {
    var path = window.location.pathname || "";
    return /\.html$/i.test(path) || path.indexOf("/android_asset/") !== -1 || path.indexOf("/assets/web/") !== -1;
  }

  function getTool(toolId) {
    return hasOwn(tools, toolId) ? tools[toolId] : null;
  }

  function getToolHref(toolId) {
    var tool = getTool(toolId);
    if (!tool) return "#";
    return isOfflinePage() ? tool.template : tool.path;
  }

  function getSectionTools(sectionId) {
    var section = null;
    for (var index = 0; index < sections.length; index += 1) {
      if (sections[index].id === sectionId) {
        section = sections[index];
        break;
      }
    }
    if (!section) return [];
    return section.tools.map(function (toolId) {
      return getTool(toolId);
    }).filter(Boolean);
  }

  window.REBT_TOOL_CATALOG = {
    sections: sections,
    tools: tools,
    getTool: getTool,
    getToolHref: getToolHref,
    getSectionTools: getSectionTools
  };
})();
