// Prague Orloj. A Roman ring dial in the colors of the Old Town Square clock: gold on near-black, a sun disk on the hour arc,
// a sky disk that is blue by day, amber at twilight and black at night in Prague. The exact time stands live beside or inside it.
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o });
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    hero: (label, value, font = 34, o = {}) => VStack({ align: "leading", spacing: 2 }, t(label, 15, "regular", { color: gray }), t(value, font, "bold", { contentTransition: "numericText", accentable: true, ...o })),
    pair: (title, line, font = 15, o = {}) => VStack({ align: "leading", spacing: font > 13 ? 6 : 4, maxWidth: "infinity", frameAlign: "leading" }, t(title, font, "semibold", o), line ? t(line, font, "regular", { color: gray, ...o }) : null),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };
// dates, as in start.js
const DAY = 86400000;
const dayAt = (year, month, day) => Date.UTC(year, month - 1, day) / DAY;
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };
const dayOf = (when, zone) => {
  if (typeof when === "string" && /^\d{4}-\d{2}-\d{2}([T ][\d:.]+)?$/.test(when)) return dayAt(+when.slice(0, 4), +when.slice(5, 7), +when.slice(8, 10));
  if (typeof when === "number" && Math.abs(when) < 1e7) return when;
  const date = new Date(typeof when === "number" && when >= 1e9 && when < 4e9 ? when * 1000 : when ?? NaN), p = {};
  if (isNaN(date)) return NaN;
  for (const { type, value } of formatOf("en-US", { timeZone: zone, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(date)) p[type] = +value;
  return dayAt(p.year, p.month, p.day);
};
const partsOf = day => { const d = new Date(day * DAY); return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, n: d.getUTCDate(), weekday: d.getUTCDay() }; };
const sayDay = (day, locale, options = { weekday: "short", month: "short", day: "numeric" }) => formatOf(locale, { ...options, timeZone: "UTC" }).format(new Date(day * DAY));
// the moon, as in parts.js (Meeus)
const moonPhase = k => {
  const T = k / 1236.85, E = 1 - 0.002516 * T, r = Math.PI / 180, q = Math.round((k % 1 + 1) % 1 * 4);
  const M = (2.5534 + 29.1053567 * k) * r, A = (201.5643 + 385.81693528 * k + 0.0107582 * T * T) * r, F = (160.7108 + 390.67050284 * k - 0.0016118 * T * T) * r, O = (124.7746 - 1.56375588 * k) * r, s = Math.sin, c = Math.cos;
  const fix = q % 2 === 0
    ? (q ? -0.40614 : -0.4072) * s(A) + (q ? 0.17302 : 0.17241) * E * s(M) + (q ? 0.01614 : 0.01608) * s(2 * A) + (q ? 0.01043 : 0.01039) * s(2 * F) + (q ? 0.00734 : 0.00739) * E * s(A - M) - (q ? 0.00515 : 0.00514) * E * s(A + M) + (q ? 0.00209 : 0.00208) * E * E * s(2 * M)
      - 0.00111 * s(A - 2 * F) - 0.00057 * s(A + 2 * F) + 0.00056 * E * s(2 * A + M) - 0.00042 * s(3 * A) + 0.00042 * E * s(M + 2 * F) + 0.00038 * E * s(M - 2 * F) - 0.00024 * E * s(2 * A - M) - 0.00017 * s(O)
    : -0.62801 * s(A) + 0.17172 * E * s(M) - 0.01183 * E * s(A + M) + 0.00862 * s(2 * A) + 0.00804 * s(2 * F) + 0.00454 * E * s(A - M) + 0.00204 * E * E * s(2 * M) - 0.0018 * s(A - 2 * F) - 0.0007 * s(A + 2 * F) - 0.0004 * s(3 * A)
      - 0.00034 * E * s(2 * A - M) + 0.00032 * E * s(M + 2 * F) + 0.00032 * E * s(M - 2 * F) - 0.00028 * E * E * s(A + 2 * M) + 0.00027 * E * s(2 * A + M) - 0.00017 * s(O)
      + (q === 1 ? 1 : -1) * (0.00306 - 0.00038 * E * c(M) + 0.00026 * c(A));
  return (2451550.09766 + 29.530588861 * k + 0.00015437 * T * T + fix - 2440587.5) * DAY - 70000;
};
const MOON_0 = 10962.76, MOON_MONTH = 29.530588861;
const MOON_NAMES = ["New Moon", "Waxing Crescent", "First Quarter", "Waxing Gibbous", "Full Moon", "Waning Gibbous", "Last Quarter", "Waning Crescent"];
const nextMoonPhases = (now, n = 4) => { let k = Math.floor((now / DAY - MOON_0) / MOON_MONTH * 4) / 4 - 0.5; while (moonPhase(k) <= now) k += 0.25; return Array.from({ length: n }, (_, i) => ({ at: moonPhase(k + i / 4), name: MOON_NAMES[Math.round(((k + i / 4) % 1 + 1) % 1 * 4) % 4 * 2] })); };
const moonAt = (now, zone) => {
  const next = nextMoonPhases(now, 1)[0], q = MOON_NAMES.indexOf(next.name) / 2, k = Math.round((next.at / DAY - MOON_0) / MOON_MONTH * 4) / 4, before = moonPhase(k - 0.25);
  const turn = (((q - 1 + (now - before) / (next.at - before)) / 4) % 1 + 1) % 1, today = dayOf(now, zone);
  const name = dayOf(next.at, zone) === today ? next.name : dayOf(before, zone) === today ? MOON_NAMES[(q + 3) % 4 * 2] : MOON_NAMES[Math.floor(turn * 4) * 2 + 1];
  return { turn, lit: (1 - Math.cos(turn * 2 * Math.PI)) / 2, waxing: turn < 0.5, name };
};

// Prague, where the Orloj stands. Its sky, sunset and the hourly walk of the apostles are Prague's; the time shown is the iPhone's own.
const PRAGUE = { lat: 50.087, lon: 14.421, zone: "Europe/Prague" }, HOUR = 3600000, RAD = Math.PI / 180;
// sunrise and sunset in ms for the calendar day (a day number) at a place: the usual solar formula, right to a few minutes
const sunTimes = (day, lat, lon) => {
  const n = day - 10957 + 0.0008 - lon / 360, M = ((357.5291 + 0.98560028 * n) % 360) * RAD, C = 1.9148 * Math.sin(M) + 0.02 * Math.sin(2 * M) + 0.0003 * Math.sin(3 * M);
  const L = (M / RAD + C + 180 + 102.9372) * RAD, transit = 2451545 + n + 0.0053 * Math.sin(M) - 0.0069 * Math.sin(2 * L), dec = Math.asin(Math.sin(L) * Math.sin(23.44 * RAD));
  const cosW = (Math.sin(-0.833 * RAD) - Math.sin(lat * RAD) * Math.sin(dec)) / (Math.cos(lat * RAD) * Math.cos(dec)), w = Math.acos(Math.max(-1, Math.min(1, cosW))) / 360 * (1 / RAD);
  return { rise: (transit - w - 2440587.5) * DAY, set: (transit + w - 2440587.5) * DAY };
};
const ZODIAC = [["Capricorn", 1, 19], ["Aquarius", 2, 18], ["Pisces", 3, 20], ["Aries", 4, 19], ["Taurus", 5, 20], ["Gemini", 6, 20], ["Cancer", 7, 22], ["Leo", 8, 22], ["Virgo", 9, 22], ["Libra", 10, 22], ["Scorpio", 11, 21], ["Sagittarius", 12, 21], ["Capricorn", 12, 31]];
const zodiacOf = day => { const { month, n } = partsOf(day); return ZODIAC.find(([, m, d]) => month < m || (month === m && n <= d))[0]; };
const zoneOffset = (now, zone) => { const p = {}; for (const { type, value } of formatOf("en-US", { timeZone: zone, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric" }).formatToParts(new Date(now))) p[type] = +value; return (Date.UTC(p.year, p.month - 1, p.day, p.hour % 24, p.minute) - Math.floor(now / 60000) * 60000) / 60000; };
// all that the dial and the rows show, worked out once for a picture
const sky = ctx => {
  const now = ctx.now, today = dayOf(now, PRAGUE.zone), sun = sunTimes(today, PRAGUE.lat, PRAGUE.lon), lastSet = now < sun.set ? sunTimes(today - 1, PRAGUE.lat, PRAGUE.lon).set : sun.set;
  const toRise = Math.min(Math.abs(now - sun.rise), Math.abs(now - sun.set)), day = now >= sun.rise && now < sun.set;
  const state = toRise < 45 * 60000 ? "twilight" : day ? "day" : "night", bohemian = Math.min(24, Math.floor((now - lastSet) / HOUR) + 1);
  const clock = ms => formatOf(ctx.locale, { timeZone: PRAGUE.zone, hour: "numeric", minute: "2-digit" }).format(new Date(ms));
  const diff = (zoneOffset(now, PRAGUE.zone) - zoneOffset(now, ctx.timeZone)) / 60, hours = Math.abs(diff) % 1 ? Math.abs(diff).toFixed(1) : String(Math.abs(diff));
  const light = (sun.set - sun.rise) / 60000, moon = moonAt(now, PRAGUE.zone);
  const rise = clock(sun.rise), set = clock(sun.set);
  return { sun, state, bohemian, zodiac: zodiacOf(today), rise, set, facts: "Prague: sunrise " + rise + ", sunset " + set + ", " + (diff === 0 ? "same time as here" : (diff > 0 ? hours + " h ahead" : hours + " h behind")) + " · " + moon.name,
    prague: diff === 0 ? "same time as here" : (diff > 0 ? hours + " h ahead" : hours + " h behind"), moon: moon.name + " · " + Math.round(moon.lit * 100) + "% lit", moonName: moon.name,
    stateWords: (state === "day" ? "Day" : state === "twilight" ? "Twilight" : "Night") + " in Prague", icon: state === "day" ? "sun" : state === "twilight" ? "sun-horizon" : "moon" };
};

const P = (light, dark) => ({ light, dark }), LEFT = { maxWidth: "infinity", frameAlign: "leading" };
const GOLD = "#E6C46E", SKY = { day: "#1F4A8C", twilight: "#7A3210", night: "#221C16" };
const { t, second, root, ink } = system({ ground: P("#1B1611", "#120F0B"), well: P("#2A231B", "#221C16"), ink: P(GOLD, GOLD), gray: P(GOLD + "B3", GOLD + "B3"), accent: P(GOLD, GOLD), muted: P(GOLD + "8C", GOLD + "8C") });
// the local hour and minute, and the time in words, in the iPhone's zone and hour cycle
const clockOf = ctx => { const p = {}; for (const { type, value } of formatOf("en-US", { timeZone: ctx.timeZone, hourCycle: "h23", hour: "numeric", minute: "numeric" }).formatToParts(new Date(ctx.now))) p[type] = +value;
  const cycle = ctx.units?.hours === 24 ? { hourCycle: "h23" } : ctx.units?.hours === 12 ? { hourCycle: "h12" } : {};
  return { frac: ((p.hour % 24) % 12 + p.minute / 60) / 12, words: formatOf(ctx.locale, { timeZone: ctx.timeZone, hour: "numeric", minute: "2-digit", ...cycle }).format(new Date(ctx.now)) }; };
// THE FACE AS ONE PATH: the ring, 12 ticks and the Roman numerals as strokes, as a tower clock has them. x and y run 0 to 1 in the dial's frame.
const GLYPH = { I: { w: 0, s: [[[0, 0], [0, 1]]] }, V: { w: 0.66, s: [[[0, 0], [0.33, 1], [0.66, 0]]] }, X: { w: 0.66, s: [[[0, 0], [0.66, 1]], [[0.66, 0], [0, 1]]] } };
const NUMERALS = ["XII", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI"], TAU = 2 * Math.PI, f4 = v => +v.toFixed(4);
const face = all => { const d = [["M", 0.99, 0.5], ["A", 0.5, 0.5, 0.49, 0, 180], ["A", 0.5, 0.5, 0.49, 180, 360]], h = all ? 0.08 : 0.1, gap = 0.3 * h, rN = all ? 0.37 : 0.355, tick = all ? 0.44 : 0.43;
  NUMERALS.forEach((n, i) => { const a = i / 12 * TAU, sx = Math.sin(a), cy = -Math.cos(a);
    if (all || i % 3 === 0) { const letters = n.split(""), width = letters.reduce((w, l) => w + GLYPH[l].w * h, 0) + gap * (letters.length - 1); let x = 0.5 + rN * sx - width / 2; const top = 0.5 + rN * cy - h / 2;
      for (const l of letters) { for (const s of GLYPH[l].s) s.forEach(([px, py], k) => d.push([k ? "L" : "M", f4(x + px * h), f4(top + py * h)])); x += GLYPH[l].w * h + gap; } }
    d.push(["M", f4(0.5 + 0.47 * sx), f4(0.5 + 0.47 * cy)], ["L", f4(0.5 + tick * sx), f4(0.5 + tick * cy)]); });
  return d; };
// the dial: the face, the sky of Prague in the middle (blue by day, amber at twilight, black at night), the sun disk on its arc from XII to the hour. `center` draws on the sky
const dial = (d, ctx, s, center) => { const all = d >= 120, R = Math.round(d * (all ? 0.28 : 0.25)), lw = d >= 300 ? 2.5 : d >= 150 ? 2 : 1.5, c = clockOf(ctx), sunD = d >= 300 ? 18 : d >= 150 ? 16 : all ? 12 : 10;
  return ZStack({ align: "center", width: d, height: d, label: "Clock dial, " + c.words + ", " + s.stateWords },
    Path({ d: face(all), width: d, height: d, stroke: ink, lineWidth: lw, lineCap: "round" }),
    center ? center(R * 2) : Circle({ fill: SKY[s.state], width: R * 2, height: R * 2 }),
    Circle({ stroke: ink, lineWidth: 3, lineCap: "round", trim: [0, Math.max(0.002, c.frac)], rotation: -90, width: R * 2, height: R * 2 }),
    Circle({ fill: ink, width: sunD, height: sunD, offset: { x: R * Math.sin(c.frac * TAU), y: -R * Math.cos(c.frac * TAU) } })); };
// the time on the sky disk: 1 Text whose round background is the sky
const timeOn = (ctx, s, font, long) => size => { const w = clockOf(ctx).words; return t(w, w.length > 7 ? long : font, "bold", { width: size, height: size, background: SKY[s.state], clip: "circle", textAlign: "center", accentable: true, contentTransition: "numericText" }); };
const timeText = (ctx, font, o = {}) => t(clockOf(ctx).words, font, "bold", { accentable: true, contentTransition: "numericText", ...o });
// the 24 hours of Prague's day as a band: night, twilight, daylight, with a gold mark at now
const band = (s, w, now) => { const d0 = dayOf(now, PRAGUE.zone) * DAY - zoneOffset(now, PRAGUE.zone) * 60000, px = ms => Math.max(0, Math.min(w, (ms - d0) / DAY * w)), tw = 50 * 60000;
  const seg = (a, b, fill) => Rectangle({ fill, width: Math.max(0, px(b) - px(a)), height: 56, offset: { x: px(a) } });
  return ZStack({ align: "topLeading", width: w, height: 56, background: SKY.night, cornerRadius: 8, label: "Prague's day from midnight to midnight: night, twilight and daylight, with a mark at now" },
    seg(s.sun.rise - tw, s.sun.set + tw, SKY.twilight), seg(s.sun.rise, s.sun.set, SKY.day), Capsule({ fill: ink, width: 4, height: 56, offset: { x: px(now) - 2 } })); };

widget = {
  layout: 2,
  initialState: {},
  refreshMinutes: 15,   // a clock face: a picture for each minute of the next hour, made anew every 15 minutes
  timeline(ctx) { const m = Math.floor(ctx.now / 60000) * 60000; return Array.from({ length: 60 }, (_, i) => ({ at: m + (i + 1) * 60000 + 500, state: {} })); },
  actions: {},
  extraWide: ctx => widget.render(ctx),
  render(ctx) {
    const f = ctx.family, s = sky(ctx), W = ctx.width - 40, H = ctx.height - 40, today = dayOf(ctx.now, ctx.timeZone);
    const date = sayDay(today, ctx.locale, { weekday: "short", month: "short", day: "numeric" });
    const facts = "Prague: sunrise " + s.rise + ", sunset " + s.set + ", " + s.prague + " · " + s.moon;
    const old = "Old Bohemian hour " + s.bohemian + " · " + s.zodiac;
    if (f === "small") return VStack({ ...root, spacing: 6 }, dial(96, ctx, s), timeText(ctx, 17, { height: 20 }));
    if (f === "medium") return HStack({ ...root, align: "center", spacing: 16 }, dial(H, ctx, s),
      VStack({ align: "leading", spacing: 8, width: W - H - 16, maxHeight: "infinity" }, second(date, 15, LEFT), timeText(ctx, 28, { ...LEFT, height: 34 }),
        second(s.stateWords, 15, LEFT), second("Bohemian hour " + s.bohemian, 15, LEFT)));
    const under = (font, o = {}) => second(date + " · " + s.stateWords, font, { ...LEFT, ...o });
    if (f === "large") return VStack({ ...root, align: "leading", spacing: 4 }, dial(232, ctx, s, timeOn(ctx, s, 28, 20)), second(date + " · " + s.stateWords + " · " + old, 13, { ...LEFT, lineLimit: 2, padding: { top: 4 } }),
      second("Sun in Prague: " + s.rise + " to " + s.set, 13, LEFT), second("Prague " + s.prague + " · " + s.moonName, 13, LEFT));
    if (f === "extraWide") { const cw = (W - 32) / 2; return HStack({ ...root, align: "top", spacing: 32 }, dial(H, ctx, s, timeOn(ctx, s, 34, 28)),
      VStack({ align: "leading", spacing: 16, width: cw, maxHeight: "infinity" }, under(17), second(old + " · " + facts, 15, { ...LEFT, lineLimit: 5, maxHeight: "infinity", frameAlign: "topLeading" }), band(s, cw, ctx.now))); }
    return VStack({ ...root, align: "leading", spacing: 16 }, dial(W, ctx, s, timeOn(ctx, s, 34, 28)), under(17), second(old + " · " + facts, 15, { ...LEFT, lineLimit: 5, maxHeight: "infinity", frameAlign: "topLeading" }), band(s, W, ctx.now));
  },
};
