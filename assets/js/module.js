/**
 * @license Apache-2.0
 * @copyright Julio Condor 2024
 */
"use strict";

// En el mismo orden que Date.getUTCDay(), que empieza en domingo
export const weekDayNames = [
  "Domingo",
  "Lunes",
  "Martes",
  "Miércoles",
  "Jueves",
  "Viernes",
  "Sábado",
];

export const monthNames = [
  "Ene",
  "Feb",
  "Mar",
  "Abr",
  "May",
  "Jun",
  "Jul",
  "Ago",
  "Sep",
  "Oct",
  "Nov",
  "Dic",
];

/**
 * Fecha con la hora local de la ciudad: hay que leerla con los métodos getUTC*
 * @param {number} dateUnix - Fecha Unix en segundos
 * @param {number} timezone - Diferencia con UTC en segundos
 * @returns {Date}
 */
export const toLocalDate = (dateUnix, timezone) =>
  new Date((dateUnix + timezone) * 1000);

/**
 * @param {number} dateUnix - Fecha Unix en segundos
 * @param {number} timezone - Diferencia con UTC en segundos
 * @returns {string} Por ejemplo, "Lunes 10, Ene"
 */
export const getDate = (dateUnix, timezone) => {
  const date = toLocalDate(dateUnix, timezone);
  return `${weekDayNames[date.getUTCDay()]} ${date.getUTCDate()}, ${
    monthNames[date.getUTCMonth()]
  }`;
};

/**
 * @param {number} timeUnix - Fecha Unix en segundos
 * @param {number} timezone - Diferencia con UTC en segundos
 * @returns {string} Por ejemplo, "06:05"
 */
export const getTime = (timeUnix, timezone) =>
  toLocalDate(timeUnix, timezone).toISOString().slice(11, 16);

/**
 * @param {number} mps - Metros por segundo
 * @returns {number} Kilómetros por hora
 */
export const mpsToKmh = (mps) => mps * 3.6;

/**
 * Agrupa el pronóstico de cada 3 horas en días completos de la ciudad
 * @param {Array} list - Lista de la API de pronóstico
 * @param {number} timezone - Diferencia con UTC en segundos
 * @param {number} nowUnix - Fecha Unix actual en segundos
 * @returns {Array} Días posteriores a hoy con su máxima, su mínima y el tiempo a mediodía
 */
export const groupByDay = (list, timezone, nowUnix) => {
  const today = toLocalDate(nowUnix, timezone).toISOString().slice(0, 10);
  const days = new Map();

  for (const item of list) {
    const date = toLocalDate(item.dt, timezone);
    const key = date.toISOString().slice(0, 10);
    if (key <= today) continue;
    if (!days.has(key)) days.set(key, { date, items: [] });
    days.get(key).items.push({ ...item, hour: date.getUTCHours() });
  }

  return (
    [...days.values()]
      // Sin datos de la tarde, la máxima del día sería falsa
      .filter(({ items }) => items.some(({ hour }) => hour >= 14))
      .map(({ date, items }) => {
        const midday = items.reduce((best, item) =>
          Math.abs(item.hour - 13) < Math.abs(best.hour - 13) ? item : best
        );
        return {
          date,
          max: Math.max(...items.map(({ main }) => main.temp_max)),
          min: Math.min(...items.map(({ main }) => main.temp_min)),
          weather: midday.weather[0],
        };
      })
  );
};

const htmlEntities = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

/**
 * Prepara un texto de la API para meterlo en el HTML
 * @param {string} text
 * @returns {string}
 */
export const escapeHtml = (text) =>
  String(text ?? "").replace(/[&<>"']/g, (char) => htmlEntities[char]);

export const aqiText = {
  1: {
    level: "Buena",
    message:
      "La calidad del aire es satisfactoria y la contaminación supone poco o ningún riesgo.",
  },
  2: {
    level: "Aceptable",
    message:
      "La calidad del aire es aceptable, aunque puede afectar a las pocas personas muy sensibles a la contaminación.",
  },
  3: {
    level: "Moderada",
    message:
      "Los grupos sensibles pueden notar efectos en su salud. No es probable que afecte al resto de la población.",
  },
  4: {
    level: "Mala",
    message:
      "Cualquier persona puede empezar a notar efectos en su salud, que serán más graves en los grupos sensibles.",
  },
  5: {
    level: "Muy mala",
    message:
      "Alerta sanitaria: es probable que toda la población se vea afectada.",
  },
};
