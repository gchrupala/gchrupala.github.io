/**
 * Sync of the settings with a JSON file in a private GitHub repository, through the REST API and a
 * fine-grained personal access token. Each push is a commit, so the repository keeps the history.
 *
 * The connection, the folders and the errors are those of Perski, Przepisy, Doczytania and Myo on the
 * same site: each person has a folder with a file for each app, such as grzegorz/fajrant.json.
 */

const API = "https://api.github.com";
export const DEFAULT_REPO = "gchrupala/app-data";
/** Where the apps on this site keep their connection: { repo, person, token }. */
export const OTHER_APPS = { "perski:sync": "Perski", "przepisy:sync": "Przepisy", "myo:sync": "Myo", "doczytania:sync": "Doczytania" };

/**
 * kind: "auth" (bad or expired token), "forbidden" (no write access), "notFound" (no such repository or no
 * access to it), "public" (the repository is public), "conflict" (the file changed meanwhile), "network"
 * (offline), "badFile" (not a file of Fajrant), "bad" (anything else).
 */
export class SyncError extends Error {
  constructor(kind) {
    super(kind);
    this.kind = kind;
  }
}
const KINDS = { 401: "auth", 403: "forbidden", 404: "notFound", 409: "conflict", 422: "conflict" };

/** "https://github.com/owner/name(.git)" or "owner/name" as "owner/name"; null when it is neither. */
export function parseRepo(input) {
  const s = input.trim().replace(/^https?:\/\/github\.com\//i, "").replace(/\/+$/, "").replace(/\.git$/i, "");
  return /^[A-Za-z0-9-]+\/[A-Za-z0-9._-]+$/.test(s) ? s : null;
}

/** A person's name as the name of their folder, the same way in all the apps; null when nothing is left. */
export const parsePerson = (input) =>
  input.normalize("NFC").toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, "-").replace(/^-+/, "").slice(0, 40).replace(/-+$/, "") || null;

export const pathFor = (person) => `${person}/fajrant.json`;

const toBase64 = (text) => btoa(String.fromCharCode(...new TextEncoder().encode(text)));
const fromBase64 = (text) => new TextDecoder().decode(Uint8Array.from(atob(text.replace(/\s/g, "")), (c) => c.charCodeAt(0)));

export function gitHubRemote({ repo, token, person }, fetch = (...a) => globalThis.fetch(...a)) {
  const file = `${API}/repos/${repo}/contents/${pathFor(person).split("/").map(encodeURIComponent).join("/")}`;
  async function call(url, options = {}) {
    try {
      return await fetch(url, {
        cache: "no-store", // a cached answer would have an old sha right after a push
        ...options,
        headers: { Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" },
      });
    } catch {
      throw new SyncError("network");
    }
  }
  const good = (response) => {
    if (!response.ok) throw new SyncError(KINDS[response.status] ?? "bad");
    return response.json();
  };
  return {
    /** The repository must exist, be reachable with the token and be private. */
    async check() {
      if (!(await good(await call(`${API}/repos/${repo}`))).private) throw new SyncError("public");
    },
    /** { text, sha } of the file, or null when there is none yet. */
    async pull() {
      const response = await call(file);
      if (response.status === 404) return null;
      const { content, sha } = await good(response);
      return { text: fromBase64(content), sha };
    },
    /** `sha` is the version the text replaces, none for a new file. */
    async push(text, sha, message) {
      await good(await call(file, { method: "PUT", body: JSON.stringify({ message, content: toBase64(text), ...(sha && { sha }) }) }));
    },
  };
}

/** Both have `settings` and, for each, the time it was changed in `times`. The latest change of each setting wins. */
export function merge(here, there) {
  const merged = { settings: {}, times: {} };
  for (const key of [...new Set([...Object.keys(there.times), ...Object.keys(here.times)])].sort()) {
    const from = (here.times[key] ?? 0) > (there.times[key] ?? 0) ? here : there;
    merged.settings[key] = from.settings[key];
    merged.times[key] = from.times[key];
  }
  return merged;
}

const sorted = (o) => Object.fromEntries(Object.keys(o).sort().map((key) => [key, o[key]]));
export const fileText = ({ settings, times }, saved) =>
  `${JSON.stringify({ fajrant: 1, saved, settings: sorted(settings), times: sorted(times) }, null, 1)}\n`;
const same = (a, b) => fileText(a, 0) === fileText(b, 0);

/** The settings in a file, or null if it is not a file of Fajrant. */
export function readFile(text) {
  try {
    const { fajrant, settings, times } = JSON.parse(text);
    const usable = fajrant === 1 && settings && times && Object.entries(times).every(([key, t]) => Number.isFinite(t) && key in settings);
    return usable ? { settings, times } : null;
  } catch {
    return null;
  }
}

/**
 * One sync: pull, merge with the settings here, keep the result (`apply`) and push it when it differs from
 * the file. If the file changed between pull and push, start again, up to three times.
 */
export async function syncOnce({ remote, getLocal, apply, now = Date.now() }) {
  for (let attempt = 1; ; attempt++) {
    const pulled = await remote.pull();
    const there = pulled ? readFile(pulled.text) : { settings: {}, times: {} };
    if (!there) throw new SyncError("badFile");
    const local = getLocal();
    const merged = merge(local, there);
    if (!same(merged, local)) apply(merged);
    if (same(merged, there)) return;
    try {
      return await remote.push(fileText(merged, now), pulled?.sha, `Fajrant: ${new Date(now).toISOString()}`);
    } catch (e) {
      if (e.kind !== "conflict" || attempt >= 3) throw e;
    }
  }
}
