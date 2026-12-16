// Chalkboard quotes: one quote at a time, white on slate, the author in chalk yellow. A new one every 10 minutes by the clock; Back and Next step through them.
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o }), pill = (label, color, { icon, font = 15, ...o }) => HStack({ spacing: 6, clip: "capsule", ...o }, icon ? Icon(icon, { font: 17, weight: "semibold", color }) : null, t(label, font, "semibold", { color, padding: { trailing: icon ? 4 : 0 } }));
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    main: (label, action, args, o = {}) => Button({ action, args }, pill(label, ground, { height: 40, padding: { horizontal: 16 }, background: ink, ...o })),
    quiet: (label, action, args, o = {}) => Button({ action, args }, pill(label, ink, { height: 32, padding: { horizontal: 12 }, border: { color: { color: ink, opacity: 0.2 }, width: 1 }, ...o })),
    round: (icon, label, action, args, o = {}) => Button({ action, args }, Icon(icon, { label, font: 17, color: gray, width: 32, height: 32, ...o })),
    pair: (title, line, font = 15, o = {}) => VStack({ align: "leading", spacing: font > 13 ? 6 : 4, maxWidth: "infinity", frameAlign: "leading" }, t(title, font, "semibold", o), line ? t(line, font, "regular", { color: gray, ...o }) : null),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };

// [quote, who, where]. Checked attributions only: letters, books, speeches and recorded interviews.
const QUOTES = [
  ["The impediment to action advances action. What stands in the way becomes the way.", "Marcus Aurelius", "Meditations"],
  ["Well done is better than well said.", "Benjamin Franklin", "Poor Richard's Almanack"],
  ["Life is like riding a bicycle. To keep your balance, you must keep moving.", "Albert Einstein", "Letter to his son, 1930"],
  ["Ever tried. Ever failed. No matter. Try again. Fail again. Fail better.", "Samuel Beckett", "Worstward Ho"],
  ["Your time is limited, so don't waste it living someone else's life.", "Steve Jobs", "Stanford, 2005"],
  ["A journey of a thousand miles begins with a single step.", "Lao Tzu", "Tao Te Ching"],
  ["I learned that courage was not the absence of fear, but the triumph over it.", "Nelson Mandela", "Long Walk to Freedom"],
  ["Make each day your masterpiece.", "John Wooden", "His father's creed"],
  ["We are what we repeatedly do. Excellence, then, is not an act, but a habit.", "Will Durant", "The Story of Philosophy"],
  ["Life is either a daring adventure or nothing at all.", "Helen Keller", "The Open Door"],
  ["If there is no struggle, there is no progress.", "Frederick Douglass", "Speech, 1857"],
  ["Waste no more time arguing about what a good man should be. Be one.", "Marcus Aurelius", "Meditations"],
  ["The most difficult thing is the decision to act, the rest is merely tenacity.", "Amelia Earhart", ""],
  ["Energy and persistence conquer all things.", "Benjamin Franklin", "Poor Richard's Almanack"],
  ["He who has a why to live for can bear almost any how.", "Friedrich Nietzsche", "Twilight of the Idols"],
  ["When we are no longer able to change a situation, we are challenged to change ourselves.", "Viktor Frankl", "Man's Search for Meaning"],
  ["Tell me, what is it you plan to do with your one wild and precious life?", "Mary Oliver", "The Summer Day"],
  ["I am not afraid of storms, for I am learning how to sail my ship.", "Louisa May Alcott", "Little Women"],
  ["Seize the day, put very little trust in tomorrow.", "Horace", "Odes"],
  ["I've failed over and over and over again in my life. And that is why I succeed.", "Michael Jordan", "Nike, 1997"],
  ["The harder the conflict, the more glorious the triumph.", "Thomas Paine", "The American Crisis"],
  ["First say to yourself what you would be; and then do what you have to do.", "Epictetus", "Discourses"],
  ["How wonderful it is that nobody need wait a single moment before starting to improve the world.", "Anne Frank", "Diary, 1944"],
  ["Knowing is not enough; we must apply. Willing is not enough; we must do.", "Goethe", "Wilhelm Meister"],
  ["Be patient and tough; someday this pain will be useful to you.", "Ovid", "Amores"],
  ["It's not whether you get knocked down; it's whether you get up.", "Vince Lombardi", ""],
  ["Things turn out best for the people who make the best of the way things turn out.", "John Wooden", ""],
  ["Men are disturbed not by things, but by the views which they take of things.", "Epictetus", "Enchiridion"],
  ["Start where you are. Use what you have. Do what you can.", "Arthur Ashe", ""],
  ["They can because they think they can.", "Virgil", "Aeneid"],
  ["Act as if what you do makes a difference. It does.", "William James", ""],
  ["Nothing great was ever achieved without enthusiasm.", "Ralph Waldo Emerson", "Circles"],
  ["Genius is one percent inspiration and ninety-nine percent perspiration.", "Thomas Edison", "Interview, 1903"],
  ["Trust thyself: every heart vibrates to that iron string.", "Ralph Waldo Emerson", "Self-Reliance"],
  ["Sometimes even to live is an act of courage.", "Seneca", "Letters to Lucilius"],
  ["Begin at once to live, and count each separate day as a separate life.", "Seneca", "Letters to Lucilius"],
  ["Discipline is the bridge between goals and accomplishment.", "Jim Rohn", ""],
  ["Either you run the day or the day runs you.", "Jim Rohn", ""],
  ["The time is always right to do what is right.", "Martin Luther King Jr.", "Oberlin College, 1964"],
  ["Don't count the days; make the days count.", "Muhammad Ali", ""],
  ["What would life be if we had no courage to attempt anything?", "Vincent van Gogh", "Letter to Theo, 1881"],
  ["Very little is needed to make a happy life; it is all within yourself, in your way of thinking.", "Marcus Aurelius", "Meditations"],
  ["Diligence is the mother of good luck.", "Benjamin Franklin", "Poor Richard's Almanack"],
  ["You miss 100% of the shots you don't take.", "Wayne Gretzky", ""],
  ["The worst thing I can be is the same as everybody else.", "Arnold Schwarzenegger", "Pumping Iron"],
  ["Don't look back. Something might be gaining on you.", "Satchel Paige", "Collier's, 1953"],
  ["It ain't over till it's over.", "Yogi Berra", "1973"],
  ["How we spend our days is, of course, how we spend our lives.", "Annie Dillard", "The Writing Life"],
  ["Everyone thinks of changing the world, but no one thinks of changing himself.", "Leo Tolstoy", "Three Methods of Reform"],
  ["They always say time changes things, but you actually have to change them yourself.", "Andy Warhol", "The Philosophy of Andy Warhol"],
  ["I have learned over the years that when one's mind is made up, this diminishes fear.", "Rosa Parks", "Quiet Strength"],
  ["You don't have to be great to start, but you have to start to be great.", "Zig Ziglar", ""],
  ["Stay hungry. Stay foolish.", "Steve Jobs", "Stanford, 2005"],
  ["When you see a good move, look for a better one.", "Emanuel Lasker", ""],
  ["You may learn much more from a game you lose than from a game you win.", "José Raúl Capablanca", "My Chess Career"],
  ["The mistakes are all there, waiting to be made.", "Savielly Tartakower", ""],
  ["Difficulties strengthen the mind, as labor does the body.", "Seneca", "On Providence"],
];
const SHORT = QUOTES.filter(q => q[0].length <= 48);   // what the small size can hold whole
const SLOT = 10 * 60000;                                 // a new quote every 10 minutes by the clock
const P = (light, dark) => ({ light, dark }), LEFT = { maxWidth: "infinity", frameAlign: "leading" }, WIDE = { maxWidth: "infinity" }, CHALK = P("#F2D16B", "#F2D16B"), INK = "#FFFFFF";
const { t, second, main, quiet, round, pair, root: base } = system({ ground: P("#2E3A3A", "#1C2424"), well: P("#3B4848", "#2A3434"), ink: INK, gray: "#FFFFFFB8", accent: CHALK, muted: "#FFFFFF8C" });

widget = {
  layout: 2,
  initialState: { skip: 0 },
  refreshMinutes: 60,
  actions: { next(ctx) { ctx.state.skip = ctx.state.skip + 1; }, back(ctx) { ctx.state.skip = ctx.state.skip - 1; } },
  leftOut: { small: ["back", "next"] },   // small has no room for a control beside the quote; it moves on by the clock
  timeline(ctx) { const first = Math.floor(ctx.now / SLOT) * SLOT; return Array.from({ length: 13 }, (_, i) => ({ at: first + (i + 1) * SLOT + 1000, state: {} })); },   // 2 hours ahead, past 2 refreshes
  extraWide: ctx => widget.render(ctx),
  render(ctx) {
    const f = ctx.family, list = f === "small" ? SHORT : QUOTES, n = list.length, slot = Math.floor(ctx.now / SLOT);
    const at = k => list[(((slot + ctx.state.skip + k) % n) + n) % n], q = at(0), len = q[0].length;
    const col = { ...base, align: "leading", spacing: 0 }, gap = min => Spacer({ minLength: min });
    const who = (font, both, o = {}) => t(both && q[2] ? q[1] + " · " + q[2] : q[1], font, "semibold", { color: CHALK, ...LEFT, ...o }), where = (font, o = {}) => (q[2] ? second(q[2], font, { ...LEFT, lineLimit: 2, ...o }) : null);
    const words = (font, lines, o = {}) => t(q[0], font, "bold", { lineLimit: lines, ...LEFT, ...o });
    // the size follows the length of the quote: short ones large, long ones in more lines. steps: [[up to this length, font, lines], ...]
    const sized = (steps, o) => { const s = steps.find(x => len <= x[0]) ?? steps[steps.length - 1]; return words(s[1], s[2], o); };
    const rule = (w, top) => VStack({ padding: { top }, ...LEFT }, Rectangle({ fill: CHALK, width: w, height: 2, cornerRadius: 1 }));   // the chalk line between the quote and its author
    const nav = (o = {}) => HStack({ spacing: 8, ...o }, quiet("Back", "back"), main("Next", "next", undefined, WIDE));
    const arrows = () => [round("arrow-left", "Back", "back"), VStack({ margin: { trailing: -6 } }, round("arrow-right", "Next", "next"))];
    // the quotes before this one, so that none is missed
    const earlier = (k, font, lines) => Array.from({ length: k }, (_, i) => at(-1 - i)).map(e => pair(e[0], e[1], font, { lineLimit: lines }));
    if (f === "small") return VStack({ ...col, spacing: 6 }, sized([[30, 15, 3], [48, 13, 4]], { maxHeight: "infinity", frameAlign: "topLeading" }), rule(32, 0), who(13, false, { lineLimit: 2, height: 36, frameAlign: "bottomLeading" }));
    if (f === "medium") return VStack({ ...col, spacing: 6 }, sized([[72, 20, 3], [999, 17, 4]], { maxHeight: "infinity", frameAlign: "topLeading", lineGap: 0 }),
      HStack({ spacing: 8, height: 32 }, VStack({ width: 24 }, Rectangle({ fill: CHALK, width: 24, height: 2, cornerRadius: 1 })), who(15, false, { lineLimit: 1, minScale: 0.8 }), ...arrows()));
    // large: the quote block sits in the middle of the room over the buttons, so a short quote leaves air above and below, not one hole
    if (f === "large") return VStack({ ...col, spacing: 0 }, gap(0), sized([[28, 48, 3], [40, 34, 4], [64, 28, 5], [999, 20, 6]]), rule(48, 14), who(17, false, { lineLimit: 2, padding: { top: 12 } }), where(15, { padding: { top: 8 } }), gap(12), nav({ margin: { horizontal: -4, bottom: -4 } }));
    if (f === "extraLarge") return VStack({ ...col, spacing: 0 }, second("Quote " + ((((slot + ctx.state.skip) % n) + n) % n + 1) + " of " + n, 15, LEFT), sized([[40, 34, 3], [64, 28, 4], [100, 20, 5], [999, 17, 6]], { padding: { top: 8 } }), rule(48, 16), who(20, false, { lineLimit: 2, padding: { top: 12 } }), where(17, { padding: { top: 8 } }), gap(20),
      second("Before this one", 15, { ...LEFT, padding: { bottom: 10 } }), VStack({ align: "leading", spacing: 12, ...LEFT }, ...earlier(1, 15, 3)), gap(16), nav({ margin: { horizontal: -4, bottom: -4 } }));
    const left = Math.round((ctx.width - 40) * 0.58);
    return HStack({ ...base, align: "top", spacing: 28 }, VStack({ align: "leading", spacing: 0, width: left, maxHeight: "infinity" }, gap(0), sized([[40, 34, 3], [56, 28, 4], [999, 20, 6]]), rule(48, 14), who(17, false, { lineLimit: 2, padding: { top: 12 } }), where(15, { padding: { top: 8 } }), gap(8), nav({ margin: { horizontal: -4, bottom: -4 } })),
      VStack({ align: "leading", spacing: 14, ...LEFT, maxHeight: "infinity", frameAlign: "topLeading" }, second("Before this one", 15, { ...LEFT, padding: { top: 8 } }), ...earlier(2, 13, 4)));
  },
};
