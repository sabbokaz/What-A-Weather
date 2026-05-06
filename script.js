const form = document.querySelector("#weather-form");
const input = document.querySelector("#location-input");
const button = form.querySelector("button");
const statusMessage = document.querySelector("#status-message");
const weatherCard = document.querySelector("#weather-card");

const fields = {
  observedTime: document.querySelector("#observed-time"),
  temperature: document.querySelector("#temperature"),
  weatherSummary: document.querySelector("#weather-summary"),
  feelsLike: document.querySelector("#feels-like"),
  precipitation: document.querySelector("#precipitation"),
  wind: document.querySelector("#wind"),
  humidity: document.querySelector("#humidity"),
  locationName: document.querySelector("#location-name"),
};

const weatherCodes = {
  0: "Clear sky",
  1: "Mainly clear",
  2: "Partly cloudy",
  3: "Overcast",
  45: "Fog",
  48: "Rime fog",
  51: "Light drizzle",
  53: "Drizzle",
  55: "Heavy drizzle",
  56: "Freezing drizzle",
  57: "Freezing drizzle",
  61: "Light rain",
  63: "Rain",
  65: "Heavy rain",
  66: "Freezing rain",
  67: "Freezing rain",
  71: "Light snow",
  73: "Snow",
  75: "Heavy snow",
  77: "Snow grains",
  80: "Light showers",
  81: "Showers",
  82: "Heavy showers",
  85: "Snow showers",
  86: "Heavy snow showers",
  95: "Thunderstorm",
  96: "Thunderstorm with hail",
  99: "Thunderstorm with hail",
};

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const query = input.value.trim();
  if (!query) {
    showError("Please enter a city name or ZIP code.");
    return;
  }

  setLoading(true);

  try {
    const location = await getLocation(query);
    const weather = await getWeather(location.latitude, location.longitude);
    showWeather(location, weather);
  } catch (error) {
    showError(error.message || "Something went wrong. Please try again.");
  } finally {
    setLoading(false);
  }
});

async function getLocation(query) {
  const params = new URLSearchParams({
    name: query,
    count: "1",
    language: "en",
    format: "json",
  });

  const response = await fetch(`https://geocoding-api.open-meteo.com/v1/search?${params}`);

  if (!response.ok) {
    throw new Error("Could not search for that location.");
  }

  const data = await response.json();

  if (!data.results || data.results.length === 0) {
    throw new Error("City or ZIP code not found. Please try another search.");
  }

  return data.results[0];
}

async function getWeather(latitude, longitude) {
  const params = new URLSearchParams({
    latitude,
    longitude,
    current: [
      "temperature_2m",
      "relative_humidity_2m",
      "apparent_temperature",
      "precipitation",
      "weather_code",
      "wind_speed_10m",
    ].join(","),
    temperature_unit: "fahrenheit",
    wind_speed_unit: "mph",
    precipitation_unit: "inch",
    timezone: "auto",
  });

  const response = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`);

  if (!response.ok) {
    throw new Error("Could not fetch the current weather.");
  }

  const data = await response.json();

  if (!data.current) {
    throw new Error("Weather data is unavailable for that location.");
  }

  return data.current;
}

function showWeather(location, weather) {
  const placeName = formatLocation(location);
  const observedTime = new Date(weather.time).toLocaleString([], {
    dateStyle: "medium",
    timeStyle: "short",
  });

  fields.observedTime.textContent = observedTime;
  fields.temperature.textContent = `${Math.round(weather.temperature_2m)}\u00b0F`;
  fields.weatherSummary.textContent = weatherCodes[weather.weather_code] || "Current weather";
  fields.feelsLike.textContent = `${Math.round(weather.apparent_temperature)}\u00b0F`;
  fields.precipitation.textContent = `${weather.precipitation} in`;
  fields.wind.textContent = `${Math.round(weather.wind_speed_10m)} mph`;
  fields.humidity.textContent = `${weather.relative_humidity_2m}%`;
  fields.locationName.textContent = placeName;

  statusMessage.textContent = "";
  statusMessage.classList.remove("error");
  weatherCard.classList.remove("hidden");
}

function formatLocation(location) {
  return [location.name, location.admin1, location.country]
    .filter(Boolean)
    .join(", ");
}

function setLoading(isLoading) {
  button.disabled = isLoading;

  if (isLoading) {
    statusMessage.textContent = "Loading weather...";
    statusMessage.classList.remove("error");
    weatherCard.classList.add("hidden");
  }
}

function showError(message) {
  statusMessage.textContent = message;
  statusMessage.classList.add("error");
  weatherCard.classList.add("hidden");
}
