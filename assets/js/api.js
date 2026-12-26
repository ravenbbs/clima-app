/**
 * @license Apache-2.0
 * @copyright Julio Condor 2024
 */
"use strict";

const api_key = "f4e5f9e3aee33c5cde90b9393c148413";

/**
 * Pide datos a la API y falla si la respuesta no es correcta
 * @param {string} URL - URL de la API
 * @returns {Promise<any>}
 */
export const fetchData = async (URL) => {
  const response = await fetch(`${URL}&appid=${api_key}`);
  if (!response.ok) throw new Error(`La API respondió ${response.status}`);
  return response.json();
};

const base = "https://api.openweathermap.org";

export const url = {
  currentWeather: (lat, lon) =>
    `${base}/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&lang=es`,
  forecast: (lat, lon) =>
    `${base}/data/2.5/forecast?lat=${lat}&lon=${lon}&units=metric&lang=es`,
  airPollution: (lat, lon) =>
    `${base}/data/2.5/air_pollution?lat=${lat}&lon=${lon}`,
  reverseGeo: (lat, lon) =>
    `${base}/geo/1.0/reverse?lat=${lat}&lon=${lon}&limit=1`,
  /**
   * @param {string} query - Búsqueda, por ejemplo "Madrid" o "Nueva York"
   */
  geo: (query) =>
    `${base}/geo/1.0/direct?q=${encodeURIComponent(query)}&limit=5`,
};
