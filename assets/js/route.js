/**
 * @license Apache-2.0
 * @copyright Julio Condor 2024
 */
"use strict";

import { updateWeather, showLoading, error404 } from "./app.js";

const defaultLocation = "#/weather?lat=-0.22985&lon=-78.52495"; // Quito

const goToDefault = () => window.location.replace(defaultLocation);

const currentLocation = () => {
  if (!navigator.geolocation) return goToDefault();

  showLoading();
  navigator.geolocation.getCurrentPosition(
    ({ coords }) => {
      // La respuesta puede tardar: si ya se eligió otra ciudad, se descarta
      if (window.location.hash !== "#/current-location") return;
      updateWeather(coords.latitude, coords.longitude);
    },
    goToDefault,
    { timeout: 10000, maximumAge: 600000 }
  );
};

/**
 * @param {string} query - Coordenadas, por ejemplo "lat=40.4&lon=-3.7"
 */
const searchedLocation = (query) => {
  const params = new URLSearchParams(query);
  const lat = parseFloat(params.get("lat"));
  const lon = parseFloat(params.get("lon"));

  if (Math.abs(lat) <= 90 && Math.abs(lon) <= 180) updateWeather(lat, lon);
  else error404();
};

const routes = new Map([
  ["/current-location", currentLocation],
  ["/weather", searchedLocation],
]);

const checkHash = () => {
  const [route, query] = window.location.hash.slice(1).split("?");

  if (!route) window.location.replace("#/current-location");
  else if (routes.has(route)) routes.get(route)(query);
  else error404();
};

window.addEventListener("hashchange", checkHash);

// Pulsar un enlace a la ciudad que ya está abierta la vuelve a cargar
document.addEventListener("click", (event) => {
  const link = event.target.closest('a[href^="#/"]');
  if (link?.getAttribute("href") === window.location.hash) checkHash();
});

checkHash();
