/** The settings, how they become the engine's inputs, and how numbers are read and shown. */

import DEFAULTS from "./defaults.js";

/** Pays in as much as allowed, also when the limit changes: above any limit. */
export const LIJFRENTE_MAX = 1e6;

/** Stop working, or start ABP, at the AOW age, whatever that is: above any age. */
export const AT_AOW = 999;

/** Already stopped working, or already getting ABP: below any age. */
export const ALREADY = 0;

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/** `changes` that are settings of the right type, on top of the defaults. */
export function withDefaults(changes) {
  const inputs = structuredClone(DEFAULTS);
  for (const [key, value] of Object.entries(changes ?? {})) {
    if (!Object.hasOwn(DEFAULTS, key) || OURS.includes(key) || typeof value !== typeof DEFAULTS[key]) continue;
    if (["born", "mortgage_end"].includes(key) && !/^\d{4}-(0[1-9]|1[0-2])$/.test(value)) continue;
    if (key === "sex" && !["man", "woman", "unset"].includes(value)) continue;
    if (key === "box3_regime" && !["law", "deemed"].includes(value)) continue;
    if (typeof value === "number" && !Number.isFinite(value)) continue;
    inputs[key] = value;
  }
  // Before AT_AOW, the AOW age itself was saved. Other ages are whole or half.
  for (const key of ["stop_age", "abp_start"]) if (inputs[key] % 0.5 !== 0) inputs[key] = AT_AOW;
  return inputs;
}

/** Assumptions of the app rather than settings: they are not saved, so updates to them arrive. */
const OURS = ["abp_equity_beta", "lijfrente_fee", "spending_tilt", "safe_rate", "market_caps", "n_paths", "seed"];

/** What the user can set. */
export const SETTINGS = Object.keys(DEFAULTS).filter((key) => !OURS.includes(key));

export const isExample = (inputs) => same(inputs, DEFAULTS);

/**
 * Everything the user can set, to save or to put in a link. Also what equals the example, or it would
 * change along when the example does. Nothing if it is all the example.
 */
export const settingsOf = (inputs) =>
  isExample(inputs) ? {} : pick(inputs, SETTINGS);

const pick = (o, keys) => Object.fromEntries(keys.map((key) => [key, o[key]]));

/** When each setting was changed: `now` for those that differ (or `all`). 1: kept from before, or never touched. */
export const stamped = (times, before, after, now, all = false) =>
  Object.fromEntries(SETTINGS.map((key) => [key, all || !same(before[key], after[key]) ? now : (times[key] ?? 1)]));

/** For sync.js. Without times nothing was ever changed here, and there is nothing to share. */
export const toShare = (inputs, times) => {
  const keys = SETTINGS.filter((key) => key in times);
  return { settings: pick(inputs, keys), times: pick(times, keys) };
};

/** Months since year 0; `month` counts from 1. */
const months = ({ year, month }) => year * 12 + month - 1;
export const parseMonth = (text) => ({ year: Number(text.slice(0, 4)), month: Number(text.slice(5, 7)) });
export const formatMonth = ({ year, month }) => `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}`;
export const thisMonth = (date = new Date()) => ({ year: date.getFullYear(), month: date.getMonth() + 1 });
export const yearsBetween = (from, to) => (months(to) - months(from)) / 12;
export const age = (inputs, now = thisMonth()) => yearsBetween(parseMonth(inputs.born), now);

/** Past the AOW age there is no more work, and every pension is paid. */
export const pastAow = (inputs, now) => age(inputs, now) >= inputs.aow_age;
export const stopped = (inputs, now) => pastAow(inputs, now) || inputs.stop_age <= age(inputs, now);
export const getsAbp = (inputs, now) => pastAow(inputs, now) || inputs.abp_start === ALREADY;

/** The engine's inputs (engine/src/app.rs) for a plan that starts `now`. */
export function toEngine(inputs, now = thisMonth()) {
  const share = inputs.own_home ? inputs.home_share : 0;
  const left = Math.max(yearsBetween(now, parseMonth(inputs.mortgage_end)), 0);
  return {
    ...inputs,
    // Choices don't change when the AOW age moves, so moving it back restores everything.
    stop_age: Math.min(inputs.stop_age, inputs.aow_age),
    abp_start: Math.max(Math.min(inputs.abp_start, inputs.aow_age), 60),
    abp_received: getsAbp(inputs, now),
    start_year: Math.floor((months(now) + 6) / 12), // the year most of the first 12 months fall in
    age: age(inputs, now),
    woz: share * inputs.home_woz,
    mortgage_payment: left > 0 ? share * inputs.home_payment : 0,
    mortgage_years_left: left,
  };
}

/** Text for a link that carries the settings; it stays behind the #, which browsers don't send. */
export const toLink = (inputs) =>
  btoa(JSON.stringify(settingsOf(inputs))).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");

export function fromLink(text) {
  try {
    const changes = JSON.parse(atob(text.replaceAll("-", "+").replaceAll("_", "/")));
    return changes && typeof changes === "object" ? withDefaults(changes) : null;
  } catch {
    return null;
  }
}

/** The certain amount as good as an even chance of 40,000 or 80,000, at constant relative risk aversion. */
export function worth(aversion) {
  if (aversion === 1) return Math.sqrt(40_000 * 80_000);
  const p = 1 - aversion;
  return ((40_000 ** p + 80_000 ** p) / 2) ** (1 / p);
}

/** Reads what people type: "1900", "1.900", "160,000", "3,31". Null if it isn't a number. */
export function parse(text) {
  const s = text.replace(/[\s€%]/g, "");
  if (!/^[\d.,]*\d[\d.,]*$/.test(s)) return null;
  const x = Number(/^[1-9]\d{0,2}([.,]\d{3})+$/.test(s) ? s.replace(/[.,]/g, "") : s.replaceAll(",", "."));
  return Number.isFinite(x) ? x : null;
}

const grouped = (x, digits = 0) =>
  x.toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits });

/** Whole years as "60", others as "67.25". */
export const number = (x) => String(Number(x.toFixed(4)));
export const k = (x) => `€${Math.round(x / 1000)}k`;
export const euros = (x) => `€${grouped(Math.round(x / 10) * 10)}`;
/** Euros to the cent when there are cents. */
export const exact = (x) => `€${grouped(x, x % 1 === 0 ? 0 : 2)}`;
export const percent = (share) => (share > 0 && share < 0.01 ? "<1%" : `${Math.round(share * 100)}%`);
export const shortAge = (x) => number(Math.floor(x * 100 + 1e-6) / 100);

export function yearsAndMonths(x) {
  const n = Math.round(x * 12);
  return n % 12 === 0 ? `${n / 12}` : `${Math.floor(n / 12)} y ${n % 12} m`;
}

export const range = (from, to, step = 1) =>
  Array.from({ length: Math.max(Math.floor((to - from) / step + 1e-9) + 1, 0) }, (_, i) => from + i * step);
