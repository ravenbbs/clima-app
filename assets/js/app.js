/**
 * @license Apache-2.0
 * @copyright Julio Condor 2024
 */
"use strict";

import { fetchData, url } from "./api.js";
import * as module from "./module.js";

const { escapeHtml } = module;
const degrees = (temp) => `${Math.round(temp)}&deg;`;

/* ---------- Buscador ---------- */

const searchView = document.querySelector("[data-search-view]");
const searchField = document.querySelector("[data-search-field]");
const searchResult = document.querySelector("[data-search-result]");

for (const toggler of document.querySelectorAll("[data-search-toggler]")) {
  toggler.addEventListener("click", () => {
    if (searchView.classList.toggle("active")) searchField.focus();
  });
}

const searchDelay = 400;
let searchTimeout = null;
let lastSearch = 0;

const closeResults = () => {
  searchResult.classList.remove("active");
  searchResult.innerHTML = "";
};

const showMessage = (text) => {
  searchResult.classList.add("active");
  searchResult.innerHTML = `
    <ul class="view-list">
      <li class="view-item"><p class="label-1 item-subtitle">${text}</p></li>
    </ul>`;
};

const locationItem = ({ name, local_names, lat, lon, country, state }) => {
  const title = escapeHtml(local_names?.es ?? name);
  const place = escapeHtml([state, country].filter(Boolean).join(", "));

  return `
    <li class="view-item">
      <span class="m-icon" aria-hidden="true">location_on</span>
      <div>
        <p class="item-title">${title}</p>
        <p class="label-2 item-subtitle">${place}</p>
      </div>
      <a href="#/weather?lat=${lat}&lon=${lon}" class="item-link has-state" aria-label="Ver el tiempo en ${title}, ${place}"></a>
    </li>`;
};

const search = async (query) => {
  const id = ++lastSearch;

  try {
    const locations = await fetchData(url.geo(query));
    if (id !== lastSearch) return; // Ya hay una búsqueda más reciente

    if (!locations.length) {
      showMessage(`No hay resultados para «${escapeHtml(query)}»`);
    } else {
      searchResult.classList.add("active");
      searchResult.innerHTML = `
        <ul class="view-list">${locations.map(locationItem).join("")}</ul>`;
    }
  } catch {
    if (id !== lastSearch) return;
    showMessage("No se pudo buscar. Revisa tu conexión e inténtalo de nuevo.");
  }

  searchField.classList.remove("searching");
};

searchField.addEventListener("input", () => {
  clearTimeout(searchTimeout);
  lastSearch++;

  const query = searchField.value.trim();
  searchField.classList.toggle("searching", Boolean(query));

  if (query) searchTimeout = setTimeout(search, searchDelay, query);
  else closeResults();
});

searchResult.addEventListener("click", (event) => {
  if (!event.target.closest("a")) return;
  searchView.classList.remove("active");
  searchField.value = "";
  closeResults();
});

searchView.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  searchView.classList.remove("active");
  closeResults();
});

/* ---------- Estados de la página ---------- */

const container = document.querySelector("[data-container]");
const loading = document.querySelector("[data-loading]");
const errorContent = document.querySelector("[data-error-content]");
const errorTitle = document.querySelector("[data-error-title]");
const errorText = document.querySelector("[data-error-text]");
const currentLocationBtn = document.querySelector(
  "[data-current-location-btn]"
);

let lastUpdate = 0;

export const showLoading = () => {
  loading.style.display = "grid";
  container.style.overflowY = "hidden";
  container.scrollTop = 0;
  container.classList.remove("fade-in");
  errorContent.style.display = "none";
};

const hideLoading = () => {
  loading.style.display = "none";
  container.style.overflowY = "";
  container.classList.add("fade-in");
};

const showError = (title, text) => {
  lastUpdate++;
  hideLoading();
  errorTitle.textContent = title;
  errorText.textContent = text;
  errorContent.style.display = "flex";
};

export const error404 = () =>
  showError("404", "Esta página no existe. Vuelve al inicio para ver el tiempo.");

/* ---------- Secciones ---------- */

const currentWeatherSection = document.querySelector("[data-current-weather]");
const highlightSection = document.querySelector("[data-highlights]");
const hourlySection = document.querySelector("[data-hourly-forecast]");
const forecastSection = document.querySelector("[data-5-day-forecast]");

const weatherIcon = ({ icon, description }, size, lazy = false) => `
  <img
    src="./assets/images/weather_icons/${escapeHtml(icon)}.png"
    alt="${escapeHtml(description)}"
    title="${escapeHtml(description)}"
    width="${size}"
    height="${size}"
    ${lazy ? 'loading="lazy"' : ""}
    class="weather-icon"
  />`;

const renderCurrent = ({ weather, dt, main, timezone, name, sys }, place) => {
  const city = place?.local_names?.es ?? place?.name ?? name;
  const country = place?.country ?? sys.country;
  const location = [city, country].filter(Boolean).join(", ");

  currentWeatherSection.innerHTML = `
    <div class="card card-lg current-weather-card">
      <h2 class="title-2 card-title">Ahora</h2>
      <div class="weapper">
        <p class="heading">${degrees(main.temp)}<sup>C</sup></p>
        ${weatherIcon(weather[0], 64)}
      </div>
      <p class="body-3">${escapeHtml(weather[0].description)}</p>
      <ul class="meta-list">
        <li class="meta-item">
          <span class="m-icon" aria-hidden="true">calendar_today</span>
          <p class="title-3 meta-text">${module.getDate(dt, timezone)}</p>
        </li>
        <li class="meta-item">
          <span class="m-icon" aria-hidden="true">location_on</span>
          <p class="title-3 meta-text">${escapeHtml(location)}</p>
        </li>
      </ul>
    </div>`;

  document.title = `${Math.round(main.temp)}° en ${city || "tu zona"} | Clima App`;
};

const pollutant = (value, name, sub) => `
  <li class="card-item">
    <p class="title-1">${Math.round(value)}</p>
    <p class="label-1">${name} <sub>${sub}</sub></p>
  </li>`;

const airCard = (air) => {
  if (!air) {
    return `
      <div class="card card-sm highlight-card one">
        <h3 class="title-3">Calidad del aire</h3>
        <p class="body-3">Sin datos en esta zona.</p>
      </div>`;
  }

  const { aqi } = air.main;
  const { no2, o3, so2, pm2_5 } = air.components;
  const { level, message } = module.aqiText[aqi];

  return `
    <div class="card card-sm highlight-card one">
      <h3 class="title-3">Calidad del aire</h3>
      <div class="wrapper">
        <span class="m-icon" aria-hidden="true">air</span>
        <ul class="card-list" title="Concentración en µg/m³">
          ${pollutant(pm2_5, "PM", "2.5")}
          ${pollutant(so2, "SO", "2")}
          ${pollutant(no2, "NO", "2")}
          ${pollutant(o3, "O", "3")}
        </ul>
      </div>
      <span class="badge aqi-${aqi} label-1" title="${message}">${level}</span>
    </div>`;
};

const sunItem = (icon, label, time) => `
  <div class="card-item">
    <span class="m-icon" aria-hidden="true">${icon}</span>
    <div>
      <p class="label-1">${label}</p>
      <p class="title-1">${time}</p>
    </div>
  </div>`;

const highlight = (title, icon, value, unit) => `
  <div class="card card-sm highlight-card">
    <h3 class="title-3">${title}</h3>
    <div class="wrapper">
      <span class="m-icon" aria-hidden="true">${icon}</span>
      <p class="title-1">${value}${unit}</p>
    </div>
  </div>`;

const renderHighlights = ({ sys, main, visibility, timezone }, air) => {
  // En las zonas polares hay días sin amanecer ni atardecer
  const time = (unix) => (unix ? module.getTime(unix, timezone) : "--:--");
  const km =
    visibility === undefined
      ? "--"
      : (visibility / 1000).toLocaleString("es", { maximumFractionDigits: 1 });

  highlightSection.innerHTML = `
    <div class="card card-lg">
      <h2 class="title-2" id="highlights-label">Destacados de hoy</h2>
      <div class="highlight-list">
        ${airCard(air)}
        <div class="card card-sm highlight-card two">
          <h3 class="title-3">Amanecer y atardecer</h3>
          <div class="card-list">
            ${sunItem("clear_day", "Amanecer", time(sys.sunrise))}
            ${sunItem("clear_night", "Atardecer", time(sys.sunset))}
          </div>
        </div>
        ${highlight("Humedad", "humidity_percentage", main.humidity, "<sub>%</sub>")}
        ${highlight("Presión", "airwave", main.pressure, "<sub>hPa</sub>")}
        ${highlight("Visibilidad", "visibility", km, "<sub>km</sub>")}
        ${highlight("Sensación térmica", "thermostat", degrees(main.feels_like), "<sup>C</sup>")}
      </div>
    </div>`;
};

const renderHourly = ({ list, city: { timezone } }) => {
  const hours = list.slice(0, 8);

  const temperatures = hours.map(
    ({ dt, main, weather }) => `
      <li class="slider-item">
        <div class="card card-sm slider-card">
          <p class="body-3">${module.getTime(dt, timezone)}</p>
          ${weatherIcon(weather[0], 48, true)}
          <p class="body-3">${degrees(main.temp)}</p>
        </div>
      </li>`
  );

  const winds = hours.map(
    ({ dt, wind }) => `
      <li class="slider-item">
        <div class="card card-sm slider-card">
          <p class="body-3">${module.getTime(dt, timezone)}</p>
          <img
            src="./assets/images/weather_icons/direction.png"
            width="48"
            height="48"
            loading="lazy"
            alt="Dirección del viento"
            class="weather-icon"
            style="transform: rotate(${wind.deg - 180}deg)"
          />
          <p class="body-3">${Math.round(module.mpsToKmh(wind.speed))} km/h</p>
        </div>
      </li>`
  );

  hourlySection.innerHTML = `
    <h2 class="title-2">Próximas 24 horas</h2>
    <div class="slider-container">
      <ul class="slider-list">${temperatures.join("")}</ul>
      <ul class="slider-list">${winds.join("")}</ul>
    </div>`;
};

const renderForecast = ({ list, city: { timezone } }, nowUnix) => {
  const days = module.groupByDay(list, timezone, nowUnix).map(
    ({ date, max, min, weather }) => `
      <li class="card-item">
        <div class="icon-wrapper">
          ${weatherIcon({ ...weather, icon: weather.icon.replace("n", "d") }, 36)}
          <p class="title-2" title="Máxima y mínima">
            ${degrees(max)} <small class="min-temp">${degrees(min)}</small>
          </p>
        </div>
        <p class="label-1">${date.getUTCDate()} ${module.monthNames[date.getUTCMonth()]}</p>
        <p class="label-1">${module.weekDayNames[date.getUTCDay()]}</p>
      </li>`
  );

  forecastSection.innerHTML = `
    <h2 class="title-2" id="forecast-label">Próximos días</h2>
    <div class="card card-lg forecast-card">
      <ul>${days.join("")}</ul>
    </div>`;
};

/**
 * Pide el tiempo de unas coordenadas y pinta toda la página
 * @param {number} lat - Latitud
 * @param {number} lon - Longitud
 */
export const updateWeather = async (lat, lon) => {
  const id = ++lastUpdate;
  showLoading();

  currentLocationBtn.toggleAttribute(
    "disabled",
    window.location.hash === "#/current-location"
  );

  // La calidad del aire y el nombre de la ciudad son un extra: si fallan, se sigue
  const optional = (request) => request.catch(() => null);

  try {
    const [weather, forecast, air, places] = await Promise.all([
      fetchData(url.currentWeather(lat, lon)),
      fetchData(url.forecast(lat, lon)),
      optional(fetchData(url.airPollution(lat, lon))),
      optional(fetchData(url.reverseGeo(lat, lon))),
    ]);
    if (id !== lastUpdate) return; // Ya se eligió otra ciudad

    renderCurrent(weather, places?.[0]);
    renderHighlights(weather, air?.list?.[0]);
    renderHourly(forecast);
    renderForecast(forecast, weather.dt);
    hideLoading();
  } catch (error) {
    if (id !== lastUpdate) return;
    console.error(error);
    showError(
      "Sin datos",
      "No se pudo cargar el tiempo. Revisa tu conexión e inténtalo de nuevo."
    );
  }
};
