/** The screens. The state is `inputs`; every control registers an updater, run after each change. */

import { chart, isZoomed, WHOLE } from "./chart.js";
import { estimate, Results } from "./estimate.js";
import HELP from "./help.js";
import * as m from "./model.js";
import * as sync from "./sync.js";

const $ = (selector) => document.querySelector(selector);

/** An element: `h("p", { class: "quiet" }, "text", child)`. */
function h(tag, attributes = {}, ...children) {
  const element = document.createElement(tag);
  for (const [name, value] of Object.entries(attributes)) {
    if (name.startsWith("on")) element.addEventListener(name.slice(2), value);
    else if (value !== false && value != null) element.setAttribute(name, value === true ? "" : value);
  }
  element.append(...children.filter((c) => c != null));
  return element;
}

const ICONS = {
  about: ["0 -960 960 960", "M478,-240q21,0 35.5,-14.500q14.500,-14.500 14.500,-35.500q0,-21 -14.500,-35.500q-14.500,-14.500 -35.500,-14.500q-21,0 -35.500,14.500q-14.500,14.500 -14.500,35.500q0,21 14.500,35.500q14.500,14.500 35.500,14.500zM442,-394h74q0,-33 7.500,-52q7.500,-19 42.500,-52q26,-26 41,-49.500q15,-23.500 15,-56.500q0,-56 -41,-86q-41,-30 -97,-30q-57,0 -92.500,30q-35.500,30 -49.500,72l66,26q5,-18 22.500,-39q17.500,-21 53.500,-21q32,0 48,17.500q16,17.500 16,38.500q0,20 -12,37.500q-12,17.500 -30,32.500q-44,39 -54,59q-10,20 -10,73zM480,-80q-83,0 -156,-31.500q-73,-31.500 -127,-85.500q-54,-54 -85.500,-127q-31.500,-73 -31.500,-156q0,-83 31.500,-156q31.500,-73 85.500,-127q54,-54 127,-85.500q73,-31.500 156,-31.500q83,0 156,31.500q73,31.500 127,85.500q54,54 85.500,127q31.500,73 31.500,156q0,83 -31.500,156q-31.500,73 -85.500,127q-54,54 -127,85.500q-73,31.500 -156,31.500zM480,-160q134,0 227,-93q93,-93 93,-227q0,-134 -93,-227q-93,-93 -227,-93q-134,0 -227,93q-93,93 -93,227q0,134 93,227q93,93 227,93z"],
  back: ["0 0 24 24", "M20,11H7.83l5.59,-5.59L12,4l-8,8l8,8l1.41,-1.41L7.83,13H20V11z"],
  locked: ["0 0 24 24", "M18,8h-1V6c0,-2.76 -2.24,-5 -5,-5S7,3.24 7,6v2H6c-1.1,0 -2,0.9 -2,2v10c0,1.1 0.9,2 2,2h12c1.1,0 2,-0.9 2,-2V10C20,8.9 19.1,8 18,8zM12,17c-1.1,0 -2,-0.9 -2,-2s0.9,-2 2,-2s2,0.9 2,2S13.1,17 12,17zM15.1,8H8.9V6c0,-1.71 1.39,-3.1 3.1,-3.1s3.1,1.39 3.1,3.1V8z"],
  unlocked: ["0 0 24 24", "M12,17c1.1,0 2,-0.9 2,-2s-0.9,-2 -2,-2s-2,0.9 -2,2S10.9,17 12,17zM18,8h-1V6c0,-2.76 -2.24,-5 -5,-5S7,3.24 7,6h1.9c0,-1.71 1.39,-3.1 3.1,-3.1s3.1,1.39 3.1,3.1v2H6c-1.1,0 -2,0.9 -2,2v10c0,1.1 0.9,2 2,2h12c1.1,0 2,-0.9 2,-2V10C20,8.9 19.1,8 18,8zM18,20H6V10h12V20z"],
  gear: ["0 0 24 24", "M19.14,12.94c0.04,-0.3 0.06,-0.61 0.06,-0.94c0,-0.32 -0.02,-0.64 -0.07,-0.94l2.03,-1.58c0.18,-0.14 0.23,-0.41 0.12,-0.61l-1.92,-3.32c-0.12,-0.22 -0.37,-0.29 -0.59,-0.22l-2.39,0.96c-0.5,-0.38 -1.03,-0.7 -1.62,-0.94L14.4,2.81c-0.04,-0.24 -0.24,-0.41 -0.48,-0.41h-3.84c-0.24,0 -0.43,0.17 -0.47,0.41L9.25,5.35C8.66,5.59 8.12,5.92 7.63,6.29L5.24,5.33c-0.22,-0.08 -0.47,0 -0.59,0.22L2.74,8.87C2.62,9.08 2.66,9.34 2.86,9.48l2.03,1.58C4.84,11.36 4.8,11.69 4.8,12s0.02,0.64 0.07,0.94l-2.03,1.58c-0.18,0.14 -0.23,0.41 -0.12,0.61l1.92,3.32c0.12,0.22 0.37,0.29 0.59,0.22l2.39,-0.96c0.5,0.38 1.03,0.7 1.62,0.94l0.36,2.54c0.05,0.24 0.24,0.41 0.48,0.41h3.84c0.24,0 0.44,-0.17 0.47,-0.41l0.36,-2.54c0.59,-0.24 1.13,-0.56 1.62,-0.94l2.39,0.96c0.22,0.08 0.47,0 0.59,-0.22l1.92,-3.32c0.12,-0.22 0.07,-0.47 -0.12,-0.61L19.14,12.94zM12,15.6c-1.98,0 -3.6,-1.62 -3.6,-3.6s1.62,-3.6 3.6,-3.6s3.6,1.62 3.6,3.6S13.98,15.6 12,15.6z"],
};

function icon(name) {
  const [box, path] = ICONS[name];
  const make = (tag, attributes) => {
    const element = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, value);
    return element;
  };
  const svg = make("svg", { viewBox: box, "aria-hidden": "true" });
  svg.append(make("path", { d: path }));
  return svg;
}

// --- State ------------------------------------------------------------------

/** Kept in this browser only. A browser that refuses storage still works, until it is closed. */
const store = {
  get(key) {
    try { return JSON.parse(localStorage.getItem(`fajrant.${key}`)); } catch { return null; }
  },
  set(key, value) {
    try {
      if (value === null) localStorage.removeItem(`fajrant.${key}`);
      else localStorage.setItem(`fajrant.${key}`, JSON.stringify(value));
    } catch { /* private mode */ }
  },
};

let inputs = m.withDefaults(store.get("changes"));
/** When each setting was changed, for the sync. */
let times = store.get("times") ?? (m.isExample(inputs) ? {} : m.stamped({}, inputs, inputs, 1));
let locked = store.get("locked") === true; // of this device: not synced
let monthly = store.get("monthly") === true;
let result = null; // the last summary shown
let selected = null; // a picked age, as an index
let view = WHOLE;
const updaters = [];

function keep(next, nextTimes) {
  [inputs, times] = [next, nextTimes];
  store.set("changes", m.settingsOf(inputs));
  store.set("times", times);
}
/** A change made here. `all` marks every setting as changed: a reset, or figures from a link. */
function setInputs(next, all = false) {
  keep(next, m.stamped(times, inputs, next, Date.now(), all));
  calculate();
  update();
  syncSoon();
}
const set = (key, value) => setInputs({ ...inputs, [key]: value });
const update = () => updaters.forEach((f) => f());

// --- The engine: an estimate at once, the full result when it is ready -------

let wanted = 0, shown = 0, exact = false;
/** Results by settings: going back to earlier settings shows what was there, at once. */
const roughs = new Results(200), fulls = new Results(200);
let wantedKey, known = null; // the last settings with both results, to correct estimates by

function runner(paths, wait, results, done) {
  const worker = new Worker(new URL("worker.js", import.meta.url), { type: "module" });
  let running = null, next = null, timer;
  const go = () => {
    if (running || !next) return;
    [running, next] = [next, null];
    worker.postMessage({ id: running.id, inputs: { ...running.inputs, n_paths: paths } });
  };
  const finish = (summary) => {
    const { id, key } = running;
    running = null;
    if (!summary.error) results.set(key, summary);
    done(id, key, summary);
    go();
  };
  worker.onmessage = ({ data }) => finish(data.summary);
  worker.onerror = () => running && finish({ error: "The engine could not start. Try reloading the page." });
  /** Without a job: forget the one that waits. */
  return (job) => {
    next = job;
    clearTimeout(timer);
    if (job) timer = setTimeout(go, wait);
  };
}

function learn(key) {
  if (roughs.has(key) && fulls.has(key)) known = { rough: roughs.get(key), full: fulls.get(key) };
}

function show(id, summary, isExact) {
  [shown, exact] = [id, isExact];
  if (!summary.error) result = summary;
  document.querySelectorAll("p.error").forEach((e) => { e.hidden = !summary.error; e.textContent = summary.error ?? ""; });
  update();
}
const rough = runner(250, 0, roughs, (id, key, summary) => {
  if (id > shown) show(id, estimate(summary, known), false);
  learn(key);
});
const full = runner(inputs.n_paths, 120, fulls, (id, key, summary) => {
  learn(key);
  if (id === wanted) show(id, summary, true);
});

function calculate() {
  const engineInputs = m.toEngine(inputs), key = JSON.stringify(engineInputs);
  if (key === wantedKey) return;
  wantedKey = key;
  const job = { id: ++wanted, key, inputs: engineInputs };
  const before = fulls.get(key);
  rough(before ? null : job);
  full(before ? null : job);
  if (before) {
    learn(key);
    show(wanted, before, true);
  }
}

// --- Controls ----------------------------------------------------------------

const aboutButton = (topic) =>
  h("button", { class: "about", type: "button", "aria-label": `About: ${topic}`, onclick: () => go({ help: topic }) }, icon("about"));

const label = (text, id) =>
  h("span", { class: "label" }, h("label", { for: id }, text), HELP[text] ? aboutButton(text) : null);

let ids = 0;

/** A control that the padlock turns off, or `unused`, when it makes no difference. */
function lockable(control, unused = () => false) {
  const box = h("span", { class: "lockable" }, control);
  // Trying to change it then: show why nothing happens.
  box.addEventListener("click", () => {
    if (locked) document.querySelectorAll(".lock").forEach((b) => b.classList.toggle("nudge", b.checkVisibility()));
  });
  updaters.push(() => { control.disabled = locked || unused(); });
  return box;
}

/** A slider over fixed values. A stored value in between is shown as it is until the slider moves. */
function slider(text, { options, value, format, change, hint, unused = () => false }) {
  const id = `c${ids++}`;
  const output = h("output", { for: id });
  const small = hint && h("small");
  const input = h("input", { type: "range", id, min: 0, step: 1, oninput: () => change(options()[input.valueAsNumber]) });
  const element = h("div", {}, h("div", { class: "row" }, label(text, id), output), lockable(input, unused), small);
  updaters.push(() => {
    const all = options(), now = value();
    element.hidden = all.length < 2;
    if (element.hidden) return;
    const at = all.reduce((best, x, i) => (Math.abs(x - now) < Math.abs(all[best] - now) ? i : best), 0);
    input.max = all.length - 1;
    input.value = at;
    input.style.setProperty("--at", `${(100 * at) / (all.length - 1)}%`);
    output.textContent = format(now);
    input.setAttribute("aria-valuetext", output.textContent);
    if (small) small.textContent = hint();
  });
  return element;
}

const simple = (key, text, options, format, hint, unused) =>
  slider(text, { unused, options: () => (typeof options === "function" ? options() : options), value: () => inputs[key], format, change: (x) => set(key, x), hint });

function switcher(text, get, change) {
  const id = `c${ids++}`;
  const input = h("input", { type: "checkbox", role: "switch", class: "switch", id, onchange: () => change(input.checked) });
  updaters.push(() => { input.checked = get(); });
  return h("div", { class: "row" }, label(text, id), lockable(input));
}

/** A number to type. `factor` turns the stored value into the one typed (100 for percentages). */
function amount(key, text, hint, { format = m.exact, factor = 1, max = 1e8 } = {}) {
  const id = `c${ids++}`;
  const small = h("small", { id: `${id}h` }, hint);
  const field = h("div", { class: "field" });
  const input = h("input", {
    id, type: "text", inputmode: "decimal", autocomplete: "off", enterkeyhint: "done", "aria-describedby": `${id}h`,
    onfocus: () => { input.value = m.number(inputs[key] * factor); input.select(); },
    oninput: () => {
      const typed = m.parse(input.value);
      const valid = typed !== null && typed <= max;
      field.classList.toggle("bad", !valid);
      input.setAttribute("aria-invalid", !valid);
      if (valid) set(key, typed / factor);
      // Repeats the number as it was understood, which shows a zero too many.
      small.textContent = valid ? `${format(inputs[key])}. ${hint}` : `Not a possible number: ${format(inputs[key])} is kept.`;
    },
    onblur: () => { field.classList.remove("bad"); input.removeAttribute("aria-invalid"); small.textContent = hint; input.value = format(inputs[key]); },
    onkeydown: (e) => { if (e.key === "Enter") input.blur(); },
  });
  field.append(lockable(input));
  updaters.push(() => { if (document.activeElement !== input) input.value = format(inputs[key]); });
  return h("div", {}, h("div", { class: "row" }, label(text, id), field), small);
}

/** One of a few `options`: [value, text]. */
function choice(key, text, options, hint) {
  const id = `c${ids++}`;
  const select = h("select", { id, onchange: () => set(key, select.value) }, ...options.map(([value, name]) => h("option", { value }, name)));
  const small = h("small");
  updaters.push(() => { select.value = inputs[key]; small.textContent = hint(); });
  return h("div", {}, h("div", { class: "row" }, label(text, id), h("div", { class: "field" }, lockable(select))), small);
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** A month and a year; `from` and `to` are years from now. */
function monthField(key, text, from, to) {
  const id = `c${ids++}`;
  const month = h("select", { id, onchange: () => read() }, ...MONTHS.map((name, i) => h("option", { value: i + 1 }, name)));
  const year = h("input", { type: "text", inputmode: "numeric", maxlength: 4, autocomplete: "off", enterkeyhint: "done", "aria-label": `${text}, year`,
    onfocus: () => year.select(), oninput: () => read(), onblur: () => { bad(false); fill(); },
    onkeydown: (e) => { if (e.key === "Enter") year.blur(); } });
  const field = h("div", { class: "field" }, lockable(year));
  const small = h("small", { hidden: true });
  const show = (d) => `${MONTHS[d.month - 1]} ${d.year}`;
  const now = m.thisMonth();
  const limit = (years) => ({ year: now.year + years, month: now.month });
  const bad = (is) => { field.classList.toggle("bad", is); small.hidden = !is; };
  const fill = () => { const d = m.parseMonth(inputs[key]); month.value = d.month; year.value = d.year; };
  function read() {
    const d = { year: /^\d{4}$/.test(year.value) ? Number(year.value) : NaN, month: Number(month.value) };
    const valid = m.yearsBetween(limit(from), d) >= 0 && m.yearsBetween(d, limit(to)) >= 0;
    bad(!valid);
    small.textContent = `From ${show(limit(from))} to ${show(limit(to))}; ${show(m.parseMonth(inputs[key]))} is kept.`;
    if (valid) set(key, m.formatMonth(d));
  }
  updaters.push(() => { if (![month, year].includes(document.activeElement)) fill(); });
  return h("div", {}, h("div", { class: "row" }, label(text, id), h("div", { class: "month" }, h("div", { class: "field" }, lockable(month)), field)), small);
}

/** Shows `elements` only while `when()`. */
function only(when, ...elements) {
  const box = h("div", {}, ...elements);
  box.style.padding = 0;
  for (const e of elements) e.style.padding = "8px 0";
  updaters.push(() => { box.hidden = !when(); });
  return box;
}

const section = (title, ...rows) => h("section", {}, h("h2", {}, title), h("div", { class: "card" }, ...rows));

// --- The plan ------------------------------------------------------------------

function buildChoices() {
  // Ages still to come, after "already" if that can be; nothing to choose past the AOW age.
  const age = (key, text, from, already, value) => slider(text, {
    options: () => (m.pastAow(inputs) ? [] : [
      ...(m.age(inputs) >= from ? [m.ALREADY] : []),
      ...m.range(Math.max(from, Math.floor(m.age(inputs)) + 1), inputs.aow_age, 0.5).filter((x) => x < inputs.aow_age), m.AT_AOW]),
    value: () => (inputs[key] >= inputs.aow_age ? m.AT_AOW : value()),
    format: (x) => (x === m.ALREADY ? already : m.number(Math.min(x, inputs.aow_age))), change: (x) => set(key, x) });
  const working = (values) => () => (m.pastAow(inputs) ? [] : values());
  const unused = () => m.stopped(inputs);
  const room = () => result?.lijfrente_room ?? 13_000; // until the first result
  $("#choices").append(
    age("stop_age", "Stop working at", 0, "now", () => (m.stopped(inputs) ? m.ALREADY : inputs.stop_age)),
    age("abp_start", "ABP from", 60, "already paid", () => inputs.abp_start),
    simple("leverage", "Leverage", m.range(20, 33).map((x) => x / 20), (x) => `${m.number(x)}x`),
    simple("savings_per_month", "Savings per month", working(() => m.range(0, 5000, 100)), m.exact, null, unused),
    simple("equity_shift", "Future stock returns", m.range(-8, 4).map((x) => x / 200),
      (x) => (x === 0 ? "as in the past" : `${m.number(Math.abs(x) * 100)}%/yr ${x > 0 ? "higher" : "lower"}`)),
    slider("Lijfrente per year", {
      unused,
      options: working(() => [...m.range(0, 35_000, 1000).filter((x) => x < room()), m.LIJFRENTE_MAX]),
      value: () => (inputs.lijfrente_per_year >= room() ? m.LIJFRENTE_MAX : inputs.lijfrente_per_year),
      format: (x) => (x < m.LIJFRENTE_MAX ? m.exact(x) : result ? `max, ${m.exact(Math.floor(room()))}` : "max"),
      change: (x) => set("lijfrente_per_year", x),
    }),
  );
}

const draw = chart($("#chart"), {
  pick: (index) => { selected = index; updateResults(); },
  view: (next) => { view = next; updateResults(); },
});

/** Whether the spending shown starts today, without a time of work before it. */
const startsNow = () => result.spending[0].age === result.savings[0].age;
/** "at 60" for a row of the spending. Someone of 75 years and 4 months now is "now", then "at 76". */
const when = (i) => (!startsNow() ? `at ${m.shortAge(result.spending[i].age)}` : i === 0 ? "now" : `at ${Math.floor(result.spending[i].age + 1e-6)}`);

function updateResults() {
  const waiting = shown < wanted || !exact;
  $("#busy").classList.toggle("on", waiting);
  $("#results").classList.toggle("estimate", waiting);
  $("#example").hidden = !m.isExample(inputs);
  if (!result) return;
  const per = monthly ? 12 : 1, money = monthly ? m.euros : m.k;
  const rows = result.spending.map((r) => (
    { age: r.age, p5: r.p5 / per, p25: r.p25 / per, p50: r.p50 / per, p75: r.p75 / per, p95: r.p95 / per }));
  if (selected !== null) selected = Math.min(selected, rows.length - 1);
  const row = rows[selected ?? 0], floor = inputs.floor / per;
  $("#when").textContent = `Spending ${when(selected ?? 0)}`;
  $("#amount").textContent = money(row.p50);
  $("#likely span").textContent = `90% chance of ${money(row.p5)} to ${money(row.p95)}`;
  $("#average span").textContent = `Average over retirement: ${money(result.average_spending / per)}`;
  $("#floorkey").textContent = `- - ${money(floor)}`;
  $("#floorkey").hidden = isZoomed(view); // makes room for the button
  $("#whole").hidden = !isZoomed(view);
  $("#below").textContent = `Ever under ${money(floor)}: ${m.percent(result.below_floor)} chance`;
  $("#savings").textContent = `Savings ${startsNow() ? "now" : "when stopping"}: ${m.k(result.savings_at_stop)}`;
  $("#outcome").textContent = `${money(rows[0].p50)}${monthly ? "/mo" : "/yr"} ${when(0)}`;
  draw({ rows, floor, selected, view });
}

// --- Settings --------------------------------------------------------------------

/** How the savings are divided, now and when stopping. */
function split() {
  if (!result) return [];
  const line = (when, share) => {
    if (share == null) return [];
    const etfs = Math.round(share * 100);
    return [`${when}: ${etfs}% stock ETFs, ${100 - etfs}% safe`];
  };
  return [...line("Savings now", result.etf_share_now),
          ...(startsNow() ? [] : line(`At ${m.shortAge(result.spending[0].age)}, typically`, result.etf_share_at_stop))];
}

function buildSettings() {
  const where = h("small");
  updaters.push(() => {
    where.textContent = "Amounts are in today's euros. " + (connection
      ? `Your figures are in this browser and in ${place()} on GitHub.`
      : "Your figures stay in this browser: they are not sent anywhere.");
  });
  const reset = confirmed("Reset everything", () => `Back to the example figures${connection ? ", also on your other devices" : ""}?`, "Reset",
    () => setInputs(m.withDefaults(), true));
  updaters.push(() => reset.querySelectorAll("button").forEach((b) => { b.disabled = locked; }));
  const ends = h("div", { id: "end" },
    where,
    confirmed("Copy a link with my figures", "The link contains your figures. Keep it to yourself.", "Copy", copyLink),
    reset,
    h("small", {}, "An estimate, not advice. Based on MSCI and Ken French returns, Eurostat inflation and the Jordà-Schularick-Taylor " +
      "Macrohistory Database."));
  $("#sections").append(
    h("p", { class: "error", role: "alert", hidden: true }),
    section("You",
      monthField("born", "Born", -105, -18),
      choice("sex", "Sex", [["unset", "Not set"], ["man", "Man"], ["woman", "Woman"]],
        () => (result ? `Your savings last until you are ${m.number(result.plan_until)}.` : "")),
      only(() => !m.stopped(inputs), amount("salary", "Gross salary a year", "With holiday allowance and end-of-year bonus.")),
      amount("portfolio", "Investments", "Your ETF portfolio today, with cash waiting to be invested.")),
    section("Pensions, gross a year",
      simple("aow_age", "AOW starts at", () => (m.age(inputs) < 70 ? m.range(268, 280).map((x) => x / 4) : []), m.yearsAndMonths),
      amount("aow", "AOW", "What you expect, or get now, with holiday allowance. See mijnpensioenoverzicht.nl."),
      only(() => m.getsAbp(inputs), amount("abp_built_up", "ABP paid now", "What you get, before tax.")),
      only(() => !m.getsAbp(inputs), amount("abp_built_up", "ABP so far", "If you stop building up now. See mijnpensioenoverzicht.nl.")),
      only(() => !m.getsAbp(inputs) && !m.stopped(inputs),
        amount("abp_to_reach", "ABP if you keep working", "If you work until the AOW age. See mijnpensioenoverzicht.nl.")),
      only(() => !m.stopped(inputs), amount("factor_a", "Factor A", "See your yearly pension statement (UPO).")),
      amount("lijfrente_balance", "Lijfrente balance", "What is in your lijfrente account today. The plan pays it out over 20 years from the AOW age.")),
    section("Home",
      switcher("I own my home", () => inputs.own_home, (x) => set("own_home", x)),
      only(() => inputs.own_home,
        amount("home_woz", "WOZ value", "For the whole home. See wozwaardeloket.nl."),
        amount("home_payment", "Mortgage payment a month", "Interest and repayment, for the whole household. 0 if there is no mortgage.")),
      only(() => inputs.own_home && inputs.home_payment > 0,
        amount("mortgage_rate", "Interest rate", "The rate you pay now. The plan keeps it until the end.",
          { format: (x) => `${m.number(x * 100)}%`, factor: 100, max: 20 }),
        monthField("mortgage_end", "Paid off in", 0, 40)),
      only(() => inputs.own_home,
        simple("home_share", "My share", m.range(1, 20).map((x) => x / 20), m.percent, () => "The part of the home and the mortgage that is yours."))),
    section("Partner and tax",
      switcher("I have a fiscal partner", () => inputs.fiscal_partner, (x) => set("fiscal_partner", x)),
      only(() => inputs.fiscal_partner,
        amount("partner_box3", "Partner's savings and investments", "Outside pensions and the home.")),
      switcher("Box 3 on realised gains from 2029", () => inputs.box3_regime === "law", (x) => set("box3_regime", x ? "law" : "deemed"))),
    section("What matters to you",
      simple("floor", "Least I can live on", m.range(10_000, 60_000, 1000), (x) => `${m.exact(x)} a year`,
        () => `${m.euros(inputs.floor / 12)} a month after tax.`),
      simple("risk_aversion", "Caution", [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8], m.number,
        () => [...split(), `To you, an even chance of €40k or €80k a year is worth ${m.k(m.worth(inputs.risk_aversion))} for certain.`].join("\n"))),
    section("Sync between devices", syncCard()),
    ends);
}

/** A button that asks once more, in place. */
function confirmed(text, question, yes, action) {
  const small = h("small");
  const ask = h("div", { hidden: true }, small,
    h("div", { class: "row" },
      h("button", { class: "text", type: "button", onclick: async () => { const said = await action(); close(said); } }, yes),
      h("button", { class: "text", type: "button", onclick: () => close() }, "Cancel")));
  ask.querySelector(".row").style.justifyContent = "flex-start";
  const button = h("button", { class: "text", type: "button", onclick: () => { small.textContent = typeof question === "string" ? question : question(); [button.hidden, ask.hidden] = [true, false]; ask.scrollIntoView({ block: "nearest" }); } }, text);
  const close = (said) => {
    [button.hidden, ask.hidden] = [false, true];
    button.textContent = said ?? text;
    if (said) setTimeout(() => { button.textContent = text; }, 3000);
  };
  return h("div", {}, button, ask);
}

async function copyLink() {
  try {
    await navigator.clipboard.writeText(`${location.origin}${location.pathname}#s=${m.toLink(inputs)}`);
    return "Copied";
  } catch {
    return "Copying was not allowed";
  }
}

/** Settings from a link; the figures are taken out of the address right away. */
function takeLink() {
  const text = location.hash.match(/^#s=(.+)$/)?.[1];
  if (!text) return;
  history.replaceState(null, "", location.pathname + location.search);
  const linked = m.fromLink(text);
  if (!linked) return alert("This link has no figures that Fajrant can read.");
  const mine = !m.isExample(inputs);
  if (!mine || confirm("Replace the figures in this browser with those from the link?")) {
    keep(linked, m.stamped(times, inputs, linked, Date.now(), true));
  }
}

// --- Sync with GitHub ------------------------------------------------------------------

const SYNC_DELAY = 30_000; // after a change, for more to come
const PROBLEMS = {
  repo: "Write the repository as owner/name.",
  person: "Fill in a name.",
  token: "Paste a token.",
  auth: "GitHub refused the token. It may have expired: make a new one and connect again.",
  forbidden: "The token may not write to this repository. It needs Contents: Read and write.",
  notFound: "There is no such repository, or the token has no access to it.",
  public: "This repository is public. Your figures only go to a private one.",
  conflict: "The file was changed at the same moment. The next sync tries again.",
  badFile: "The file in the repository is not one of Fajrant. It was left alone.",
  network: "GitHub can't be reached. The next sync tries again.",
  bad: "The sync failed. The next one tries again.",
};

/** { repo, person, token, at, error }: on this device only, never in a link or in the file. */
let connection = store.get("sync");
if (!(connection?.repo && connection.person && connection.token)) connection = null;
let syncing = false, syncAgain = false, waiting = false, syncTimer;
const place = () => `${connection.repo}/${sync.pathFor(connection.person)}`;

function syncSoon() {
  clearTimeout(syncTimer);
  waiting = Boolean(connection);
  if (waiting) syncTimer = setTimeout(syncNow, SYNC_DELAY);
}

async function syncNow() {
  clearTimeout(syncTimer);
  waiting = false;
  const current = connection;
  if (!current) return;
  if (syncing) { syncAgain = true; return; }
  syncing = true;
  update();
  let outcome;
  try {
    await sync.syncOnce({
      remote: sync.gitHubRemote(current),
      getLocal: () => m.toShare(inputs, times),
      apply: (merged) => { if (connection === current) { keep(m.withDefaults(merged.settings), merged.times); calculate(); } },
    });
    outcome = { at: Date.now(), error: null };
  } catch (e) {
    outcome = { error: e.kind ?? "bad" };
  }
  syncing = false;
  if (connection === current) store.set("sync", connection = { ...current, ...outcome });
  update();
  if (syncAgain) { syncAgain = false; syncSoon(); }
}

function syncCard() {
  // Another app's connection in this browser saves making a token.
  const [app, other] = Object.entries(sync.OTHER_APPS).map(([key, name]) => {
    try { return [name, JSON.parse(localStorage.getItem(key))]; } catch { return [name, null]; }
  }).find(([, c]) => c?.repo && c.token) ?? [];
  const field = (text, value, attributes = {}) => {
    const id = `c${ids++}`;
    const input = h("input", { id, value, autocomplete: "off", autocapitalize: "off", spellcheck: "false", ...attributes });
    return [input, h("div", { class: "wide" }, label(text, id), h("div", { class: "field" }, input))];
  };
  const [repo, repoRow] = field("Repository", other?.repo ?? sync.DEFAULT_REPO);
  const [person, personRow] = field("Name", other?.person ?? "", { placeholder: "your folder in the repository" });
  const [token, tokenRow] = field("Token", other?.token ?? "", { type: "password", placeholder: "github_pat_…" });
  const problem = h("small", { class: "error", role: "status" });
  const connect = h("button", { class: "main" }, "Connect");
  const form = h("form", {
    novalidate: true,
    onsubmit: async (e) => {
      e.preventDefault();
      const wanted = { repo: sync.parseRepo(repo.value), person: sync.parsePerson(person.value), token: token.value.trim() };
      const missing = ["repo", "person", "token"].find((key) => !wanted[key]);
      problem.textContent = missing ? PROBLEMS[missing] : "";
      if (missing) return;
      connect.disabled = true;
      try {
        await sync.gitHubRemote(wanted).check();
        store.set("sync", connection = { ...wanted, at: null, error: null });
        syncNow();
      } catch (error) {
        problem.textContent = PROBLEMS[error.kind] ?? PROBLEMS.bad;
      }
      connect.disabled = false;
    },
  },
    h("small", {}, "Keeps your figures the same on all your devices, through a private GitHub repository. " +
      "Everyone with access to that repository can read them."),
    other
      ? h("small", {}, `The connection of ${app} on this device is filled in: just tap Connect.`)
      : h("small", {}, "You need a ", h("a", { target: "_blank", rel: "noopener", href: "https://github.com/settings/personal-access-tokens/new?" +
          "name=Fajrant&description=Fajrant+sync&expires_in=366&contents=write" }, "token"), " for that repository only, with Contents: Read and write."),
    repoRow, personRow, tokenRow, h("div", { class: "actions" }, connect), problem);

  const state = h("small", { role: "status" });
  const now = h("button", { class: "text", type: "button", onclick: syncNow }, "Sync now");
  const connected = h("div", {}, state, h("div", { class: "actions" }, now),
    confirmed("Disconnect", "This device stops syncing. The figures stay here and in the repository.", "Disconnect", () => {
      store.set("sync", connection = null);
      update();
    }));
  form.style.display = connected.style.display = "grid";
  form.style.gap = "10px";
  updaters.push(() => {
    [form.hidden, connected.hidden] = [Boolean(connection), !connection];
    if (!connection) return;
    now.disabled = syncing;
    state.classList.toggle("error", Boolean(connection.error) && !syncing);
    state.textContent = `${place()}\n` + (syncing ? "Syncing…" : connection.error ? PROBLEMS[connection.error] ?? PROBLEMS.bad
      : connection.at ? `Last sync: ${new Date(connection.at).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}` : "");
  });
  return h("div", {}, form, connected);
}

// --- Screens, in the browser's history so that Back works ---------------------------

const go = (change) => { history.pushState({ ...history.state, ...change }, ""); render(); };
let scrolled = 0;

function render() {
  const { settings = false, help = null } = history.state ?? {};
  if ($("#settings").hidden === settings) {
    $("#settings").hidden = !settings;
    $("#plan").hidden = settings;
    scrollTo(0, settings ? scrolled : 0);
  }
  const topic = HELP[help] ? help : null;
  $("#shade").hidden = !topic;
  $("#app").inert = Boolean(topic);
  if (topic) {
    $("#topic").textContent = topic;
    $("#text").replaceChildren(...HELP[topic].map((p) => h("p", {}, p)));
    $("#help").scrollTop = 0;
    $("#help button").focus({ preventScroll: true });
  }
  updateResults();
}

addEventListener("popstate", render);
addEventListener("scroll", () => { if (!$("#settings").hidden) scrolled = scrollY; }, { passive: true });
addEventListener("keydown", (e) => { if (e.key === "Escape" && !$("#shade").hidden) history.back(); });
addEventListener("hashchange", () => { takeLink(); calculate(); update(); syncSoon(); });

takeLink();
buildChoices();
buildSettings();
updaters.push(updateResults);
$("#likely").append(aboutButton("Spending"));
$("#average").append(aboutButton("Average over retirement"));
$("#back").append(icon("back"));
$("#gear").append(icon("gear"));
for (const button of document.querySelectorAll(".lock")) {
  button.onclick = () => { store.set("locked", locked = !locked); update(); };
  button.onanimationend = () => button.classList.remove("nudge");
  updaters.push(() => {
    button.setAttribute("aria-pressed", locked);
    button.replaceChildren(icon(locked ? "locked" : "unlocked"));
  });
}
updaters.push(() => $("#app").classList.toggle("locked", locked));
$("#gear").onclick = $("#example").onclick = () => go({ settings: true });
$("#back").onclick = () => history.back();
$("#shade").onclick = (e) => { if (e.target === $("#shade") || e.target.closest("button")) history.back(); };
$("#whole").onclick = () => { view = WHOLE; updateResults(); };
for (const radio of document.querySelectorAll("#period input")) {
  radio.checked = (radio.value === "month") === monthly;
  radio.onchange = () => { monthly = radio.value === "month"; store.set("monthly", monthly); updateResults(); };
}
calculate();
update();
render();
syncNow();
addEventListener("online", syncNow);
// Leaving with a change that waits: send it. Coming back: something may have changed elsewhere.
let left = 0;
document.addEventListener("visibilitychange", () => {
  if (document.hidden) left = Date.now();
  if (document.hidden ? waiting : Date.now() - left > SYNC_DELAY) syncNow();
});

// Works offline, and shows a new version right away if it arrives while the page is opening.
if ("serviceWorker" in navigator) {
  const opened = Date.now(), updating = Boolean(navigator.serviceWorker.controller);
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (updating && Date.now() - opened < 10_000 && !history.state) location.reload();
  });
  navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).catch(() => { /* only offline use is lost */ });
}
