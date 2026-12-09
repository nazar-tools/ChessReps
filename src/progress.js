/* Saved progress for Lines: the stored format, upgrades from older versions and backup checks. */
(function (root) {
  const VERSION = 2;
  const MAX_LV = 8;
  // Version 1 had one course, so its progress keys are bare line ids from this course.
  const LEGACY_COURSE = 'vienna-gambit';
  const DEFAULTS = { board: 'brown', coords: true, sound: true, haptics: true, speed: 'normal', newPerDay: 2, goal: 10, notes: true };
  const CHOICES = { board: ['brown', 'blue', 'green'], speed: ['fast', 'normal', 'slow'] };
  const RANGES = { newPerDay: [0, 20], goal: [1, 100] };
  const ID = /^[a-z0-9][a-z0-9-]*$/i;
  const KEY = /^[a-z0-9][a-z0-9-]*\/[a-z0-9][a-z0-9-]*$/i;

  const isObj = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);
  const isCount = (x) => Number.isInteger(x) && x >= 0;
  function isDate(s) {
    if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
    const [y, m, d] = s.split('-').map(Number);
    const t = new Date(Date.UTC(y, m - 1, d));
    return t.getUTCFullYear() === y && t.getUTCMonth() === m - 1 && t.getUTCDate() === d;
  }
  function settingOk(k, v) {
    if (typeof v !== typeof DEFAULTS[k]) return false;
    if (CHOICES[k]) return CHOICES[k].includes(v);
    if (RANGES[k]) return Number.isInteger(v) && v >= RANGES[k][0] && v <= RANGES[k][1];
    return true;
  }

  // Saved data of any known version in the current shape. Parts that are missing or the wrong
  // type fall back to defaults; progress entries are carried over as they are.
  function upgrade(s) {
    s = isObj(s) ? s : {};
    const legacy = s.v !== VERSION;
    const progress = {};
    if (isObj(s.progress)) {
      for (const [k, p] of Object.entries(s.progress)) progress[legacy && !k.includes('/') ? `${LEGACY_COURSE}/${k}` : k] = p;
    }
    const settings = Object.assign({}, DEFAULTS);
    if (isObj(s.settings)) for (const k in DEFAULTS) if (settingOk(k, s.settings[k])) settings[k] = s.settings[k];
    let best = {};
    if (isObj(s.drill) && legacy && isCount(s.drill.best) && s.drill.best) best = { [LEGACY_COURSE]: s.drill.best };
    else if (isObj(s.drill) && !legacy && isObj(s.drill.best)) best = s.drill.best;
    return { v: VERSION, progress, activity: isObj(s.activity) ? s.activity : {}, settings, drill: { best } };
  }

  function entryError(p) {
    if (!isObj(p)) return 'not an object';
    if (!Number.isInteger(p.level) || p.level < 0 || p.level > MAX_LV) return `level must be a whole number from 0 to ${MAX_LV}`;
    if (!isDate(p.due)) return 'due is not a date';
    for (const f of ['reps', 'lapses', 'clean']) if (p[f] !== undefined && !isCount(p[f])) return `${f} must be a whole number`;
    for (const f of ['learned', 'last']) if (p[f] !== undefined && !isDate(p[f])) return `${f} is not a date`;
    return null;
  }

  // Why a parsed backup cannot be restored, or null if it can.
  function backupError(d) {
    if (!isObj(d)) return 'not a Lines backup';
    if (d.v !== 1 && d.v !== VERSION) return `unknown backup version ${JSON.stringify(d.v)}`;
    if (!isObj(d.progress)) return 'progress is missing';
    for (const [k, p] of Object.entries(d.progress)) {
      if (!(d.v === 1 ? ID : KEY).test(k)) return `bad line key ${JSON.stringify(k)}`;
      const err = entryError(p);
      if (err) return `${k}: ${err}`;
    }
    if (d.activity !== undefined) {
      if (!isObj(d.activity)) return 'activity is not an object';
      for (const [day, a] of Object.entries(d.activity)) {
        if (!isDate(day) || !isObj(a)) return `bad activity for ${JSON.stringify(day)}`;
        if (!Object.values(a).every((n) => typeof n === 'number' && Number.isFinite(n) && n >= 0)) return `bad activity numbers for ${day}`;
      }
    }
    if (d.settings !== undefined) {
      if (!isObj(d.settings)) return 'settings is not an object';
      for (const k in DEFAULTS) if (k in d.settings && !settingOk(k, d.settings[k])) return `setting ${k} has a bad value`;
    }
    if (d.drill !== undefined) {
      if (!isObj(d.drill)) return 'drill is not an object';
      const best = d.drill.best;
      if (d.v === 1 && best !== undefined && !isCount(best)) return 'drill best must be a whole number';
      if (d.v === VERSION && best !== undefined &&
        !(isObj(best) && Object.entries(best).every(([k, n]) => ID.test(k) && isCount(n)))) return 'drill best must map course ids to whole numbers';
    }
    return null;
  }

  // Parses backup text. Returns { state } ready to use, or { error }.
  function readBackup(text) {
    let data;
    try { data = JSON.parse(text); } catch (err) { return { error: 'not valid JSON' }; }
    const error = backupError(data);
    return error ? { error } : { state: upgrade(data) };
  }

  const api = { VERSION, MAX_LV, LEGACY_COURSE, DEFAULTS, isDate, upgrade, backupError, readBackup };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.LinesProgress = api;
})(typeof window !== 'undefined' ? window : globalThis);
