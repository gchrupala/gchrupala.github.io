/** Runs the Rust engine off the main thread: inputs in, summary out. */

let engine;

async function load() {
  const response = await fetch(new URL("engine.wasm", import.meta.url));
  if (!response.ok) throw new Error("the engine could not be loaded");
  return WebAssembly.compile(await response.arrayBuffer());
}

const compiled = load();

export function call({ memory, alloc, free, run }, inputs) {
  const text = new TextEncoder().encode(JSON.stringify(inputs));
  const at = alloc(text.length);
  new Uint8Array(memory.buffer, at, text.length).set(text);
  const out = BigInt.asUintN(64, run(at, text.length));
  const start = Number(out >> 32n), length = Number(out & 0xffffffffn);
  const summary = JSON.parse(new TextDecoder().decode(new Uint8Array(memory.buffer, start, length)));
  free(at, text.length);
  free(start, length);
  return summary;
}

globalThis.onmessage = async ({ data: { id, inputs } }) => {
  let summary;
  try {
    engine ??= (await WebAssembly.instantiate(await compiled, {})).exports;
    summary = call(engine, inputs);
  } catch (e) {
    engine = undefined; // a crash leaves its memory in an unknown state
    summary = { error: `Something went wrong: ${e.message}` };
  }
  postMessage({ id, summary });
};
