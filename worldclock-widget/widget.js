// World clock: every 5 minutes another major city, with its time, date, how far ahead or behind it is, and its weather now.
// A clock face: one picture a minute, so each picture is a few texts and an icon. The ground is the sky of that city: day, dusk or night.
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o });
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };

const CITIES = [["New York", "United States", "America/New_York", 40.71, -74.01], ["London", "United Kingdom", "Europe/London", 51.51, -0.13], ["Tokyo", "Japan", "Asia/Tokyo", 35.68, 139.69], ["Sydney", "Australia", "Australia/Sydney", -33.87, 151.21],
  ["Paris", "France", "Europe/Paris", 48.86, 2.35], ["Dubai", "United Arab Emirates", "Asia/Dubai", 25.2, 55.27], ["Singapore", "Singapore", "Asia/Singapore", 1.35, 103.82], ["Los Angeles", "United States", "America/Los_Angeles", 34.05, -118.24],
  ["Hong Kong", "China", "Asia/Hong_Kong", 22.32, 114.17], ["Berlin", "Germany", "Europe/Berlin", 52.52, 13.41], ["Mumbai", "India", "Asia/Kolkata", 19.08, 72.88], ["São Paulo", "Brazil", "America/Sao_Paulo", -23.55, -46.63],
  ["Chicago", "United States", "America/Chicago", 41.88, -87.63], ["Shanghai", "China", "Asia/Shanghai", 31.23, 121.47], ["Istanbul", "Türkiye", "Europe/Istanbul", 41.01, 28.98], ["Mexico City", "Mexico", "America/Mexico_City", 19.43, -99.13],
  ["Seoul", "South Korea", "Asia/Seoul", 37.57, 126.98], ["Madrid", "Spain", "Europe/Madrid", 40.42, -3.7], ["Toronto", "Canada", "America/Toronto", 43.65, -79.38], ["Cairo", "Egypt", "Africa/Cairo", 30.04, 31.24],
  ["Bangkok", "Thailand", "Asia/Bangkok", 13.76, 100.5], ["Rome", "Italy", "Europe/Rome", 41.9, 12.5], ["Johannesburg", "South Africa", "Africa/Johannesburg", -26.2, 28.05], ["Moscow", "Russia", "Europe/Moscow", 55.76, 37.62],
  ["Buenos Aires", "Argentina", "America/Argentina/Buenos_Aires", -34.6, -58.38], ["Prague", "Czechia", "Europe/Prague", 50.09, 14.42]].map(([name, country, zone, lat, lon]) => ({ name, country, zone, lat, lon }));
const TURN = 5 * 60000;   // each city stays this long
const cityAt = now => Math.floor(now / TURN) % CITIES.length;

const P = (light, dark) => ({ light, dark }), LEFT = { maxWidth: "infinity", frameAlign: "leading" }, INK = "#FFFFFF", SOFT = "#FFFFFFD0", SUN = "#FFD15C";
const SKIES = { day: P("#1769D2", "#0E3566"), dusk: P("#B3461F", "#6B2A12"), night: P("#1D2870", "#121A4A") };
const word = c => (c === 0 ? "Clear" : c === 1 ? "Mostly clear" : c === 2 ? "Partly cloudy" : c === 3 ? "Overcast" : c <= 48 ? "Fog" : c <= 57 ? "Drizzle" : c <= 67 ? "Rain" : c <= 77 ? "Snow" : c <= 82 ? "Showers" : c <= 86 ? "Snow showers" : "Thunderstorm");
const iconOf = (c, day) => (c === 0 ? (day ? "sun" : "moon") : c <= 2 ? (day ? "cloud-sun" : "cloud-moon") : c === 3 ? "cloud" : c <= 48 ? "cloud-fog" : c <= 67 || (c >= 80 && c <= 82) ? "cloud-rain" : c <= 86 ? "cloud-snow" : "cloud-lightning");
const deg = (v, unit) => (unit === "fahrenheit" ? Math.round(v * 9 / 5 + 32) + "°F" : Math.round(v) + "°C");
const aheadShort = (ctx, zone) => { const diff = (zoneOffset(ctx.now, zone) - zoneOffset(ctx.now, ctx.timeZone)) / 60, n = Math.abs(diff) % 1 ? Math.abs(diff).toFixed(1) : String(Math.abs(diff)); return diff === 0 ? "your time" : diff > 0 ? n + " h ahead" : n + " h behind"; };
// a dial with 12 marks and two hands, in one Path (coordinates 0..1), so a picture stays small
const dialPath = (hour, minute) => { const R = 0.47, pt = (ang, r) => [+(0.5 + r * Math.sin(ang)).toFixed(3), +(0.5 - r * Math.cos(ang)).toFixed(3)];
  const d = [["M", 0.5 + R, 0.5], ["A", 0.5, 0.5, R, 0, 180], ["A", 0.5, 0.5, R, 180, 360]];
  for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; d.push(["M", ...pt(a, R)], ["L", ...pt(a, R - (k % 3 ? 0.05 : 0.09))]); }
  const ha = ((hour % 12) + minute / 60) * Math.PI / 6, ma = minute * Math.PI / 30;
  d.push(["M", ...pt(ha + Math.PI, 0.05)], ["L", ...pt(ha, R * 0.52)], ["M", ...pt(ma + Math.PI, 0.05)], ["L", ...pt(ma, R * 0.8)]);
  return d; };
const hourIn = (now, zone) => +formatOf("en-US", { timeZone: zone, hourCycle: "h23", hour: "numeric" }).format(new Date(now)) % 24;
const zoneOffset = (now, zone) => { const p = {}; for (const { type, value } of formatOf("en-US", { timeZone: zone, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric" }).formatToParts(new Date(now))) p[type] = +value; return (Date.UTC(p.year, p.month - 1, p.day, p.hour % 24, p.minute) - Math.floor(now / 60000) * 60000) / 60000; };
const timeIn = (ctx, zone, now = ctx.now) => formatOf(ctx.locale, { timeZone: zone, hour: "numeric", minute: "2-digit", ...(ctx.units.hours === 24 ? { hourCycle: "h23" } : ctx.units.hours === 12 ? { hourCycle: "h12" } : {}) }).format(new Date(now));

widget = {
  layout: 2,
  initialState: { w: null },
  refreshMinutes: 15,
  async load(ctx) {
    const r = await fetch("https://api.open-meteo.com/v1/forecast?latitude=" + CITIES.map(c => c.lat).join(",") + "&longitude=" + CITIES.map(c => c.lon).join(",") + "&current=temperature_2m,weather_code,is_day&timeformat=unixtime");
    if (!r.ok) throw new Error("HTTP " + r.status + " for the weather of the cities: " + (await r.text()).slice(0, 200));
    const list = await r.json();
    if (!Array.isArray(list) || list.length !== CITIES.length) throw new Error("bad shape from the weather of the cities");
    ctx.state.w = list.map(d => ({ temp: d?.current?.temperature_2m ?? null, code: d?.current?.weather_code ?? null, day: d?.current?.is_day === 1 }));
  },
  actions: {},
  timeline(ctx) { const m = Math.floor(ctx.now / 60000) * 60000; return Array.from({ length: 60 }, (_, i) => ({ at: m + (i + 1) * 60000 + 500, state: {} })); },
  extraWide: ctx => widget.render(ctx),
  render(ctx) {
    const f = ctx.family, W = ctx.width - 40, H = ctx.height - 40, i = cityAt(ctx.now), city = CITIES[i], w = ctx.state.w?.[i] ?? null, hour = hourIn(ctx.now, city.zone), unit = ctx.units.temperature;
    const minute = +formatOf("en-US", { timeZone: city.zone, minute: "numeric" }).format(new Date(ctx.now));
    const day = w ? w.day : hour >= 6 && hour < 18, sky = !day ? "night" : hour >= 17 || hour < 8 ? "dusk" : "day";
    const { t, second, root } = system({ ground: SKIES[sky], ink: INK, gray: SOFT, accent: SUN });
    const time = timeIn(ctx, city.zone), date = formatOf(ctx.locale, { timeZone: city.zone, weekday: "short", month: "short", day: "numeric" }).format(new Date(ctx.now));
    const have = w && w.code !== null, wordNow = have ? word(w.code) : "Weather soon", temp = have && w.temp !== null ? deg(w.temp, unit) : "";
    const icon = font => Icon(have ? iconOf(w.code, day) : day ? "sun" : "moon", { font, style: "fill", color: SUN, label: wordNow });
    const clock = (font, o = {}) => t(time, font, "bold", { accentable: true, minScale: 0.7, contentTransition: "numericText", ...o });
    const dial = (d, o = {}) => Path({ d: dialPath(hour, minute), width: d, height: d, ...o, stroke: SOFT, lineWidth: 3, lineCap: "round", label: time + " in " + city.name });
    // the cities that come next, each with its time there and its weather now
    const next = (n, font = 17, twoLines = false) => Array.from({ length: n }, (_, k) => { const j = (i + k + 1) % CITIES.length, c = CITIES[j], v = ctx.state.w?.[j], tail = timeIn(ctx, c.zone) + (v && v.temp !== null ? " · " + deg(v.temp, unit) : ""); return twoLines ? second(c.name + "\n" + tail, font, { ...LEFT, lineLimit: 2 }) : second(c.name + " · " + tail, font, LEFT); });
    if (f === "small") return VStack({ ...root, align: "leading", spacing: 0 }, t(city.name, 17, "bold", { ...LEFT, minScale: 0.8 }), clock(28, { ...LEFT, padding: { top: 4 } }),
      HStack({ spacing: 6, ...LEFT, padding: { top: 8 } }, icon(17), t(temp || "—", 17, "semibold")), second(wordNow, 15, { ...LEFT, minScale: 0.8, padding: { top: 8 } }));
    const head = (nameFont, clockFont, lineFont, o = {}) => VStack({ align: "leading", spacing: 0, ...LEFT, ...o }, t(city.name, nameFont, "bold", { ...LEFT, minScale: 0.8 }), clock(clockFont, { ...LEFT, padding: { top: 2 } }),
      second(date + " · " + aheadShort(ctx, city.zone), lineFont, { ...LEFT, minScale: 0.8, padding: { top: 4 } }), HStack({ spacing: 6, ...LEFT, padding: { top: 10 } }, icon(17), second(wordNow + (temp ? " · " + temp : ""), lineFont, { minScale: 0.8 })));
    if (f === "medium") return HStack({ ...root, align: "top", spacing: 12 }, head(20, 34, 15, { width: W - 12 - 110 }), dial(110));
    if (f === "large") return VStack({ ...root, align: "leading", spacing: 28, frameAlign: "topLeading" }, HStack({ align: "top", spacing: 12, ...LEFT }, head(20, 34, 15, { width: W - 12 - 150 }), dial(150)), ...next(3, 20));
    if (f === "extraLarge") return VStack({ ...root, align: "leading", spacing: 16, frameAlign: "topLeading" }, head(28, 48, 17), dial(200, { frameAlign: "center", maxWidth: "infinity" }), ...next(4, 17));
    const rest = W - 190 - H - 40;
    return HStack({ ...root, align: "top", spacing: 20, frameAlign: "topLeading" }, head(28, 48, 17, { width: 190 }), dial(H), VStack({ align: "leading", spacing: 24, width: rest, maxHeight: "infinity", frameAlign: "topLeading" }, ...next(3, 17, true)));
  },
};
