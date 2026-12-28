/** Fan chart of spending by age: tap, drag or hover to pick an age, pinch or scroll to zoom. */

export const WHOLE = { left: 0, right: 1, top: 1 };
export const isZoomed = (view) => view.left !== 0 || view.right !== 1 || view.top !== 1;

const clamp = (x, low, high) => Math.min(Math.max(x, low), high);

/**
 * The part in view, as fractions of the full width and height. Zooming keeps the age at `x` in place,
 * and shows amounts from zero up, so heights stay comparable.
 */
export function zoom(view, x, zoomX, zoomY, panX = 0) {
  const width = clamp((view.right - view.left) / zoomX, 0.1, 1);
  const at = view.left + x * (view.right - view.left);
  const left = clamp(at - x * width - panX * width, 0, 1 - width);
  return { left, right: left + width, top: clamp(view.top / zoomY, 0.1, 1) };
}

/** A round grid step that gives at most five lines up to `max`. */
export function gridStep(max) {
  for (let ten = 100; ; ten *= 10) for (const n of [1, 2, 2.5, 5]) if (max / (n * ten) <= 5) return n * ten;
}

const LEFT = 40, RIGHT = 8, TOP = 8, BOTTOM = 20;

/** `on` has `pick(index or null)` and `view(view)`. Returns a function that draws. */
export function chart(svg, on) {
  let rows = [], view = WHOLE, chosen = null, width = 0, height = 0, last = null;

  function draw(data) {
    last = data;
    ({ rows, view, selected: chosen } = data);
    ({ width, height } = svg.getBoundingClientRect());
    if (!rows.length || width < 80 || height < 60) return;
    const highest = Math.max(...rows.map((r) => r.p95));
    const full = Math.ceil(highest / gridStep(highest)) * gridStep(highest);
    const start = rows[0].age, span = rows.at(-1).age - start;
    const first = start + view.left * span, end = start + view.right * span, top = full * view.top;
    const right = width - RIGHT, bottom = height - BOTTOM;
    const x = (age) => +(LEFT + ((age - first) / (end - first)) * (right - LEFT)).toFixed(1);
    const y = (amount) => +(bottom - (amount / top) * (bottom - TOP)).toFixed(1);
    const line = (key) => rows.map((r) => `${x(r.age)},${y(r[key])}`);
    const band = (low, high) => [...line(high), ...line(low).reverse()].join(" ");

    let grid = "";
    for (const step = gridStep(top), n = { i: 0 }; n.i * step <= top + 1e-6; n.i++) {
      const at = y(n.i * step);
      grid += `<line class="grid" x1="${LEFT}" x2="${right}" y1="${at}" y2="${at}"/>` +
        `<text x="${LEFT - 6}" y="${at + 4}" text-anchor="end">${(n.i * step) / 1000}k</text>`;
    }
    const years = [1, 2, 5, 10].find((n) => (end - first) / n <= 6) ?? 20;
    for (let age = Math.ceil(first / years) * years; age <= end; age += years) {
      grid += `<text x="${clamp(x(age), 8, width - 8)}" y="${bottom + 15}" text-anchor="middle">${age}</text>`;
    }
    const row = rows[chosen];
    svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
    svg.innerHTML = `${grid}
      <clipPath id="plot"><rect x="${LEFT}" y="0" width="${right - LEFT + 6}" height="${bottom}"/></clipPath>
      <g clip-path="url(#plot)">
        <polygon class="outer" points="${band("p5", "p95")}"/>
        <polygon class="inner" points="${band("p25", "p75")}"/>
        <polyline class="median" points="${line("p50").join(" ")}"/>
        <line class="floor" x1="${LEFT}" x2="${right}" y1="${y(data.floor)}" y2="${y(data.floor)}"/>
        ${row ? `<line class="chosen" x1="${x(row.age)}" x2="${x(row.age)}" y1="${TOP}" y2="${bottom}"/>
        <circle class="dot" cx="${x(row.age)}" cy="${y(row.p50)}" r="5"/>` : ""}
      </g>`;
  }

  // Positions as fractions of the plot's width.
  const across = (clientX) => (clientX - svg.getBoundingClientRect().left - LEFT) / (width - LEFT - RIGHT);
  const pick = (clientX) => {
    const at = view.left + across(clientX) * (view.right - view.left);
    on.pick(clamp(Math.round(at * (rows.length - 1)), 0, rows.length - 1));
  };

  const fingers = new Map();
  let pinched = false, down = null, dragging = false, lastTap = 0;

  svg.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "mouse") return pick(e.clientX);
    if (fingers.size === 0) [pinched, dragging, down] = [false, false, e];
    fingers.set(e.pointerId, e);
    svg.setPointerCapture(e.pointerId);
  });
  svg.addEventListener("pointermove", (e) => {
    if (e.pointerType === "mouse") return pick(e.clientX);
    if (!fingers.has(e.pointerId)) return;
    const before = [...fingers.values()].slice(0, 2);
    fingers.set(e.pointerId, e);
    const after = [...fingers.values()].slice(0, 2);
    if (after.length === 2) {
      pinched = true;
      const apart = ([a, b]) => Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
      const middle = ([a, b]) => (a.clientX + b.clientX) / 2;
      const factor = apart(after) / Math.max(apart(before), 1);
      // Fingers side by side zoom ages, one above the other amounts, diagonal both.
      const wide = Math.abs(after[0].clientX - after[1].clientX), high = Math.abs(after[0].clientY - after[1].clientY);
      const sideways = wide / Math.max(wide + high, 1);
      const part = (share) => 1 + (factor - 1) * Math.min(2 * share, 1);
      const pan = (middle(after) - middle(before)) / (width - LEFT - RIGHT);
      view = zoom(view, clamp(across(middle(after)), 0, 1), part(sideways), part(1 - sideways), pan);
      on.view(view);
    } else if (!pinched) {
      dragging ||= Math.abs(e.clientX - down.clientX) > 8;
      if (dragging) pick(e.clientX);
    }
  });
  svg.addEventListener("mousedown", (e) => e.preventDefault()); // focus is for the keyboard
  const lift = (e) => {
    if (!fingers.delete(e.pointerId) || fingers.size) return;
    if (e.type === "pointercancel" || pinched || dragging) return;
    if (e.timeStamp - lastTap < 300) on.view(WHOLE);
    else pick(e.clientX);
    lastTap = e.timeStamp;
  };
  svg.addEventListener("pointerup", lift);
  svg.addEventListener("pointercancel", lift);
  svg.addEventListener("pointerleave", (e) => e.pointerType === "mouse" && on.pick(null));
  svg.addEventListener("dblclick", () => on.view(WHOLE));
  svg.addEventListener("wheel", (e) => {
    e.preventDefault();
    view = zoom(view, clamp(across(e.clientX), 0, 1), Math.exp(-e.deltaY / 400), 1);
    on.view(view);
  }, { passive: false });
  svg.addEventListener("keydown", (e) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!step) return;
    e.preventDefault();
    on.pick(clamp((chosen ?? 0) + step, 0, rows.length - 1));
  });
  new ResizeObserver(() => last && draw(last)).observe(svg);
  return draw;
}
