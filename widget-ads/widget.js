const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o });
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };
const P = (light, dark) => ({ light, dark });
const BLUE = P("#2743E3", "#8C97FF"), GOOD = P("#1E7B34", "#7FDCA6"), BAD = P("#B5352A", "#FF9E94");
const { t, second, muted, root } = system({ ground: P("#FFFFFF", "#1C1C1E"), ink: P("#181818", "#F2F2F2"), gray: P("#181818B3", "#F2F2F2B3"), muted: P("#1818189E", "#F2F2F28C"), accent: BLUE });
const LEFT = { maxWidth: "infinity", frameAlign: "leading" }, RIGHT = { frameAlign: "trailing" };
const DASH = "https://claude.ai/artifact/AtvN8jcT3B3ESFioAZKLEU";
const nf = (d, min = d) => new Intl.NumberFormat("nb-NO", { minimumFractionDigits: min, maximumFractionDigits: d });
const kr = v => "kr " + nf(0).format(Math.round(v));
const krShort = v => v >= 10000 ? "kr " + nf(1).format(v / 1000) + "k" : kr(v);
const x = v => nf(2).format(v) + "x";
const num = v => typeof v === "number" && isFinite(v);
// the change line: ▲ 297,5 %; for cost a rise is bad, for ROAS a rise is good
const chg = (v, inv, font = 13, o = {}) => !num(v) ? t(" ", font, "regular", o) :
  t((v > 0 ? "▲ " : v < 0 ? "▼ " : "± ") + nf(1).format(Math.abs(v * 100)) + " %", font, "regular", { color: Math.abs(v) < 0.0005 ? muted : (inv ? v < 0 : v > 0) ? GOOD : BAD, monospacedDigit: true, ...o });
const why = r => r.status === "prep" ? "Klargjort · ikke live" : "Ads ikke koblet til";
const clean = d => (d && Array.isArray(d.rows) ? d.rows : []).filter(r => r && typeof r.name === "string").slice(0, 8).map(r => ({
  name: r.name, status: r.status === "live" && num(r.cost) ? "live" : r.status === "prep" ? "prep" : "noads",
  cost: num(r.cost) ? r.cost : null, costChg: num(r.costChg) ? r.costChg : null, roas: num(r.roas) ? r.roas : null, roasChg: num(r.roasChg) ? r.roasChg : null }));

// one row, 2 lines at 13: name | cost | ROAS, the changes under the values
const row = (r, h, cw) => {
  const vw = Math.round(cw * 0.3), live = r.status === "live";
  return Link(DASH, HStack({ spacing: 8, height: h, maxWidth: "infinity", align: "center" },
    t(r.name, 13, "semibold", LEFT),
    live ? VStack({ align: "trailing", spacing: 4, width: vw }, t(kr(r.cost), 13, "regular", { monospacedDigit: true, ...RIGHT, privacy: true }), chg(r.costChg, true, 13, { privacy: true })) : null,
    live ? VStack({ align: "trailing", spacing: 4, width: vw - 10 }, t(x(r.roas), 13, "semibold", { color: BLUE, monospacedDigit: true, ...RIGHT, privacy: true }), chg(r.roasChg, false, 13, { privacy: true })) : second(why(r), 13, { width: 2 * vw - 2, ...RIGHT })));
};
const dayTxt = at => new Intl.DateTimeFormat("nb-NO", { day: "numeric", month: "numeric" }).format(new Date(at));
const head = (title, at, ctx, font = 17, short) => Header({ height: 32, spacing: 8 }, t(old(ctx, at) ? (short ? short + " " + dayTxt(at) : title + " · per " + dayTxt(at)) : title, font, "semibold", { ...LEFT, minScale: 0.8 }));
const cols = cw => HStack({ spacing: 8, maxWidth: "infinity", height: 18 }, second("Kunde", 13, LEFT), second("Kostnad", 13, { width: Math.round(cw * 0.3), ...RIGHT }), second("ROAS", 13, { width: Math.round(cw * 0.3) - 10, ...RIGHT }));
const totals = rows => { const l = rows.filter(r => r.status === "live"), cost = l.reduce((s, r) => s + r.cost, 0), val = l.reduce((s, r) => s + r.cost * (r.roas || 0), 0); return { n: l.length, cost, roas: cost > 0 ? val / cost : null }; };
const old = (ctx, at) => num(at) && ctx.now - at > 36 * 3600000;
const empty = (ctx, msg) => VStack({ ...root, align: "center", spacing: 8 }, Icon("chart-bar", { font: 34, style: "duotone", color: BLUE, fill: BLUE }), t("Annonser", 15, "semibold"), second(msg, 13, { lineLimit: 2, textAlign: "center" }));
const hero = (T, w, ctx, at) => HStack({ spacing: 16, align: "top", width: w, height: 54, frameAlign: "leading" },
  VStack({ align: "leading", spacing: 2, ...LEFT }, old(ctx, at) ? HStack({ spacing: 4 }, second("Kostnad 28 d · per " + dayTxt(at), 15, { fixedSize: true })) : second("Kostnad totalt · 28 d", 15), t(kr(T.cost), 28, "bold", { accentable: true, minScale: 0.7, privacy: true })),
  VStack({ align: "trailing", spacing: 2 }, second("ROAS samlet", 15, { fixedSize: true }), t(num(T.roas) ? x(T.roas) : "–", 28, "bold", { color: BLUE, minScale: 0.7, privacy: true })));
const shareBlock = (rows, T, w) => VStack({ align: "leading", spacing: 10, width: w, frameAlign: "leading" }, second("Andel av kostnaden", 15),
  rows.filter(r => r.status === "live").map(r => { const sh = T.cost > 0 ? r.cost / T.cost : 0;
    return VStack({ align: "leading", spacing: 4 }, HStack({ spacing: 8, width: w }, t(r.name, 13, "semibold", LEFT), second(Math.round(sh * 100) + " %", 13, { monospacedDigit: true, privacy: true })),
      ZStack({ align: "leading", height: 10, width: w }, Capsule({ fill: { color: P("#181818", "#F2F2F2"), opacity: 0.15 }, width: w, height: 10 }), Capsule({ fill: BLUE, width: Math.max(10, w * sh), height: 10, privacy: true }))); }));

widget = {
  layout: 2,
  initialState: { rows: [], at: null },
  refreshMinutes: 360,
  async load(ctx) { const d = storage.get("data", null); ctx.state.rows = clean(d); const at = d && typeof d.at === "string" ? Date.parse(d.at) : NaN; ctx.state.at = isNaN(at) ? null : at; },
  render(ctx) {
    const f = ctx.family, cw = ctx.width - 40, ch = ctx.height - 40, rows = ctx.state.rows || [], at = ctx.state.at, col = { ...root, align: "leading", spacing: 0 };
    if (!rows.length) return empty(ctx, at ? "Ingen kunder i dataene" : "Tallene kommer i morgen tidlig");
    const T = totals(rows);
    if (f === "small") return VStack({ ...col, padding: { horizontal: 4, bottom: 4 } }, List({ id: "cust", spacing: 0 }, head("Ads 28 d", at, ctx, 15, "Ads"),
      rows.map(r => VStack({ align: "leading", spacing: 4, height: ch - 28, maxWidth: "infinity" },
        t(r.name, 15, "semibold", LEFT), Spacer({ minLength: 0 }),
        r.status === "live" ? VStack({ align: "leading", spacing: 4 },
          HStack({ spacing: 6 }, t(kr(r.cost), 15, "bold", { monospacedDigit: true, privacy: true })), chg(r.costChg, true, 13, { privacy: true }),
          HStack({ spacing: 6 }, t(x(r.roas), 13, "semibold", { color: BLUE, privacy: true }), chg(r.roasChg, false, 13, { privacy: true }))) : second(why(r), 13, { lineLimit: 2 })))));
    if (f === "medium") return VStack(col, List({ id: "cust", spacing: 0 }, head("Annonser · siste 28 dager", at, ctx, 15, "Annonser 28 d"), rows.map(r => row(r, Math.floor((ch - 32) / 2), cw))));
    if (f === "extraWide") { const w = (cw - 32) / 2;
      return HStack({ ...root, align: "top", spacing: 32 }, VStack({ align: "leading", spacing: 24, width: w, maxHeight: "infinity", frameAlign: "topLeading" }, hero(T, w, ctx, at), shareBlock(rows, T, w)),
        VStack({ align: "leading", spacing: 0, width: w, maxHeight: "infinity" }, List({ id: "cust", spacing: 0 }, rows.map(r => row(r, Math.floor(ch / 5), w))))); }
    const xl = f === "extraLarge", blk = xl ? 130 : 0, rh = Math.floor((ch - 54 - 12 - blk) / 5);
    return VStack(col, hero(T, cw, ctx, at), Spacer({ minLength: 12, maxHeight: 12 }), List({ id: "cust", spacing: 0 }, rows.map(r => row(r, rh, cw))), xl ? Spacer({ minLength: 16, maxHeight: 16 }) : null, xl ? shareBlock(rows, T, cw) : null);
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => { const T = totals(ctx.state.rows || []); return VStack({ spacing: 0 }, Text("ROAS", { font: 12, color: "secondary" }), Text(num(T.roas) ? nf(1).format(T.roas) + "x" : "–", { font: 17, weight: "semibold", lineLimit: 1, minScale: 0.6, privacy: true })); },
    rectangular: ctx => { const l = (ctx.state.rows || []).filter(r => r.status === "live").slice(0, 2);
      return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" }, Text("Ads · 28 dager", { font: 15, weight: "semibold", lineLimit: 1 }),
        l.length ? l.map(r => Text(r.name + " " + x(r.roas) + " · " + krShort(r.cost), { font: 15, lineLimit: 1, minScale: 0.6, privacy: true })) : Text("Ingen tall ennå", { font: 15, lineLimit: 1 })); },
    inline: ctx => { const T = totals(ctx.state.rows || []); return Text(num(T.roas) ? "Ads ROAS " + nf(1).format(T.roas) + "x · 28 d" : "Ads · ingen tall ennå"); },
  },
};
