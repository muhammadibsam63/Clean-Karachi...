import { db } from "./db.js";
import { M } from "./models.js";
import { KARACHI } from "./constants.js";

let cache = { at: 0, data: null };
export async function getEnvironment() {
  if (cache.data && Date.now() - cache.at < 15 * 60000) return cache.data;
  const { lat, lng } = KARACHI;
  try {
    const [wRes, aRes] = await Promise.all([
      fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&hourly=temperature_2m&timezone=Asia%2FKarachi&forecast_days=2`, { signal: AbortSignal.timeout(8000) }),
      fetch(`https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lng}&current=pm2_5,pm10,us_aqi,european_aqi&hourly=pm2_5,us_aqi&timezone=Asia%2FKarachi&forecast_days=2`, { signal: AbortSignal.timeout(8000) }),
    ]);
    if (!wRes.ok && !aRes.ok) throw new Error("Provider unavailable");
    const w = wRes.ok ? await wRes.json() : null;
    const a = aRes.ok ? await aRes.json() : null;
    // Weather fallback: MET Norway (free, no key) when Open-Meteo weather is rate-limited.
    let met = null; let metHourly = [];
    if (!w?.current) {
      try {
        const mRes = await fetch(`https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=${lat}&lon=${lng}`, { headers: { "user-agent": "CleanKarachi/1.0 (muhammadibsam63@gmail.com)" }, signal: AbortSignal.timeout(8000) });
        if (mRes.ok) { const ts = (await mRes.json())?.properties?.timeseries || []; met = ts[0]?.data?.instant?.details; metHourly = ts.slice(0, 24).map((t) => ({ time: t.time.slice(11, 16), temperature: t.data?.instant?.details?.air_temperature ?? null })); }
      } catch {}
    }
    const data = {
      available: true, source: met ? "Open-Meteo air quality + MET Norway weather" : "Open-Meteo (weather + air quality)", area: "Karachi", updatedAt: new Date().toISOString(),
      temperature: w?.current?.temperature_2m ?? met?.air_temperature ?? null, humidity: w?.current?.relative_humidity_2m ?? met?.relative_humidity ?? null,
      windSpeed: w?.current?.wind_speed_10m ?? (met?.wind_speed != null ? Math.round(met.wind_speed * 3.6 * 10) / 10 : null), weatherCode: w?.current?.weather_code ?? null,
      pm25: a?.current?.pm2_5 ?? null, pm10: a?.current?.pm10 ?? null, usAqi: a?.current?.us_aqi ?? null, europeanAqi: a?.current?.european_aqi ?? null,
      hourlyTemp: w?.hourly?.time ? w.hourly.time.slice(0, 24).map((t, i) => ({ time: t.slice(11, 16), temperature: w.hourly.temperature_2m[i] })) : metHourly,
      hourlyAqi: (a?.hourly?.time || []).slice(0, 24).map((t, i) => ({ time: t.slice(11, 16), pm25: a.hourly.pm2_5?.[i] ?? null, usAqi: a.hourly.us_aqi?.[i] ?? null })),
    };
    cache = { at: Date.now(), data };
    try { await db(); await M.EnvironmentalReading.create({ source: data.source, temperature: data.temperature, humidity: data.humidity, windSpeed: data.windSpeed, weatherCode: data.weatherCode, pm25: data.pm25, pm10: data.pm10, usAqi: data.usAqi, europeanAqi: data.europeanAqi, measuredAt: new Date() }); } catch {}
    return data;
  } catch {
    return { available: false, source: "Open-Meteo", area: "Karachi", updatedAt: new Date().toISOString(), message: "Live environmental data is currently unavailable from the provider. No values are shown rather than invented ones." };
  }
}
export const aqiLabel = (aqi) => aqi == null ? "Unavailable" : aqi <= 50 ? "Good" : aqi <= 100 ? "Moderate" : aqi <= 150 ? "Unhealthy for Sensitive Groups" : aqi <= 200 ? "Unhealthy" : aqi <= 300 ? "Very Unhealthy" : "Hazardous";
export const weatherLabel = (c) => ({ 0: "Clear sky", 1: "Mainly clear", 2: "Partly cloudy", 3: "Overcast", 45: "Fog", 48: "Fog", 51: "Light drizzle", 61: "Light rain", 63: "Rain", 65: "Heavy rain", 80: "Rain showers", 95: "Thunderstorm" }[c] || "Conditions reported by provider");
