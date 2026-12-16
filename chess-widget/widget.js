// Chess drill of the day: one endgame position on a diagram board, the task, a plan on a tap, and Next for another.
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o }), pill = (label, color, { icon, font = 15, ...o }) => HStack({ spacing: 6, clip: "capsule", ...o }, icon ? Icon(icon, { font: 17, weight: "semibold", color }) : null, t(label, font, "semibold", { color, padding: { trailing: icon ? 4 : 0 } }));
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    main: (label, action, args, o = {}) => Button({ action, args }, pill(label, ground, { height: 40, padding: { horizontal: 16 }, background: ink, ...o })),
    quiet: (label, action, args, o = {}) => Button({ action, args }, pill(label, ink, { height: 32, padding: { horizontal: 12 }, border: { color: { color: ink, opacity: 0.2 }, width: 1 }, ...o })),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });

// The drills. Pieces: capitals are White, small letters Black, on their squares. Each position is a classic that is checked move by move.
const DRILLS = [
  { name: "Lucena position", kind: "Rook ending", task: "White to win", pieces: "Kc8 Pc7 Rd1 ke7 ra2", hint: "Bridge: Rd4 first.",
    plan: "1.Rd4! then 2.Kb7. Walk the king down through the checks (Kc6, Kb6, Kc5); Rc4 blocks the last one and the pawn queens." },
  { name: "Philidor position", kind: "Rook ending", task: "Black to draw", pieces: "Kd5 Pe5 Ra7 ke8 rb6", hint: "Rook on the 6th rank.",
    plan: "Rook stays on the sixth rank (…Rc6, …Rh6) so the king cannot cross. Once the pawn hits e6: …Rb1 and check from behind." },
  { name: "The opposition", kind: "Pawn ending", task: "White to win", pieces: "Kd5 Pe4 ke7", hint: "King first, not pawn.",
    plan: "1.Ke5! takes the opposition: 1…Kd7 2.Kf6 Ke8 3.Ke6 Kf8 4.Kd7 and the pawn walks home. 1.e5? Kd7 2.e6+ Ke7 only draws." },
  { name: "Rule of the square", kind: "Pawn ending", task: "Black to draw", pieces: "Kh2 Pa4 kf4", hint: "Enter the pawn's square.",
    plan: "The square is a4–a8–e8–e4. 1…Ke4! enters it: 2.a5 Kd5 3.a6 Kc6 4.a7 Kb7 catches the pawn. White's king is too far." },
  { name: "Réti's study", kind: "Pawn ending", task: "White to draw", pieces: "Kh8 Pc6 ka6 ph5", hint: "Kg7 does two jobs.",
    plan: "1.Kg7 h4 2.Kf6 Kb6 3.Ke5! Now 3…Kxc6 4.Kf4 catches the h-pawn, and 3…h3 4.Kd6 h2 5.c7 Kb7 6.Kd7 queens. Two jobs at once." },
  { name: "Queen vs rook pawn", kind: "Queen ending", task: "Can White win?", pieces: "Kh8 Qd4 kb1 pa2", hint: "No, it is a draw.",
    plan: "1.Qd1+ Kb2 2.Qd2+ Kb1 3.Qb4+ Ka1! Pinning the pawn now is stalemate, so the queen must let the king out. Draw." },
  { name: "Wrong rook pawn", kind: "Minor piece", task: "Can White win?", pieces: "Kg6 Bc4 Ph6 kh8", hint: "No: wrong corner color.",
    plan: "h8 is dark and the bishop never guards it. Black shuffles Kh8–g8–h8, and 1.h7 is stalemate at once. Draw." },
];
const GLYPH = { K: "♔", Q: "♕", R: "♖", B: "♗", N: "♘", P: "♙", k: "♚", q: "♛", r: "♜", b: "♝", n: "♞", p: "♟\uFE0E" };
const squaresOf = pieces => { const map = {}; for (const p of pieces.split(" ")) map[p.slice(1)] = { glyph: GLYPH[p[0]], white: p[0] === p[0].toUpperCase() }; return map; };

const P = (light, dark) => ({ light, dark }), LEFT = { maxWidth: "infinity", frameAlign: "leading" }, WIDE = { maxWidth: "infinity" }, LOW = { horizontal: -4, bottom: -4 };
const LIGHT = "#E8D5B0", DARK = "#B08A5A", PIECE = "#1A1A1A";
const { t, second, main, quiet, root, muted } = system({ ground: P("#FFFFFF", "#1C1917"), well: P("#F4F0E8", "#2A2522"), ink: P("#1A1A1A", "#F2EDE4"), gray: P("#1A1A1AB3", "#F2EDE4B3"), accent: P("#6B4A22", "#D9B27A"), muted: P("#1A1A1A9E", "#F2EDE48C") });
// the board: 8 rows of 8 squares, from rank 8 at the top to rank 1 at the bottom, a1 dark
const board = (d, drill, font) => { const sq = Math.floor((d - 8) / 8), map = squaresOf(drill.pieces), side = sq * 8 + 8;
  return ZStack({ align: "center", width: side, height: side, accentable: true, label: "Board: " + drill.name + ", " + drill.task }, Rectangle({ fill: DARK, width: side, height: side }),
    VStack({ spacing: 0, width: sq * 8, height: sq * 8 }, Array.from({ length: 8 }, (_, r) => HStack({ spacing: 0 }, Array.from({ length: 8 }, (_, c) => {
      const name = "abcdefgh"[c] + (8 - r), fill = (r + c) % 2 === 0 ? LIGHT : DARK;
      const piece = map[name], toMove = piece && piece.white === /^(White|Can White)/.test(drill.task);   // the side to move stands out; the other side is a little lighter
      return piece ? Text(piece.glyph, { font, weight: toMove ? "bold" : "regular", opacity: toMove ? 1 : 0.72, color: PIECE, width: sq, height: sq, background: fill, textAlign: "center" }) : Rectangle({ fill, width: sq, height: sq }); }))))); };
const dayNumber = now => Math.floor((now - new Date(now).getTimezoneOffset() * 60000) / 86400000);

widget = {
  layout: 2,
  initialState: { skip: 0, plan: false },
  refreshMinutes: 720,
  leftOut: { small: ["togglePlan"] },
  actions: { next(ctx) { ctx.state.skip = (ctx.state.skip + 1) % DRILLS.length; ctx.state.plan = false; }, togglePlan(ctx) { ctx.state.plan = !ctx.state.plan; } },
  timeline(ctx) { return midnights(ctx.now); },
  extraWide: ctx => widget.render(ctx),
  render(ctx) {
    const f = ctx.family, i = (dayNumber(ctx.now) + ctx.state.skip) % DRILLS.length, d = DRILLS[i], shown = ctx.state.plan, W = ctx.width - 40;
    const col = { ...root, align: "leading", spacing: 0 }, gap = n => Spacer({ minLength: n, maxHeight: n });
    const count = (font = 13, o = {}) => second("Drill " + (i + 1) + " of " + DRILLS.length + " · " + d.kind, font, { ...LEFT, color: muted, ...o });
    const buttons = (tall, o = {}) => HStack({ spacing: 8, ...WIDE, ...o }, quiet(shown ? "Hide" : "Plan", "togglePlan", undefined, { height: tall, maxWidth: "infinity" }), main("Next", "next", undefined, { height: tall, maxWidth: "infinity" }));
    // the plan takes a slot of fixed height; while it is hidden the slot says so
    const planSlot = (font, lines, height, o = {}) => second(shown ? d.plan : "Plan hidden", font, { ...LEFT, lineLimit: lines, height, frameAlign: "topLeading", color: shown ? undefined : muted, ...o });
    if (f === "small") return VStack({ ...root, spacing: 0 }, Button({ action: "next" }, board(122, d, 13)));
    if (f === "medium") return HStack({ ...root, align: "top", spacing: 14 }, board(122, d, 13),
      VStack({ align: "leading", spacing: 8, width: W - 142, maxHeight: "infinity" }, t(d.name, 15, "semibold", { ...LEFT, lineLimit: 1, minScale: 0.8 }),
        second(shown ? d.hint : d.task, 15, { ...LEFT, lineLimit: 2, lineGap: 0, height: 36, frameAlign: "topLeading" }), Spacer({ minLength: 8 }), buttons(32, { margin: LOW })));
    if (f === "large") return VStack(col, HStack({ align: "top", spacing: 16 }, board(184, d, 17),
        VStack({ align: "leading", spacing: 8, width: W - 200, maxHeight: "infinity" }, t(d.name, 15, "semibold", { ...LEFT, lineLimit: 2 }), second(d.task, 15, { ...LEFT, lineLimit: 2 }), second(d.kind, 13, { ...LEFT, color: muted }))),
      planSlot(13, 4, 72, { padding: { top: 12 } }), gap(8), buttons(40, { margin: LOW }));
    if (f === "extraWide") { const cw = (W - 32) / 2; return HStack({ ...root, align: "top", spacing: 32 }, board(318, d, 28),
      VStack({ align: "leading", spacing: 0, width: cw, maxHeight: "infinity" }, t(d.name, 20, "bold", { ...LEFT, lineLimit: 2 }), second(d.task, 17, { ...LEFT, padding: { top: 8 } }), count(15, { padding: { top: 8 } }),
        second(shown ? d.plan : "Plan hidden", 15, { ...LEFT, lineLimit: 7, maxHeight: "infinity", frameAlign: "topLeading", padding: { top: 12 }, color: shown ? undefined : muted }), buttons(40, { margin: LOW }))); }
    return VStack(col, board(302, d, 28), t(d.name, 17, "semibold", { ...LEFT, lineLimit: 1, padding: { top: 12 } }), second(d.task, 15, { ...LEFT, padding: { top: 8 } }),
      second(shown ? d.plan : "Plan hidden", 13, { ...LEFT, lineLimit: 5, height: 88, frameAlign: "topLeading", padding: { top: 8 }, color: shown ? undefined : muted }), Spacer({ minLength: 8 }), buttons(40, { margin: LOW }));
  },
};
