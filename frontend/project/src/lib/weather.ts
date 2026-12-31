export interface GeoResult {
  name: string;
  country: string;
  latitude: number;
  longitude: number;
}

export interface WeatherReading {
  temperature: number;
  humidity: number;
}

export async function geocodeCity(city: string): Promise<GeoResult> {
  const res = await fetch(
    `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`
  );
  if (!res.ok) throw new Error('geocode failed');
  const data = await res.json();
  const hit = data?.results?.[0];
  if (!hit) throw new Error('not found');
  return {
    name: hit.name as string,
    country: hit.country as string,
    latitude: hit.latitude as number,
    longitude: hit.longitude as number,
  };
}

export async function fetchWeather(lat: number, lon: number): Promise<WeatherReading> {
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
    `&current=temperature_2m,relative_humidity_2m`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('weather failed');
  const data = await res.json();
  const c = data?.current;
  if (!c || typeof c.temperature_2m !== 'number' || typeof c.relative_humidity_2m !== 'number') {
    throw new Error('bad payload');
  }
  return { temperature: Math.round(c.temperature_2m), humidity: Math.round(c.relative_humidity_2m) };
}

export async function getLiveWeather(city: string): Promise<{ name: string } & WeatherReading> {
  const geo = await geocodeCity(city);
  const wx = await fetchWeather(geo.latitude, geo.longitude);
  return { name: geo.name, ...wx };
}
