// PivotTable engine for the lab (Excel's Insert › PivotTable, the phone version). Pure functions: no DOM, no dynamic code (formulas use the small parser below).
// A pivot "spec" is saved in wb.specs.pivots and the result is written to an output sheet, so it is saved, submitted
// and exported like a ToolPak output. Like Excel, the result is a snapshot: Refresh recomputes it from the data.
//
// spec = { id, src: "Sales!A1:L501", out: "P8.1", rows: ["Branch"], cols: "Payment_Method" | null,
//          values: [{ field, fn: "sum"|"count"|"average", show: "none"|"grand"|"col"|"row", name, fmt }],
//          group: { Sale_Date: "month" }, filters: { Payment_Method: ["GCash"] },
//          calc: [{ name: "Gross_Profit", formula: "=Total_Amount - Cost_Amount" }],
//          sort: { by: 0, dir: "desc" } | null, title }

export const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const FN_LABEL = { sum: "Sum", count: "Count", average: "Average" };

/** Excel serial (1900 system) -> {y, m (0-11), d} */
function serialDate(v) {
  const d = new Date(Date.UTC(1899, 11, 30) + Math.round(v * 86400000));
  return { y: d.getUTCFullYear(), m: d.getUTCMonth(), d: d.getUTCDate() };
}

/** Read the source range into {fields, records}. getValue(r, c) returns the computed cell value. */
export function readSource(getValue, g) {
  const fields = [];
  for (let c = g.c1; c <= g.c2; c++) fields.push(String(getValue(g.r1, c) ?? "").trim() || `Column${c - g.c1 + 1}`);
  const records = [];
  for (let r = g.r1 + 1; r <= g.r2; r++) {
    const rec = {};
    let any = false;
    fields.forEach((f, i) => { const v = getValue(r, g.c1 + i); rec[f] = v; if (v !== null && v !== "" && v !== undefined) any = true; });
    if (any) records.push(rec);
  }
  return { fields, records };
}

/** Is this field a date column? (numbers in Excel's date range + a date-like name, or the field is grouped) */
export function looksLikeDate(field, records) {
  if (!/date|day/i.test(field)) return false;
  const v = records.find((r) => typeof r[field] === "number");
  return !!v && v[field] > 20000 && v[field] < 80000;
}

// ---------------------------------------------------------------- calculated field formulas
/** Tokenize and evaluate "=A - B * (C / 2)" with identifiers replaced by numbers. No eval(). */
export function compileFormula(formula, known) {
  const src = String(formula || "").trim().replace(/^=/, "");
  const toks = [];
  const re = /\s*(?:(\d+(?:\.\d+)?)|([A-Za-z_][A-Za-z0-9_]*)|'([^']+)'|([-+*/()]))/y;
  let i = 0;
  while (i < src.length) {
    re.lastIndex = i;
    const m = re.exec(src);
    if (!m) {
      if (/^\s*$/.test(src.slice(i))) break;
      throw new Error(`Formula: I don't understand "${src.slice(i).trim()}"`);
    }
    i = re.lastIndex;
    if (m[1]) toks.push({ t: "n", v: Number(m[1]) });
    else if (m[2] || m[3]) {
      const name = m[2] || m[3];
      const hit = known.find((k) => k.toLowerCase() === name.toLowerCase());
      if (!hit) throw new Error(`Formula: there is no field called "${name}"`);
      toks.push({ t: "id", v: hit });
    } else toks.push({ t: m[4] });
  }
  if (!toks.length) throw new Error("Formula: type a formula such as =Total_Amount - Cost_Amount");
  let p = 0;
  const peek = () => toks[p], eat = (t) => { if (!toks[p] || toks[p].t !== t) throw new Error("Formula: check the brackets and signs"); p++; };
  // expr := term (('+'|'-') term)* ; term := factor (('*'|'/') factor)* ; factor := num | id | '(' expr ')' | '-' factor
  const expr = () => { let n = term(); while (peek() && (peek().t === "+" || peek().t === "-")) { const o = toks[p++].t; const r = term(); const l = n; n = o === "+" ? (e) => l(e) + r(e) : (e) => l(e) - r(e); } return n; };
  const term = () => { let n = factor(); while (peek() && (peek().t === "*" || peek().t === "/")) { const o = toks[p++].t; const r = factor(); const l = n; n = o === "*" ? (e) => l(e) * r(e) : (e) => { const d = r(e); return d === 0 ? NaN : l(e) / d; }; } return n; };
  const factor = () => {
    const t = toks[p];
    if (!t) throw new Error("Formula: it ends too early");
    if (t.t === "n") { p++; return () => t.v; }
    if (t.t === "id") { p++; return (e) => e(t.v); }
    if (t.t === "-") { p++; const f = factor(); return (e) => -f(e); }
    if (t.t === "(") { p++; const n = expr(); eat(")"); return n; }
    throw new Error("Formula: check the brackets and signs");
  };
  const fn = expr();
  if (p !== toks.length) throw new Error("Formula: check the brackets and signs");
  return { fn, uses: toks.filter((t) => t.t === "id").map((t) => t.v) };
}

// ---------------------------------------------------------------- the engine
/** Compute a pivot. Returns { grid: [[cell]], fmts: [[numFmt]], styles: [[style]], info } where grid is the sheet content. */
export function computePivot(src, spec) {
  const { fields, records } = src;
  const calc = (spec.calc || []).map((c) => ({ ...c }));
  const allNames = [...fields];
  for (const c of calc) {
    if (allNames.some((n) => n.toLowerCase() === c.name.toLowerCase())) throw new Error(`"${c.name}" is already a field name. Choose another name.`);
    c.compiled = compileFormula(c.formula, allNames);
    allNames.push(c.name);
  }
  const isCalc = (f) => calc.some((c) => c.name === f);
  const group = spec.group || {};
  const label = (field, v) => {
    if (group[field] === "month" && typeof v === "number") return MONTHS[serialDate(v).m];
    if (v === null || v === undefined || v === "") return "(blank)";
    return v;
  };
  const sortKey = (field, lab, sample) => {
    if (group[field] === "month") return MONTHS.indexOf(lab);
    return sample;
  };
  // filters (slicers)
  const filt = Object.entries(spec.filters || {}).filter(([, items]) => items && items.length);
  const recs = records.filter((r) => filt.every(([f, items]) => items.map(String).includes(String(label(f, r[f])))));

  const rowsF = (spec.rows || []).filter(Boolean);
  const colF = spec.cols || null;
  const values = spec.values || [];
  if (!values.length) throw new Error("Put at least one field in Values.");
  for (const f of [...rowsF, colF].filter(Boolean)) if (!fields.includes(f)) throw new Error(`There is no field "${f}" in the data.`);
  for (const v of values) if (!allNames.includes(v.field)) throw new Error(`There is no field "${v.field}" in the data.`);

  // accumulate: key = rowKey||colKey -> per base field {sum, n (numeric count), cnt (non-blank count)}
  const numFields = new Set();
  for (const v of values) {
    if (isCalc(v.field)) {
      const walk = (n) => { const c = calc.find((x) => x.name === n); if (c) c.compiled.uses.forEach(walk); else numFields.add(n); };
      walk(v.field);
    } else numFields.add(v.field);
  }
  const acc = new Map();
  const bucket = (rk, ck) => {
    const k = rk + "\u0001" + ck;
    let b = acc.get(k);
    if (!b) { b = {}; for (const f of numFields) b[f] = { sum: 0, n: 0, cnt: 0 }; acc.set(k, b); }
    return b;
  };
  const rowItems = new Map(), colItems = new Map();
  const SEP = "\u0002";
  for (const r of recs) {
    const rl = rowsF.map((f) => label(f, r[f]));
    const rk = rl.join(SEP);
    if (!rowItems.has(rk)) rowItems.set(rk, { labels: rl, keys: rowsF.map((f, i) => sortKey(f, rl[i], r[f])) });
    const cl = colF ? label(colF, r[colF]) : "";
    if (colF && !colItems.has(cl)) colItems.set(cl, sortKey(colF, cl, r[colF]));
    for (const ck of colF ? [cl, "\u0003"] : ["\u0003"]) {
      for (const rkk of [rk, "\u0003"]) {
        const b = bucket(rkk, ck);
        for (const f of numFields) {
          const v = r[f];
          if (v !== null && v !== undefined && v !== "") b[f].cnt++;
          if (typeof v === "number") { b[f].sum += v; b[f].n++; }
        }
      }
    }
  }
  const cmp = (a, b) => (typeof a === "number" && typeof b === "number" ? a - b : String(a).localeCompare(String(b), "en", { numeric: true }));
  let rowList = [...rowItems.entries()].sort((a, b) => {
    for (let i = 0; i < rowsF.length; i++) { const d = cmp(a[1].keys[i], b[1].keys[i]); if (d) return d; }
    return 0;
  }).map(([k, v]) => ({ key: k, labels: v.labels }));
  const colList = colF ? [...colItems.entries()].sort((a, b) => cmp(a[1], b[1])).map(([k]) => k) : [];
  const GT = "\u0003";

  const raw = (rk, ck, v) => {
    const b = acc.get(rk + "\u0001" + ck);
    if (!b) return null;
    if (isCalc(v.field)) {
      const c = calc.find((x) => x.name === v.field);
      const env = (name) => {
        const cc = calc.find((x) => x.name === name);
        if (cc) return cc.compiled.fn(env);
        return b[name] ? b[name].sum : 0;
      };
      return c.compiled.fn(env);                 // Excel: a calculated field always works on the SUMS
    }
    const s = b[v.field];
    if (v.fn === "count") return s.cnt;
    if (v.fn === "average") return s.n ? s.sum / s.n : null;
    return s.sum;
  };
  const shown = (rk, ck, v) => {
    const x = raw(rk, ck, v);
    if (x === null || !v.show || v.show === "none") return x;
    const base = v.show === "grand" ? raw(GT, GT, v) : v.show === "col" ? raw(GT, ck, v) : raw(rk, GT, v);
    return base ? x / base : null;
  };
  if (spec.sort && values[spec.sort.by || 0]) {
    const sv = values[spec.sort.by || 0];
    const dir = spec.sort.dir === "asc" ? 1 : -1;
    rowList = rowList.sort((a, b) => dir * ((raw(a.key, GT, sv) ?? -Infinity) - (raw(b.key, GT, sv) ?? -Infinity)));
  }

  // ---------------------------------------------------------------- layout (tabular form, like Excel's)
  const vname = (v) => v.name || `${isCalc(v.field) ? "Sum" : FN_LABEL[v.fn || "sum"]} of ${v.field}`;
  // automatic format: % for Show Values As and for a calculated field that divides (a ratio such as Margin)
  const ratio = (v) => isCalc(v.field) && /\//.test(calc.find((c) => c.name === v.field).formula);
  const vfmt = (v) => v.fmt || (v.show && v.show !== "none" ? "0.0%" : ratio(v) ? "0.0%" : v.fn === "count" && !isCalc(v.field) ? "0" : "#,##0.00");
  const grid = [], fmts = [], styles = [];
  const push = (row, f, s) => { grid.push(row); fmts.push(f || row.map(() => "")); styles.push(s || row.map(() => "")); };
  push([spec.title || "PivotTable"], [""], ["b"]);
  const filtTxt = filt.length ? "Filter: " + filt.map(([f, it]) => `${f} = ${it.join(", ")}`).join("  ·  ") : "Filter: (All)";
  push([filtTxt], [""], ["m"]);
  const head = [...(rowsF.length ? rowsF.map((f) => (group[f] === "month" ? "Months" : f)) : [""])];
  const headF = head.map(() => "");
  const cols = [];                                  // [{ck, v}]
  if (colF) {
    for (const v of values) for (const ck of [...colList, GT]) cols.push({ ck, v });
    for (const c of cols) {
      const cl = c.ck === GT ? "Grand Total" : (group[colF] === "month" ? c.ck : c.ck);
      head.push(values.length > 1 ? `${cl} · ${vname(c.v)}` : String(cl));
      headF.push("");
    }
  } else for (const v of values) { cols.push({ ck: GT, v }); head.push(vname(v)); headF.push(""); }
  if (colF) push([values.length > 1 ? "Values" : vname(values[0]), ...Array(rowsF.length ? rowsF.length - 1 : 0).fill(""), `${group[colF] === "month" ? "Months" : colF} ▸`], null, ["m"]);
  push(head, headF, head.map(() => "h"));
  const lead = Math.max(1, rowsF.length);
  for (const r of rowList) {
    const row = [...(rowsF.length ? r.labels : [""])], f = row.map(() => ""), s = row.map(() => "");
    for (const c of cols) { row.push(shown(r.key, c.ck, c.v)); f.push(vfmt(c.v)); s.push(""); }
    push(row, f, s);
  }
  const tot = ["Grand Total", ...Array(lead - 1).fill("")], totF = tot.map(() => ""), totS = tot.map(() => "t");
  for (const c of cols) { tot.push(shown(GT, c.ck, c.v)); totF.push(vfmt(c.v)); totS.push("t"); }
  push(tot, totF, totS);
  return { grid, fmts, styles, info: { records: recs.length, of: records.length, rowItems: rowList.length, colItems: colList.length } };
}

/** Distinct items of a field (with month grouping applied), sorted like the pivot shows them. */
export function fieldItems(src, field, group) {
  const set = new Map();
  for (const r of src.records) {
    const v = r[field];
    const lab = (group || {})[field] === "month" && typeof v === "number" ? MONTHS[serialDate(v).m] : (v === null || v === undefined || v === "" ? "(blank)" : v);
    if (!set.has(String(lab))) set.set(String(lab), (group || {})[field] === "month" ? MONTHS.indexOf(lab) : lab);
  }
  return [...set.entries()].sort((a, b) => (typeof a[1] === "number" && typeof b[1] === "number" ? a[1] - b[1] : String(a[1]).localeCompare(String(b[1])))).map(([k]) => k);
}
