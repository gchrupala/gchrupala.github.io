/**
 * A quick result comes from fewer futures than the full one, so on its own it is off by a few percent. But it is
 * off by about the same for similar settings, as the futures are the same: correcting it by the error at settings
 * whose full result is known leaves little of it.
 */

const clamp = (x, low, high) => Math.min(Math.max(x, low), high);
const ratio = (full, rough) => (rough > 0 ? clamp(full / rough, 0.5, 2) : 1);

/** `rough` for new settings, corrected with `known`: both results, { rough, full }, for others. */
export function estimate(rough, known) {
  if (rough.error || !known) return rough;
  const at = (rows, age) => rows.reduce((best, row) => (Math.abs(row.age - age) < Math.abs(best.age - age) ? row : best));
  const spending = rough.spending.map((row) => {
    const [r, f] = [at(known.rough.spending, row.age), at(known.full.spending, row.age)];
    const corrected = { age: row.age };
    for (const key of ["p5", "p25", "p50", "p75", "p95"]) corrected[key] = row[key] * ratio(f[key], r[key]);
    return corrected;
  });
  const shifted = (key) => (rough[key] == null ? rough[key]
    : clamp(rough[key] + (known.full[key] ?? 0) - (known.rough[key] ?? 0), 0, 1));
  return {
    ...rough,
    spending,
    average_spending: rough.average_spending * ratio(known.full.average_spending, known.rough.average_spending),
    savings_at_stop: rough.savings_at_stop * ratio(known.full.savings_at_stop, known.rough.savings_at_stop),
    below_floor: shifted("below_floor"),
    etf_share_now: shifted("etf_share_now"),
    etf_share_at_stop: shifted("etf_share_at_stop"),
  };
}

/** The last `size` results, by settings. */
export class Results extends Map {
  constructor(size) {
    super();
    this.size_ = size;
  }
  set(key, value) {
    this.delete(key);
    if (this.size >= this.size_) this.delete(this.keys().next().value);
    return super.set(key, value);
  }
}
