# Clima App

El tiempo de cualquier ciudad del mundo: estado actual, calidad del aire, próximas 24 horas y pronóstico de los días siguientes.

**[Ver la aplicación](https://clima-app-proyect.vercel.app/)**

![Clima App con el tiempo de Quito](./assets/images/captura.jpg)

## Qué hace

- Busca ciudades mientras escribes, o usa tu ubicación.
- Muestra todas las horas en el huso horario de la ciudad, no en el tuyo.
- Calcula la máxima y la mínima de cada día a partir del pronóstico de tres en tres horas.
- Avisa si no hay conexión o si la dirección no existe.

## Cómo está hecho

HTML, CSS y JavaScript con módulos nativos, sin dependencias ni compilación. Los datos son de la API de [OpenWeather](https://openweathermap.org/api).

| Archivo | Para qué sirve |
| --- | --- |
| `assets/js/route.js` | Lee la dirección y decide qué ciudad mostrar |
| `assets/js/api.js` | Pide los datos a OpenWeather |
| `assets/js/app.js` | Pinta la página y el buscador |
| `assets/js/module.js` | Fechas, unidades y textos |

## Probarlo en tu equipo

Los módulos necesitan un servidor local. Con Node.js instalado:

```bash
npx serve
```

## Licencia

[Apache 2.0](./LICENSE)
