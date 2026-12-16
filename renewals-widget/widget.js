// Insurance renewal radar: the renewals that come next, with the days left, a color for how urgent each is, and a link to each policy. The list comes from the chat (a feed): data.json.
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o });
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    hero: (label, value, font = 34, o = {}) => VStack({ align: "leading", spacing: 2 }, t(label, 15, "regular", { color: gray }), t(value, font, "bold", { contentTransition: "numericText", accentable: true, ...o })),
    pair: (title, line, font = 15, o = {}) => VStack({ align: "leading", spacing: font > 13 ? 6 : 4, maxWidth: "infinity", frameAlign: "leading" }, t(title, font, "semibold", o), line ? t(line, font, "regular", { color: gray, ...o }) : null),
    chip: (value, font = 15, o = {}) => t(value, font, "bold", { color: ground, background: accent, cornerRadius: 10, height: 36, padding: { horizontal: 8 }, ...o }),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };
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
const sayDay = (day, locale, options = { weekday: "short", month: "short", day: "numeric" }) => formatOf(locale, { ...options, timeZone: "UTC" }).format(new Date(day * DAY));
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });

const P = (light, dark) => ({ light, dark }), LEFT = { maxWidth: "infinity", frameAlign: "leading" }, WHITE = "#FFFFFF";
// deep tones that hold white ink in both modes: red within a week, amber within a month, blue after that, gray for a date that has passed
const BLUE = P("#1E6FB8", "#5FA8E8"), AMBER = P("#B35C00", "#F2A33A"), RED = P("#C8102E", "#FF6B6B"), PAST = P("#6B6B6B", "#A0A0A0");
const { t, second, well, gray, ink, root: base } = system({ accent: BLUE });
const str = v => (typeof v === "string" ? v.trim() : "");

widget = {
  layout: 2,
  initialState: { items: [], at: null },
  refreshMinutes: 720,
  async load(ctx) {
    const d = storage.get("data", null), list = Array.isArray(d?.items) ? d.items : [];
    ctx.state.items = list.filter(x => x && typeof x === "object" && str(x.client) && !isNaN(dayOf(str(x.date), ctx.timeZone)))
      .map(x => ({ client: str(x.client), policy: str(x.policy), carrier: str(x.carrier), day: dayOf(str(x.date), ctx.timeZone), url: /^https?:\/\//.test(str(x.url)) ? str(x.url) : "" }))
      .sort((a, b) => a.day - b.day).slice(0, 40);
    ctx.state.at = typeof d?.at === "string" ? d.at : null;
  },
  actions: {},
  timeline(ctx) { return midnights(ctx.now); },   // the days left go down at midnight
  extraWide: ctx => widget.render(ctx),
  render(ctx) {
    const f = ctx.family, W = ctx.width - 40, H = ctx.height - 40, today = dayOf(ctx.now, ctx.timeZone), root = { ...base, spacing: 0, align: "leading" };
    const items = ctx.state.items.map(x => ({ ...x, left: x.day - today })).filter(x => x.left >= -30);   // a renewal more than a month past has gone
    const tone = n => (n < 0 ? PAST : n <= 7 ? RED : n <= 30 ? AMBER : BLUE), mark = n => (n < 0 ? "x-circle" : n <= 7 ? "warning" : n <= 30 ? "clock" : null);
    const left = n => (n < 0 ? "Past" : n === 0 ? "Today" : n === 1 ? "1 day" : n + " days");
    const date = (x, o) => sayDay(x.day, ctx.locale, o), short = x => date(x, { month: "short", day: "numeric" }), line = x => [x.policy, x.carrier].filter(Boolean).join(" · ");
    // the sign: the days left on a deep tone, with a shape for the urgent ones, so a tinted Home Screen tells them apart too
    const WIDE = { 13: 100, 15: 110, 17: 120, 20: 134, 28: 180, 34: 208, 48: 272 };   // room for "148 days" and the shape, so the rows line up
    const stamp = (n, font, h, o = {}) => HStack({ spacing: 4, height: h, width: WIDE[font], padding: { horizontal: font > 20 ? 12 : 8 }, background: tone(n).light, cornerRadius: h / 3, ...o },
      mark(n) ? Icon(mark(n), { font: 17, style: "fill", color: WHITE, label: n <= 7 ? "urgent" : "soon" }) : null, t(left(n), font, "bold", { color: WHITE, contentTransition: "numericText" }));
    const wrap = (x, node) => (x.url && f !== "small" ? Link(x.url, node) : node);
    const next = items[0], rest = items.slice(1);
    // Nothing yet: a calm shield and what to send
    const steps = font => ["Client and policy", "Renewal date", "Policy link, if any"].map(s => HStack({ spacing: 8, ...LEFT }, Icon("check-circle", { font: 17, color: gray }), second(s, font, { lineLimit: 2 })));
    const shield = font => Icon("shield-check", { font, style: "duotone", color: ink, fill: BLUE, label: "No renewals" });
    // the legend of the signs, and an example of what to say, for the empty large sizes
    const legend = (font, head = true, gap = 10) => VStack({ align: "leading", spacing: gap, ...LEFT }, head ? t("How the signs read", font, "semibold", LEFT) : null, ...[[5, "within a week"], [20, "within a month"], [90, "later"]].map(([n, s]) => HStack({ spacing: 10, ...LEFT }, stamp(n, 15, 28), second(s, font))));
    const example = (font, more = true) => VStack({ align: "leading", spacing: 6, padding: 12, background: well, cornerRadius: 16, ...LEFT }, second("For example", 15, LEFT), t("Harbor Logistics, commercial auto, renews Jan 15", font, "regular", { ...LEFT, lineLimit: 2, height: 44 }), more ? second("Or several at once, in one message", 15, { ...LEFT, lineLimit: 2 }) : null);
    // Nothing yet: a calm shield and what to send
    const empty = big => f === "small" ? VStack({ align: "leading", spacing: 6, ...FULL, frameAlign: "topLeading" }, shield(40), t("No renewals yet", 17, "semibold", { ...LEFT, minScale: 0.8 }), second("Send Claude your list", 15, { lineLimit: 2, ...LEFT }))
      : f === "medium" ? HStack({ spacing: 16, align: "top", ...FULL, frameAlign: "topLeading" }, VStack({ align: "leading", spacing: 6, width: 150 }, shield(40), t("No renewals yet", 20, "semibold", { ...LEFT, minScale: 0.8 }), second("Send Claude your list", 15, { lineLimit: 2, ...LEFT })), VStack({ align: "leading", spacing: 10, ...LEFT }, ...steps(15)))
      : f === "extraWide" ? HStack({ spacing: 28, align: "top", ...FULL, frameAlign: "topLeading" }, VStack({ align: "leading", spacing: 14, width: 300 }, shield(72), t("No renewals yet", 28, "bold", { ...LEFT, minScale: 0.8 }), second("Send Claude your list and it fills in", 17, { lineLimit: 2, ...LEFT }), ...steps(17)), VStack({ align: "leading", spacing: 28, ...LEFT }, legend(17, true, 16), example(17)))
      : f === "large" ? VStack({ align: "leading", spacing: 12, ...FULL, frameAlign: "topLeading" }, shield(40), t("No renewals yet", 28, "bold", { ...LEFT, minScale: 0.8 }), VStack({ align: "leading", spacing: 10, ...LEFT }, ...steps(17)), legend(17, false))
      : VStack({ align: "leading", spacing: 16, ...FULL, frameAlign: "topLeading" }, shield(56), t("No renewals yet", 28, "bold", { ...LEFT, minScale: 0.8 }), VStack({ align: "leading", spacing: 12, ...LEFT }, ...steps(17)), example(17, false), legend(17));
    const lead = (font, o = {}) => VStack({ align: "leading", spacing: 6, ...o }, second(next.client, 15, { ...LEFT, lineLimit: 2 }), stamp(next.left, font, font + 18), second(date(next), 15, LEFT), second(line(next) || "Policy", 15, { ...LEFT, lineLimit: 2 }));
    const rows = (title, font, make, list = rest) => List({ id: "renewals", spacing: 0 }, Header({ height: 32 }, t(title, font, "semibold", { ...LEFT, minScale: 0.8 })), list.map(x => wrap(x, make(x))));
    const name = (x, font, height) => t(x.client, font, "semibold", { ...LEFT, lineLimit: 2, ...(height ? { height } : {}) });
    const none = font => second("No more renewals in the list", font, { lineLimit: 2, ...LEFT, maxHeight: "infinity" });
    // small: one renewal a page, the days as a number in its tone
    if (f === "small") return VStack(root, next ? List({ id: "renewals", spacing: 0 }, items.map(x => VStack({ align: "leading", spacing: 2, height: H - 24, maxWidth: "infinity" }, name(x, 13, 36),
      HStack({ spacing: 6, align: "bottom" }, t(x.left < 0 ? "Past" : x.left === 0 ? "Today" : x.left, 28, "bold", { color: tone(x.left), contentTransition: "numericText" }), x.left > 0 ? t(x.left === 1 ? "day" : "days", 13, "semibold", { color: tone(x.left), padding: { bottom: 4 } }) : null),
      HStack({ spacing: 4 }, Icon(mark(x.left) || "calendar", { font: 17, style: "fill", color: tone(x.left), hidden: !mark(x.left) }), second(short(x), 13))))) : empty(false));
    const plain = (font, h, dateW) => x => HStack({ spacing: 10, height: h, maxWidth: "infinity" }, name(x, font), second(short(x), font, { width: dateW, frameAlign: "leading" }), stamp(x.left, font, font === 13 ? 26 : 28));
    if (f === "medium") return VStack(root, next ? rows("Renewals", 15, plain(13, (H - 32) / 2, 48), items) : empty(false));
    if (f === "extraWide") return !next ? HStack(root, empty(true)) : HStack({ ...root, spacing: 28, align: "top" },
      VStack({ align: "leading", spacing: 12, width: 220, maxHeight: "infinity", frameAlign: "topLeading" }, t("Next renewal", 17, "semibold", LEFT), lead(34)),
      rest.length ? rows("Coming up", 17, x => HStack({ spacing: 12, height: (H - 32) / 4, maxWidth: "infinity" }, name(x, 15), second(short(x) + (line(x) ? " · " + line(x) : ""), 15, { width: 170, lineLimit: 3, frameAlign: "leading" }), stamp(x.left, 15, 28))) : none(17));
    // large and extraLarge: the next renewal leads, its sign beside its name, then whole rows
    const n = f === "large" ? 4 : 7, head = !next ? null : VStack({ align: "leading", spacing: 6, ...LEFT }, HStack({ spacing: 12, align: "center", ...LEFT },
      VStack({ align: "leading", spacing: 10, ...LEFT }, second(next.client, 15, { ...LEFT, lineLimit: 2, height: 39, frameAlign: "bottomLeading" }), second(date(next), 15, { ...LEFT, height: 18 })), stamp(next.left, 28, 46)), second(line(next) || "Policy", 15, { ...LEFT, height: 18 }));
    return VStack({ ...root, spacing: 12 }, !next ? empty(true) : head, !next ? null : rest.length ? rows("Coming up", 17, plain(f === "large" ? 13 : 15, Math.floor((H - 91 - 12 - 32) / n), f === "large" ? 48 : 56)) : none(17));
  },
};
