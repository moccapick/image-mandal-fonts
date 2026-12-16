const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const P = (light, dark) => ({ light, dark });
const BLUE = P("#2743E3", "#8C97FF"), GOOD = P("#1E7B34", "#7FDCA6"), BAD = P("#B5352A", "#FF9E94");
const INK = P("#181818", "#F2F2F2"), GRAY = P("#181818B3", "#F2F2F2B3"), MUTED = P("#1818189E", "#F2F2F28C");
const root = { containerBackground: { linear: [P("#FFFFFF", "#1C1C1E"), P("#FFFFFF", "#1C1C1E")] }, tint: BLUE, color: INK, padding: 4, ...FULL };
const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: INK, lineLimit: 1, ...o });
const second = (s, font = 13, o = {}) => t(s, font, "regular", { color: GRAY, ...o });
const LEFT = { maxWidth: "infinity", frameAlign: "leading" };
const DASH = "https://claude.ai/artifact/AtvN8jcT3B3ESFioAZKLEU";
const num = v => typeof v === "number" && isFinite(v);
const nf = d => new Intl.NumberFormat("nb-NO", { minimumFractionDigits: d, maximumFractionDigits: d });
// 72,9k  8 412  1,2M
const kr = v => !num(v) ? "–" : Math.abs(v) >= 1e6 ? nf(1).format(v / 1e6) + "M" : Math.abs(v) >= 1e4 ? nf(1).format(v / 1000) + "k" : nf(0).format(Math.round(v));
const cpc = v => num(v) ? nf(2).format(v) : "–";
const pct = v => num(v) ? nf(0).format(v * 100) + " %" : "–";
// the metrics: key, label, format, a rise is good (+1), bad (-1) or neither (0), change in points
const MET = [["rev", "Omsetn.", kr, 1], ["ads", "Ads", kr, 0], ["cpa", "CPA", kr, -1], ["cpc", "CPC", cpc, -1], ["dg", "DG", pct, 1, true]];
const tone = (v, good) => !num(v) || Math.abs(v) < 0.0005 || !good ? MUTED : (v > 0) === (good > 0) ? GOOD : BAD;
const arrow = v => !num(v) ? " " : v > 0 ? "▲" : v < 0 ? "▼" : "±";
const chgTxt = (v, pp) => !num(v) ? " " : (v > 0 ? "+" : v < 0 ? "−" : "±") + (pp ? nf(1).format(Math.abs(v * 100)) + " pp" : Math.abs(v) >= 10 ? "999+ %" : nf(0).format(Math.abs(v * 100)) + " %");
const PERS = ["today", "wl", "wtd", "ml", "mtd"];
const key = s => s.per === "d" ? "today" : s.per + (s.td ? "td" : "l");
const why = r => r.status === "prep" ? "Klargjort · ikke live" : null;
const clean = d => (d && Array.isArray(d.rows) ? d.rows : []).filter(r => r && typeof r.name === "string").slice(0, 8)
  .map(r => ({ name: r.name, status: ["live", "noads", "prep"].includes(r.status) ? r.status : "noads", p: r.p && typeof r.p === "object" ? r.p : {} }));
const old = (ctx, at) => num(at) && ctx.now - at > 6 * 3600000;
const dayTxt = at => new Intl.DateTimeFormat("nb-NO", { day: "numeric", month: "numeric", hour: "2-digit", minute: "2-digit" }).format(new Date(at));
const perInfo = ctx => { const p = (ctx.state.periods || {})[key(ctx.state)] || {}; return { name: p.name || "", range: p.range || "" }; };
const sub = (ctx) => { const i = perInfo(ctx), at = ctx.state.at; return i.name + " · " + (old(ctx, at) ? "per " + dayTxt(at) : i.range); };

// controls: a flat pill, the chosen one in ink
const OFF = { color: INK, opacity: 0.08 }, GROUND = P("#FFFFFF", "#1C1C1E");
const SAY = { d: ["I dag, valgt", "I dag"], w: ["Uke, valgt", "Uke"], m: ["Måned, valgt", "Måned"] };
const seg = (p, on, w) => Button({ action: "per", args: { p }, style: "plain" },
  t(PLAB[p], 13, "semibold", { color: on ? GROUND : INK, width: w, height: 32, textAlign: "center", background: on ? INK : OFF, cornerRadius: 8, label: SAY[p][on ? 0 : 1] }));
const modeBtn = (s, w) => Button({ action: "mode", style: "plain", hidden: s.per === "d" },
  t(s.td ? "Hittil" : "Siste", 13, "semibold", { color: BLUE, width: w, height: 32, textAlign: "center", border: { color: { color: INK, opacity: 0.2 }, width: 1 }, cornerRadius: 8, label: s.td ? "Periode hittil, bytt til siste" : "Siste periode, bytt til hittil" }));
const SHORT = { today: "I dag", wl: "7 d", wtd: "Uka", ml: "28 d", mtd: "Måneden" };
const PLAB = { d: "I dag", w: "Uke", m: "Måned" };

// one value, and its change under it in extraLarge
const cell = (p, m, w, chg) => { const v = p[m[0]], c = p[m[0] + "C"];
  return VStack({ align: "trailing", spacing: 4, width: (w - 16) / 5 },
    t(m[2](v), 13, "regular", { monospacedDigit: true, color: num(v) ? INK : MUTED, privacy: true }),
    chg ? t(chgTxt(c, m[4]), 13, "regular", { color: tone(c, m[3]), monospacedDigit: true, privacy: true }) : null); };
const labels = w => HStack({ spacing: 4, height: 16 }, MET.map(m => second(m[1], 13, { width: (w - 16) / 5, textAlign: "trailing", frameAlign: "trailing" })));
const row = (r, k, h, w, chg) => Link(DASH, VStack({ align: "leading", spacing: 4, height: h, maxWidth: "infinity" },
  t(r.name, 13, "semibold", LEFT),
  why(r) ? second(why(r), 13, LEFT) : HStack({ spacing: 4 }, MET.map(m => cell(r.p[k] || {}, m, w, chg)))));
// medium: name and revenue, then the other values with their names
const line2 = (r, p) => why(r) ? why(r) : (r.status === "live" ? "Ads " + kr(p.ads) + "  CPA " + kr(p.cpa) + "  CPC " + cpc(p.cpc) + "  " : "Ads ikke koblet til  ") + "DG " + pct(p.dg);
const mrow = (r, k, h, stale, at) => { const p = r.p[k] || {};
  return Link(DASH, VStack({ align: "leading", spacing: 4, height: h, maxWidth: "infinity" },
    HStack({ spacing: 6 }, t(r.name, 13, "semibold", LEFT), why(r) ? null : t(kr(p.rev), 13, "semibold", { monospacedDigit: true, privacy: true }), why(r) ? null : stale ? second("per " + dayTxt(at), 13, { fixedSize: true }) : t(chgTxt(p.revC), 13, "regular", { color: tone(p.revC, 1), monospacedDigit: true, privacy: true })),
    second(line2(r, p), 13, { ...LEFT, privacy: true }))); };
const empty = msg => VStack({ ...root, align: "center", spacing: 8 }, Icon("storefront", { font: 34, style: "duotone", color: BLUE, fill: BLUE }), t("Butikker", 15, "semibold"), second(msg, 13, { lineLimit: 2, textAlign: "center" }));

widget = {
  layout: 2,
  initialState: { rows: [], periods: {}, at: null, per: "m", td: false, k: 0 },
  refreshMinutes: 60,
  async load(ctx) { const d = storage.get("data", null); ctx.state.rows = clean(d); ctx.state.periods = d && d.periods && typeof d.periods === "object" ? d.periods : {};
    const at = d && typeof d.at === "string" ? Date.parse(d.at) : NaN; ctx.state.at = isNaN(at) ? null : at; },
  actions: {
    per(ctx, a) { if (["d", "w", "m"].includes(a?.p)) ctx.state.per = a.p; },
    next(ctx) { ctx.state.per = { d: "w", w: "m", m: "d" }[ctx.state.per] || "m"; },
    mode(ctx) { ctx.state.td = !ctx.state.td; },
    step(ctx) { const k = (PERS.indexOf(key(ctx.state)) + 1) % 5, v = PERS[k]; ctx.state.per = v === "today" ? "d" : v[0]; ctx.state.td = v.endsWith("td"); },
  },
  leftOut: { small: ["per", "next", "mode"], medium: ["per", "step"], large: ["next", "step"], extraLarge: ["next", "step"] },
  render(ctx) {
    const f = ctx.family, s = ctx.state, cw = ctx.width - 40, ch = ctx.height - 40, rows = s.rows || [], k = key(s);
    if (!rows.length) return empty(s.at ? "Ingen butikker i dataene" : "Tallene kommer snart");
    const col = { ...root, align: "leading", spacing: 0 };
    if (f === "small") { const i = perInfo(ctx), stale = old(ctx, s.at);
      const kv = (l, v) => HStack({ spacing: 6, maxWidth: "infinity" }, second(l, 13, LEFT), t(v, 13, "regular", { monospacedDigit: true, privacy: true }));
      return VStack({ ...col, padding: { horizontal: 4, bottom: 4 } }, List({ id: "shops", spacing: 0 },
        Header({ height: 32 }, Button({ action: "step", style: "plain" }, t(SHORT[k] || "", 13, "semibold", { width: 80, height: 32, textAlign: "center", background: OFF, cornerRadius: 8 })), Spacer({ minLength: 0 })),
        rows.map(r => { const p = r.p[k] || {};
          return VStack({ align: "leading", spacing: 2, height: ch - 28, maxWidth: "infinity" },
            t(r.name, 13, "semibold", LEFT), Spacer({ minLength: 0 }),
            why(r) ? second(why(r), 13, { lineLimit: 2 }) : VStack({ align: "leading", spacing: 4 },
              kv("Omsetn.", kr(p.rev)), kv("Ads", kr(p.ads)), stale ? second("per " + dayTxt(s.at), 13, LEFT) : kv("CPA", kr(p.cpa)), kv("DG", pct(p.dg))));
        }))); }
    if (f === "medium") {
      return VStack(col, List({ id: "shops", spacing: 0 },
        Header({ height: 32, spacing: 8 }, Button({ action: "next", style: "plain" }, t(PLAB[s.per], 13, "semibold", { width: 76, height: 32, textAlign: "center", background: OFF, cornerRadius: 8 })),
          modeBtn(s, 76), Spacer({ minLength: 0 })),
        rows.map(r => mrow(r, k, Math.floor((ch - 32) / 2), old(ctx, s.at), s.at))));
    }
    const xl = f === "extraLarge", top = 32 + 8 + 18 + 4 + 16 + 4, rh = Math.min(xl ? 68 : 48, Math.floor((ch - top) / rows.length));
    return VStack(col,
      HStack({ spacing: 6, height: 32, maxWidth: "infinity" }, ["d", "w", "m"].map(p => seg(p, s.per === p, 64)), Spacer({ minLength: 8 }), modeBtn(s, 80)),
      Spacer({ minLength: 8, maxHeight: 8 }),
      second(sub(ctx), 13, { ...LEFT, height: 18 }), Spacer({ minLength: 4, maxHeight: 4 }),
      labels(cw), Spacer({ minLength: 4, maxHeight: 4 }),
      List({ id: "shops", spacing: 0 }, rows.map(r => row(r, k, rh, cw, xl))));
  },
  lockScreen: {
    circular: ctx => { const r = (ctx.state.rows || [])[0], p = r ? r.p.ml || {} : {}; return VStack({ spacing: 0 }, Text("DG", { font: 12, color: "secondary" }), Text(pct(p.dg), { font: 17, weight: "semibold", lineLimit: 1, minScale: 0.6, privacy: true })); },
    rectangular: ctx => { const l = (ctx.state.rows || []).filter(r => r.status === "live").slice(0, 2);
      return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" }, Text("Omsetning · 28 d", { font: 15, weight: "semibold", lineLimit: 1 }),
        l.length ? l.map(r => Text(r.name + " " + kr((r.p.ml || {}).rev) + " · DG " + pct((r.p.ml || {}).dg), { font: 15, lineLimit: 1, minScale: 0.6, privacy: true })) : Text("Ingen tall ennå", { font: 15, lineLimit: 1 })); },
    inline: ctx => { const r = (ctx.state.rows || [])[0], p = r ? r.p.ml || {} : {}; return Text(r && num(p.rev) ? r.name + " " + kr(p.rev) + " · 28 d" : "Butikker · ingen tall ennå"); },
  },
};
