// Weather code to text / icon mapping for Open-Meteo WMO Weather interpretation codes
export function getWeatherDetails(code, isDay = 1) {
  switch (code) {
    case 0:
      return {
        condition: isDay ? "Clear Sky" : "Clear Night",
        type: "clear",
        icon: isDay ? "sun" : "moon"
      };
    case 1:
      return {
        condition: isDay ? "Mainly Clear" : "Mostly Clear",
        type: "mostly_clear",
        icon: isDay ? "sun" : "moon"
      };
    case 2:
      return {
        condition: "Partly Cloudy",
        type: "partly_cloudy",
        icon: isDay ? "partly_cloudy_day" : "partly_cloudy_night"
      };
    case 3:
      return {
        condition: "Overcast",
        type: "cloudy",
        icon: "cloud"
      };
    case 45:
    case 48:
      return {
        condition: "Foggy",
        type: "fog",
        icon: "fog"
      };
    case 51:
    case 53:
    case 55:
      return {
        condition: "Drizzle",
        type: "drizzle",
        icon: "drizzle"
      };
    case 56:
    case 57:
      return {
        condition: "Freezing Drizzle",
        type: "drizzle",
        icon: "drizzle"
      };
    case 61:
    case 63:
    case 65:
      return {
        condition: "Rain",
        type: "rain",
        icon: "rain"
      };
    case 66:
    case 67:
      return {
        condition: "Freezing Rain",
        type: "rain",
        icon: "rain"
      };
    case 71:
    case 73:
    case 75:
    case 77:
      return {
        condition: "Snow",
        type: "snow",
        icon: "snow"
      };
    case 80:
    case 81:
    case 82:
      return {
        condition: "Rain Showers",
        type: "rain",
        icon: "rain"
      };
    case 85:
    case 86:
      return {
        condition: "Snow Showers",
        type: "snow",
        icon: "snow"
      };
    case 95:
    case 96:
    case 99:
      return {
        condition: "Thunderstorm",
        type: "thunderstorm",
        icon: "thunderstorm"
      };
    default:
      return {
        condition: isDay ? "Sunny" : "Clear",
        type: "clear",
        icon: isDay ? "sun" : "moon"
      };
  }
}

// Fixed demo data. This file makes no network or geolocation requests.
const CHENNAI = Object.freeze({
  city: "Chennai",
  temp: 31,
  high: 33,
  low: 26,
  condition: "Partly Cloudy",
  weatherCode: 2,
  isDay: 1,
  hourly: [{"time":"NOW","temp":31,"weatherCode":2,"isDay":1},{"time":"1 PM","temp":32,"weatherCode":2,"isDay":1},{"time":"2 PM","temp":32,"weatherCode":1,"isDay":1},{"time":"3 PM","temp":33,"weatherCode":1,"isDay":1},{"time":"4 PM","temp":32,"weatherCode":2,"isDay":1},{"time":"5 PM","temp":30,"weatherCode":3,"isDay":1}],
  isUserLocation: false,
});

export function useLiveWeather() {
  return CHENNAI;
}
