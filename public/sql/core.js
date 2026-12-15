// Shared engine for sql-lab.html (the diagnostic) and sql-practice.html (the problem set).
// Runs SQLite through sql.js, rewrites MySQL functions, judges a query against a task's tests,
// and renders the task workspace (editor, test tabs, step runner, hints, solution).
// Also loads in Node (module.exports), so the checks (harness.js, mutate.js, …) can test the task banks.
(function (root) {
'use strict';

/* ---------- MySQL functions ---------- */
function parseD(v) {
  if (v === null || v === undefined) return null;
  const m = String(v).match(/^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2})(?::(\d{2}))?)?/);
  if (!m) return null;
  return new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0), +(m[6] || 0)));
}
const pad = n => String(n).padStart(2, '0');
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const DAYS = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
// Functions that return numbers or dates are rewritten into native SQLite expressions before a query runs
// (sql.js hands JS numbers back as floats, so CONCAT('Q', QUARTER(d)) would give 'Q2.0').
const int = e => `CAST(${e} AS INTEGER)`;
const UNITS = { DAY: ['days', 1], WEEK: ['days', 7], MONTH: ['months', 1], YEAR: ['years', 1], HOUR: ['hours', 1], MINUTE: ['minutes', 1], SECOND: ['seconds', 1] };
function shift(d, iv, sign) {
  const m = iv.match(/^\s*INTERVAL\s+([\s\S]+?)\s+(DAY|WEEK|MONTH|YEAR|HOUR|MINUTE|SECOND)S?\s*$/i);
  const [unit, mult] = m ? UNITS[m[2].toUpperCase()] : UNITS.DAY;
  if (unit === 'months' || unit === 'years') {
    // MySQL clamps to the end of the month (Jan 31 + 1 month = Feb 28); SQLite would roll over to Mar 3.
    // So: move the first of the month, add back the day, and take the earlier of that and the target month's last day.
    const k = `(${sign}(${m[1]}) * ${unit === 'years' ? 12 * mult : mult})`;
    return `min(date(${d}, 'start of month', ${k} || ' months', (CAST(strftime('%d', ${d}) AS INTEGER) - 1) || ' days'), date(${d}, 'start of month', (${k} + 1) || ' months', '-1 day'))`;
  }
  const n = `(${sign}(${m ? m[1] : iv})${mult === 1 ? '' : ' * ' + mult})`;
  return `${['hours', 'minutes', 'seconds'].includes(unit) ? 'datetime' : 'date'}(${d}, ${n} || ' ${unit}')`;
}
// TIMESTAMPDIFF(unit, a, b) counts whole units from a to b, truncated toward zero, as MySQL does.
const SECS = { SECOND: 1, MINUTE: 60, HOUR: 3600, DAY: 86400, WEEK: 604800 }, MONTHS_PER = { MONTH: 1, QUARTER: 3, YEAR: 12 };
function tsdiff(a) {
  const unit = a[0].toUpperCase();
  if (SECS[unit]) return `((strftime('%s', ${a[2]}) - strftime('%s', ${a[1]})) / ${SECS[unit]})`;
  if (!MONTHS_PER[unit]) throw new Error(`TIMESTAMPDIFF() unit must be SECOND, MINUTE, HOUR, DAY, WEEK, MONTH, QUARTER or YEAR, got ${a[0]}.`);
  const ym = d => `(${int(`strftime('%Y', ${d})`)} * 12 + ${int(`strftime('%m', ${d})`)})`, rest = d => `strftime('%d %H:%M:%S', ${d})`;
  const m = `(${ym(a[2])} - ${ym(a[1])})`;
  const months = `(${m} - CASE WHEN ${m} > 0 AND ${rest(a[2])} < ${rest(a[1])} THEN 1 WHEN ${m} < 0 AND ${rest(a[2])} > ${rest(a[1])} THEN -1 ELSE 0 END)`;
  return MONTHS_PER[unit] === 1 ? months : `(${months} / ${MONTHS_PER[unit]})`;
}
const atLeast = (name, n, a) => { if (a.length < n) throw new Error(`${name}() takes at least ${n} argument${n > 1 ? 's' : ''}, got ${a.length}.`); return a; };
// CAST(x AS DATE) must give the day; SQLite would read DATE as a numeric type and return just the year.
function castTo(arg) {
  const m = /^([\s\S]+?)\s+AS\s+([A-Za-z]+(?:\s+[A-Za-z]+)?)\s*(?:\(\s*(\d+)\s*(?:,\s*(\d+)\s*)?\))?\s*$/i.exec(arg);
  if (!m) return `CAST(${arg})`;
  const e = m[1], type = m[2].toUpperCase().replace(/\s+/g, ' ');
  if (type === 'DATE') return `date(${e})`;
  if (type === 'DATETIME' || type === 'TIMESTAMP') return `datetime(${e})`;
  if (type === 'TIME') return `time(${e})`;
  if (/^(SIGNED|UNSIGNED)( INT| INTEGER)?$|^INT(EGER)?$/.test(type)) return `CAST(${e} AS INTEGER)`;
  if (/^(N?CHAR|VARCHAR|TEXT)$/.test(type)) return m[3] ? `substr(CAST(${e} AS TEXT), 1, ${m[3]})` : `CAST(${e} AS TEXT)`;
  if (/^(DECIMAL|NUMERIC)$/.test(type)) return `round(CAST(${e} AS REAL), ${m[4] || 0})`;
  if (/^(DOUBLE|FLOAT|REAL)$/.test(type)) return `CAST(${e} AS REAL)`;
  return `CAST(${arg})`;
}
// EXTRACT(unit FROM d).
const EXTRACT_UNITS = { YEAR: '%Y', MONTH: '%m', DAY: '%d', HOUR: '%H', MINUTE: '%M', SECOND: '%S' };
function extract(arg) {
  const m = /^([A-Za-z_]+)\s+FROM\s+([\s\S]+)$/i.exec(arg);
  if (!m) throw new Error('EXTRACT() is written EXTRACT(unit FROM date).');
  const unit = m[1].toUpperCase(), d = m[2];
  if (EXTRACT_UNITS[unit]) return int(`strftime('${EXTRACT_UNITS[unit]}', ${d})`);
  if (unit === 'QUARTER') return `((${int(`strftime('%m', ${d})`)} + 2) / 3)`;
  if (unit === 'YEAR_MONTH') return int(`strftime('%Y%m', ${d})`);
  throw new Error(`EXTRACT() unit must be YEAR, QUARTER, MONTH, DAY, HOUR, MINUTE, SECOND or YEAR_MONTH, got ${m[1]}.`);
}
// A MySQL period (YYYYMM, or YYMM) as a count of months, for PERIOD_DIFF and PERIOD_ADD.
function periodMonths(p) {
  const n = int(p), y = `(${n} / 100)`;
  return `((CASE WHEN ${y} < 70 THEN ${y} + 2000 WHEN ${y} < 100 THEN ${y} + 1900 ELSE ${y} END) * 12 + ${n} % 100 - 1)`;
}
// TO_DAYS counts days from year 0, as MySQL does: TO_DAYS('2025-01-01') = 739617.
const TO_DAYS_OFFSET = 1721059.5;
const MACROS = {
  YEAR: [1, a => int(`strftime('%Y', ${a[0]})`)],
  MONTH: [1, a => int(`strftime('%m', ${a[0]})`)],
  DAY: [1, a => int(`strftime('%d', ${a[0]})`)],
  DAYOFMONTH: [1, a => int(`strftime('%d', ${a[0]})`)],
  HOUR: [1, a => int(`strftime('%H', ${a[0]})`)],
  MINUTE: [1, a => int(`strftime('%M', ${a[0]})`)],
  SECOND: [1, a => int(`strftime('%S', ${a[0]})`)],
  QUARTER: [1, a => `((${int(`strftime('%m', ${a[0]})`)} + 2) / 3)`],
  DAYOFWEEK: [1, a => `(${int(`strftime('%w', ${a[0]})`)} + 1)`],
  WEEKDAY: [1, a => `((${int(`strftime('%w', ${a[0]})`)} + 6) % 7)`],
  DATEDIFF: [2, a => int(`(julianday(date(${a[0]})) - julianday(date(${a[1]})))`)],
  DATE_ADD: [2, a => shift(a[0], a[1], '')],
  ADDDATE: [2, a => shift(a[0], a[1], '')],
  DATE_SUB: [2, a => shift(a[0], a[1], '-')],
  SUBDATE: [2, a => shift(a[0], a[1], '-')],
  LAST_DAY: [1, a => `date(${a[0]}, 'start of month', '+1 month', '-1 day')`],
  IF: [3, a => `iif(${a[0]}, ${a[1]}, ${a[2]})`],
  LEFT: [2, a => `substr(${a[0]}, 1, ${a[1]})`],
  RIGHT: [2, a => `substr(${a[0]}, -(${a[1]}))`],
  // MySQL's CONCAT is NULL when any argument is NULL; SQLite's concat() skips NULLs, but || doesn't.
  CONCAT: [0, a => `(${atLeast('CONCAT', 1, a).map(x => `(${x})`).join(' || ')}${a.length === 1 ? " || ''" : ''})`],
  ISNULL: [1, a => `((${a[0]}) IS NULL)`],
  FIELD: [0, a => `CASE ${atLeast('FIELD', 2, a)[0]} ${a.slice(1).map((x, k) => `WHEN ${x} THEN ${k + 1}`).join(' ')} ELSE 0 END`],
  TIMESTAMPDIFF: [3, tsdiff],
  CAST: [1, a => castTo(a[0])],
  EXTRACT: [1, a => extract(a[0])],
  TO_DAYS: [1, a => int(`(julianday(date(${a[0]})) - ${TO_DAYS_OFFSET})`)],
  FROM_DAYS: [1, a => `date((${a[0]}) + ${TO_DAYS_OFFSET})`],
  UNIX_TIMESTAMP: [0, a => { if (a.length > 1) throw new Error(`UNIX_TIMESTAMP() takes 0 or 1 arguments, got ${a.length}.`); return int(`strftime('%s', ${a.length ? a[0] : "'now'"})`); }],
  PERIOD_DIFF: [2, a => `(${periodMonths(a[0])} - ${periodMonths(a[1])})`],
  PERIOD_ADD: [2, a => { const t = `(${periodMonths(a[0])} + (${a[1]}))`; return `((${t} / 12) * 100 + ${t} % 12 + 1)`; }],
  // The JavaScript helper returns a float (see above), so the cast keeps TIME_TO_SEC an integer.
  TIME_TO_SEC: [1, a => int(`mysql_time_to_sec(${a[0]})`)],
  GREATEST: [0, a => `max(${a.join(', ')})`],
  LEAST: [0, a => `min(${a.join(', ')})`],
  // SQLite has CEIL but not MySQL's CEILING. Its % truncates both operands to integers, so it serves MOD only when both are
  // integers (exact at any size); other operands go to a JavaScript remainder. Either way MOD(7.5, 2) = 1.5 and MOD(-7, 3) = -1
  // as in MySQL (the sign follows the dividend), and MOD(x, 0) is NULL.
  CEILING: [1, a => `ceil(${a[0]})`],
  MOD: [2, a => `(CASE WHEN typeof((${a[0]})) = 'integer' AND typeof((${a[1]})) = 'integer' THEN (${a[0]}) % (${a[1]}) ELSE mysql_mod((${a[0]}), (${a[1]})) END)`]
};
// Index just past a string literal, quoted identifier or comment starting at i, or -1.
function skipQuoted(s, i) {
  const c = s[i];
  if (c === "'" || c === '"' || c === '`') {
    let j = i + 1;
    while (j < s.length) { if (s[j] === c) { if (s[j + 1] === c) { j += 2; continue; } return j + 1; } j++; }
    return s.length;
  }
  if (c === '-' && s[i + 1] === '-') { const j = s.indexOf('\n', i); return j < 0 ? s.length : j; }
  if (c === '/' && s[i + 1] === '*') { const j = s.indexOf('*/', i + 2); return j < 0 ? s.length : j + 2; }
  return -1;
}
// Index of the ")" that closes the "(" at position p, or -1.
function closeParen(s, p) {
  let depth = 0;
  for (let j = p; j < s.length; j++) {
    const q = skipQuoted(s, j); if (q >= 0) { j = q - 1; continue; }
    if (s[j] === '(') depth++;
    else if (s[j] === ')' && --depth === 0) return j;
  }
  return -1;
}
function splitArgs(s) {
  const out = []; let depth = 0, start = 0;
  for (let i = 0; i < s.length; i++) {
    const k = skipQuoted(s, i); if (k >= 0) { i = k - 1; continue; }
    if (s[i] === '(') depth++; else if (s[i] === ')') depth--;
    else if (s[i] === ',' && depth === 0) { out.push(s.slice(start, i)); start = i + 1; }
  }
  out.push(s.slice(start));
  return out.map(a => a.trim());
}
function expandMacros(sql) {
  let out = '', i = 0;
  while (i < sql.length) {
    const k = skipQuoted(sql, i);
    if (k >= 0) { out += sql.slice(i, k); i = k; continue; }
    // MySQL's NULL-safe equality, a <=> b, is SQLite's a IS b (same precedence as =). Comparisons chained
    // without parentheses (a <=> b < c, a = b < c) follow SQLite's precedence, where < binds tighter, not MySQL's.
    if (sql.startsWith('<=>', i)) { out += ' IS '; i += 3; continue; }
    const w = /^[A-Za-z_][A-Za-z0-9_]*/.exec(sql.slice(i, i + 64));
    if (!w || (i > 0 && /[A-Za-z0-9_$]/.test(sql[i - 1]))) { out += sql[i++]; continue; }
    const name = w[0].toUpperCase(), macro = MACROS[name];
    let p = i + w[0].length;
    while (/\s/.test(sql[p] || '')) p++;
    if (!macro || sql[p] !== '(' || /\.\s*$/.test(out)) { out += w[0]; i += w[0].length; continue; }
    const j = closeParen(sql, p);
    if (j < 0) { out += sql.slice(i); break; }
    const inner = sql.slice(p + 1, j);
    const args = inner.trim() ? splitArgs(inner).map(expandMacros) : [];
    if (macro[0] && args.length !== macro[0]) throw new Error(`${name}() takes ${macro[0]} argument${macro[0] > 1 ? 's' : ''}, got ${args.length}.`);
    out += macro[1](args);
    i = j + 1;
  }
  return out;
}
// MySQL's date-interval frames (RANGE BETWEEN INTERVAL 6 DAY PRECEDING AND CURRENT ROW over a DATE or DATETIME key) have no
// SQLite form, because SQLite stores dates as text. Inside a window spec whose RANGE frame uses INTERVAL, the single ORDER BY key
// becomes whole seconds since 1970 and each INTERVAL n unit becomes n times that unit's seconds: the same rows, as a numeric RANGE.
const FRAME_SECS = { SECOND: 1, MINUTE: 60, HOUR: 3600, DAY: 86400, WEEK: 604800 };
function intervalFrames(sql) {
  if (!/\bINTERVAL\b/i.test(sql) || !/\bRANGE\b/i.test(sql)) return sql;
  let out = '', i = 0;
  while (i < sql.length) {
    const k = skipQuoted(sql, i);
    if (k >= 0) { out += sql.slice(i, k); i = k; continue; }
    if (sql[i] !== '(') { out += sql[i++]; continue; }
    const j = closeParen(sql, i);
    if (j < 0) { out += sql.slice(i); break; }
    out += '(' + intervalSpec(intervalFrames(sql.slice(i + 1, j))) + ')';
    i = j + 1;
  }
  return out;
}
function intervalSpec(spec) {
  // Comments in the spec go first, so a -- comment after the ORDER BY key can't swallow the rewrite's closing parens.
  const bare = stripComments(spec);
  const m = /^([\s\S]*?\bORDER\s+BY\s+)([\s\S]+?)(\s+(?:ASC|DESC))?(\s+RANGE\s+)([\s\S]*\bINTERVAL\b[\s\S]*)$/i.exec(bare);
  if (!m || /\b(SELECT|FROM)\b/i.test(topLevel(bare)) || splitArgs(m[2]).length !== 1) return spec;
  // MySQL allows an INTERVAL bound only over a DATE, DATETIME or TIME key, so numbers and strings are refused as it refuses them.
  const key = m[2].trim();
  if (/^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(key) || /^(TO_DAYS|TO_SECONDS|UNIX_TIMESTAMP|DATEDIFF|TIMESTAMPDIFF|YEAR|MONTH|DAY|DAYOFMONTH|DAYOFYEAR|WEEK|QUARTER)\s*\(/i.test(key))
    throw new Error(`RANGE frame has ORDER BY expression of numeric type, INTERVAL bound value not allowed (${key}). Order by the date itself with INTERVAL 6 DAY PRECEDING, or by a day number such as TO_DAYS(d) with 6 PRECEDING.`);
  if (/^(DATE_FORMAT|CONCAT|LEFT|SUBSTRING|SUBSTR|LPAD|MONTHNAME|DAYNAME)\s*\(/i.test(key))
    throw new Error(`RANGE frame with INTERVAL bound needs a DATE, DATETIME or TIME ORDER BY key, got the string ${key}. Order by the date itself.`);
  const frame = m[5].replace(/\bINTERVAL\s+([\s\S]+?)\s+([A-Za-z]+)\s+(PRECEDING|FOLLOWING)\b/gi, (all, n, unit, dir) => {
    const u = unit.toUpperCase(), secs = FRAME_SECS[u];
    if (!secs && FRAME_SECS[u.replace(/S$/, '')]) throw new Error(`Interval units are singular in MySQL: write INTERVAL ${n} ${u.replace(/S$/, '')}, not ${u}.`);
    if (!secs) throw new Error(`A RANGE frame over dates runs here with SECOND, MINUTE, HOUR, DAY or WEEK intervals, got ${unit}. For months, order by a month number such as YEAR(d) * 12 + MONTH(d).`);
    // MySQL rounds a fractional count of minutes, hours, days or weeks to a whole number (INTERVAL 1.5 DAY is 2 days); seconds keep fractions.
    const lit = /^'?\s*(\d+(?:\.\d*)?|\.\d+)\s*'?$/.exec(n.trim());
    if (lit && u !== 'SECOND') return `${Math.round(+lit[1]) * secs} ${dir}`;
    return `(${n}) * ${secs} ${dir}`;
  });
  return m[1] + `CAST(strftime('%s', ${key}) AS INTEGER)` + (m[3] || '') + m[4] + frame;
}
// The SQL with each comment outside quotes replaced by a space.
function stripComments(sql) {
  let out = '', i = 0;
  while (i < sql.length) {
    const k = skipQuoted(sql, i);
    if (k < 0) { out += sql[i++]; continue; }
    out += sql[i] === '-' || sql[i] === '/' ? ' ' : sql.slice(i, k);
    i = k;
  }
  return out;
}
// String-returning helpers can stay as JavaScript functions.
function addCompat(db) {
  const f = (name, fn) => db.create_function(name, fn);
  f('DAYNAME', v => { const d = parseD(v); return d ? DAYS[d.getUTCDay()] : null; });
  f('MONTHNAME', v => { const d = parseD(v); return d ? MONTHS[d.getUTCMonth()] : null; });
  f('DATE_FORMAT', (v, fmt) => { const d = parseD(v); if (!d || fmt === null) return null;
    const map = { Y: d.getUTCFullYear(), y: String(d.getUTCFullYear()).slice(2), m: pad(d.getUTCMonth() + 1), c: d.getUTCMonth() + 1,
      d: pad(d.getUTCDate()), e: d.getUTCDate(), M: MONTHS[d.getUTCMonth()], b: MONTHS[d.getUTCMonth()].slice(0, 3),
      W: DAYS[d.getUTCDay()], a: DAYS[d.getUTCDay()].slice(0, 3), H: pad(d.getUTCHours()), i: pad(d.getUTCMinutes()), s: pad(d.getUTCSeconds()), '%': '%' };
    return String(fmt).replace(/%(.)/g, (m, k) => (k in map ? map[k] : m)); });
  f('TIMEDIFF', (a, b) => { const x = timeSecs(a), y = timeSecs(b); return x === null || y === null ? null : secsToTime(x - y); });
  f('mysql_time_to_sec', v => timeSecs(v, true));
  // MOD for non-integers: a floating-point remainder whose sign follows the dividend, NULL for a zero divisor, as in MySQL.
  // Binary floats keep their noise (MOD(5.5, 2.2) is 1.0999999999999996, where MySQL's exact decimals give 1.1); ROUND removes it.
  f('mysql_mod', (a, b) => { if (a === null || b === null) return null; const num = v => (typeof v === 'number' ? v : parseFloat(v) || 0);
    const x = num(a), y = num(b); return y === 0 ? null : x % y; });
  f('STR_TO_DATE', strToDate);
}
// Seconds in a time ('[-]HHH:MM:SS') or a datetime (from 1970, or from midnight when timeOfDay is set), or null.
function timeSecs(v, timeOfDay) {
  if (v === null || v === undefined) return null;
  const d = parseD(v);
  if (d) return timeOfDay ? d.getUTCHours() * 3600 + d.getUTCMinutes() * 60 + d.getUTCSeconds() : d.getTime() / 1000;
  const m = String(v).trim().match(/^(-)?(\d+):(\d{1,2})(?::(\d{1,2}))?$/);
  return m ? (m[1] ? -1 : 1) * (+m[2] * 3600 + +m[3] * 60 + +(m[4] || 0)) : null;
}
function secsToTime(s) {
  const a = Math.abs(s);
  return (s < 0 ? '-' : '') + pad(Math.floor(a / 3600)) + ':' + pad(Math.floor(a % 3600 / 60)) + ':' + pad(Math.floor(a % 60));
}
// STR_TO_DATE(s, format): a date ('YYYY-MM-DD'), or a datetime when the format has a time part; null when s doesn't fit.
function strToDate(s, fmt) {
  if (s === null || s === undefined || fmt === null || fmt === undefined) return null;
  const num = '(\\d{1,2})', parts = [];
  let re = '^\\s*', hasTime = false;
  String(fmt).replace(/%(.)|([^%]+)/g, (all, k, lit) => {
    if (lit !== undefined) { re += lit.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s*'); return; }
    const spec = { Y: ['(\\d{4})', 'Y'], y: ['(\\d{2})', 'y'], m: [num, 'm'], c: [num, 'm'], d: [num, 'd'], e: [num, 'd'],
      H: [num, 'H'], k: [num, 'H'], h: [num, 'h'], l: [num, 'h'], I: [num, 'h'], i: ['(\\d{2})', 'i'], s: ['(\\d{2})', 's'], S: ['(\\d{2})', 's'],
      p: ['(AM|PM)', 'p'], M: ['([A-Za-z]+)', 'M'], b: ['([A-Za-z]{3})', 'M'], '%': ['%', null] }[k];
    if (!spec) { re += '\\S*?'; return; }
    re += spec[0];
    if (spec[1]) parts.push(spec[1]);
    if ('HhisSp'.includes(spec[1] || '-')) hasTime = true;
  });
  const m = new RegExp(re, 'i').exec(String(s));
  if (!m) return null;
  const v = { Y: 0, m: 0, d: 0, H: 0, i: 0, s: 0 };
  let pm = null, h12 = null;
  for (let j = 0; j < parts.length; j++) {
    const x = m[j + 1], p = parts[j];
    if (p === 'y') v.Y = +x + (+x < 70 ? 2000 : 1900);
    else if (p === 'M') { const k = MONTHS.findIndex(n => n.toLowerCase().startsWith(x.toLowerCase()) && (x.length === 3 || n.toLowerCase() === x.toLowerCase())); if (k < 0) return null; v.m = k + 1; }
    else if (p === 'p') pm = x.toUpperCase() === 'PM';
    else if (p === 'h') h12 = +x;
    else v[p] = +x;
  }
  if (h12 !== null) v.H = (h12 % 12) + (pm ? 12 : 0);
  const dt = new Date(Date.UTC(v.Y, v.m - 1, v.d));
  if (v.m < 1 || v.m > 12 || v.d < 1 || dt.getUTCDate() !== v.d || v.H > 23 || v.i > 59 || v.s > 59) return null;
  const date = String(v.Y).padStart(4, '0') + '-' + pad(v.m) + '-' + pad(v.d);
  return hasTime ? `${date} ${pad(v.H)}:${pad(v.i)}:${pad(v.s)}` : date;
}

/* ---------- Reading the shape of a query ---------- */
// The query with strings, comments and everything inside parentheses removed.
function topLevel(sql) {
  let out = '', depth = 0;
  for (let i = 0; i < sql.length; i++) {
    const k = skipQuoted(sql, i); if (k >= 0) { i = k - 1; out += ' '; continue; }
    if (sql[i] === '(') { depth++; continue; }
    if (sql[i] === ')') { depth--; out += ' '; continue; }
    if (depth === 0) out += sql[i];
  }
  return out;
}
// MySQL resolves ORDER BY names against the select list first, so after SELECT a.patient_id … FROM d a JOIN d b,
// ORDER BY patient_id means a.patient_id; SQLite calls it ambiguous. So a select item t.col with no alias
// gets AS col (unless another item in the list already has that name). The column's name doesn't change.
const IDENT = '(?:`[^`]+`|"[^"]+"|[A-Za-z_][A-Za-z0-9_$]*)';
const QUALIFIED = new RegExp(`^${IDENT}\\s*\\.\\s*(${IDENT})$`);
const LIST_END = /^(from|where|group|having|order|limit|union|intersect|except|window|into)\b/i;
const bareName = s => s.replace(/^[`"]|[`"]$/g, '').toLowerCase();
function aliasQualifiedColumns(sql) {
  const inserts = [];
  for (let i = 0; i < sql.length; i++) {
    const k = skipQuoted(sql, i); if (k >= 0) { i = k - 1; continue; }
    if (!/^select\b/i.test(sql.slice(i, i + 7)) || (i > 0 && /[A-Za-z0-9_$.]/.test(sql[i - 1]))) continue;
    // The items of this select list: [start, end) of each, split at commas outside parentheses.
    const items = [];
    let j = i + 6, depth = 0, start = j;
    const d = /^\s+(distinct|all)\b/i.exec(sql.slice(j)); if (d) start = j = j + d[0].length;
    for (; j < sql.length; j++) {
      const q = skipQuoted(sql, j); if (q >= 0) { j = q - 1; continue; }
      const c = sql[j];
      if (c === '(') depth++;
      else if (c === ')') { if (--depth < 0) break; }
      else if (depth === 0 && c === ';') break;
      else if (depth === 0 && c === ',') { items.push([start, j]); start = j + 1; }
      else if (depth === 0 && /[A-Za-z]/.test(c) && !/[A-Za-z0-9_$.]/.test(sql[j - 1] || '') && LIST_END.test(sql.slice(j, j + 10))) break;
    }
    items.push([start, j]);
    const texts = items.map(([a, b]) => sql.slice(a, b).trim());
    // Names the items already have: an alias, or a column's own name.
    const names = texts.map(t => { const m = new RegExp(`(?:^|[\\s.)])(${IDENT})$`).exec(t); return m ? bareName(m[1]) : null; });
    texts.forEach((t, n) => {
      const m = QUALIFIED.exec(t);
      if (!m || names.some((x, o) => o !== n && x === bareName(m[1]))) return;
      let end = items[n][1]; while (end > items[n][0] && /\s/.test(sql[end - 1])) end--;
      inserts.push([end, ' AS ' + m[1]]);
    });
  }
  let out = sql;
  inserts.sort((a, b) => b[0] - a[0]).forEach(([p, s]) => { out = out.slice(0, p) + s + out.slice(p); });
  return out;
}
// True when the outermost query has its own ORDER BY (one inside OVER (...) or a subquery does not count).
const hasTopLevelOrderBy = sql => /\border\s+by\b/i.test(topLevel(sql));
function skipSpace(s, i) {
  for (;;) {
    while (/\s/.test(s[i] || '')) i++;
    const k = (s[i] === '-' && s[i + 1] === '-') || (s[i] === '/' && s[i + 1] === '*') ? skipQuoted(s, i) : -1;
    if (k < 0) return i;
    i = k;
  }
}
// The CTEs of a WITH query, in order. Each has a query that shows that step's rows.
function cteSteps(sql) {
  const steps = [];
  let i = skipSpace(sql, 0);
  if (!/^with\b/i.test(sql.slice(i, i + 5))) return steps;
  i = skipSpace(sql, i + 4);
  if (/^recursive\b/i.test(sql.slice(i, i + 10))) i = skipSpace(sql, i + 9);
  for (;;) {
    const m = /^(`[^`]+`|"[^"]+"|[A-Za-z_][A-Za-z0-9_]*)/.exec(sql.slice(i));
    if (!m) break;
    const name = m[1];
    i = skipSpace(sql, i + name.length);
    if (sql[i] === '(') { const c = closeParen(sql, i); if (c < 0) break; i = skipSpace(sql, c + 1); }
    if (!/^as\b/i.test(sql.slice(i, i + 3))) break;
    i = skipSpace(sql, i + 2);
    const mat = /^(not\s+)?materialized\b/i.exec(sql.slice(i));
    if (mat) i = skipSpace(sql, i + mat[0].length);
    if (sql[i] !== '(') break;
    const end = closeParen(sql, i);
    if (end < 0) break;
    steps.push({ name: name.replace(/^[`"]|[`"]$/g, ''), sql: sql.slice(0, end + 1) + '\nSELECT * FROM ' + name });
    i = skipSpace(sql, end + 1);
    if (sql[i] !== ',') break;
    i = skipSpace(sql, i + 1);
  }
  return steps;
}

/* ---------- Pasted MySQL scripts ----------
   Makes a MySQL setup script run on SQLite: drops CREATE/DROP DATABASE and USE statements, and MySQL-only
   table options. Types such as VARCHAR(255), DECIMAL(8,2) and INT need no change. */
function cleanMysqlScript(sql) {
  return sql
    .replace(/^\s*(CREATE|DROP)\s+(DATABASE|SCHEMA)\b[^;]*;/gim, '')
    .replace(/^\s*USE\s+[^;]+;/gim, '')
    // SQLite numbers rows automatically only for a column declared exactly INTEGER PRIMARY KEY.
    .replace(/\b(TINY|SMALL|MEDIUM|BIG)?INT(EGER)?(\s*\(\d+\))?(\s+UNSIGNED)?(\s+NOT\s+NULL)?\s+AUTO_INCREMENT\b/gi, 'INTEGER')
    .replace(/\bAUTO_INCREMENT\b(\s*=\s*\d+)?/gi, '')
    .replace(/\b(ENGINE|DEFAULT\s+CHARSET|CHARSET|COLLATE)\s*=?\s*\w+/gi, '')
    .replace(/\bUNSIGNED\b/gi, '');
}

/* ---------- Running and judging ---------- */
let SQL = null;
function makeDb(task, extra) {
  const db = new SQL.Database();
  addCompat(db);
  db.exec(task.setup);
  if (extra) db.exec(extra);
  return db;
}
function runQuery(db, sql) {
  let last = null;
  for (const st of db.iterateStatements(expandMacros(intervalFrames(aliasQualifiedColumns(sql))))) {
    const columns = st.getColumnNames();
    const rows = [];
    while (st.step()) rows.push(st.get());
    if (columns.length) last = { columns, rows };
  }
  if (!last) throw new Error('No result set. Write a SELECT (or WITH … SELECT) query.');
  return last;
}
// Numbers are compared to 6 decimals: enough to absorb float noise, tight enough that a missing ROUND shows.
function norm(v) {
  if (v === null || v === undefined) return null;
  if (typeof v === 'number') return Math.round(v * 1e6) / 1e6;
  if (typeof v === 'string' && /^-?\d+(\.\d+)?$/.test(v.trim())) return Math.round(Number(v) * 1e6) / 1e6;
  return String(v);
}
const rowKey = r => JSON.stringify(r.map(norm));
// Which cells of each wrong row differ. A wrong row is paired with an expected row that no correct row used:
// the one at the same position when order matters, otherwise the one it shares the most values with.
// A wrong row with no partner (an extra row) is marked whole. Returns Map(row index -> Set of column indexes).
function diffCells(urows, erows, bad, unmatched, ordered) {
  const cells = new Map(), free = new Set(unmatched);
  [...bad].sort((a, b) => a - b).forEach(i => {
    const u = urows[i].map(norm);
    let best = -1, score = -1;
    if (ordered) { if (free.has(i)) best = i; }
    else free.forEach(j => { const e = erows[j]; let n = 0; u.forEach((v, c) => { if (v === norm(e[c])) n++; }); if (n > score) { score = n; best = j; } });
    const set = new Set();
    if (best < 0) u.forEach((_, c) => set.add(c));
    else { free.delete(best); u.forEach((v, c) => { if (v !== norm(erows[best][c])) set.add(c); }); }
    cells.set(i, set);
  });
  return cells;
}
// Column names (any letter case) and their order must match, as on LeetCode. Returns { ok, kind, msg, bad }.
function compare(user, exp, ordered) {
  const lc = a => a.map(c => String(c).toLowerCase());
  const ue = lc(user.columns), ee = lc(exp.columns);
  if (ue.length !== ee.length)
    return { ok: false, kind: 'columns', msg: `Expected ${ee.length} column${ee.length > 1 ? 's' : ''} (${exp.columns.join(', ')}), got ${ue.length} (${user.columns.join(', ')}).` };
  if (ue.join('\u0001') !== ee.join('\u0001')) {
    const sameSet = [...ue].sort().join('\u0001') === [...ee].sort().join('\u0001');
    return { ok: false, kind: 'columns', msg: sameSet
      ? `Right columns, wrong order. Expected: ${exp.columns.join(', ')}.`
      : `Column names must match the prompt. Expected: ${exp.columns.join(', ')}. Yours: ${user.columns.join(', ')}. Name computed columns with AS.` };
  }
  const ek = exp.rows.map(rowKey), uk = user.rows.map(rowKey);
  const bad = new Set();
  const unmatched = [];
  if (ordered) {
    uk.forEach((k, i) => { if (k !== ek[i]) bad.add(i); });
    ek.forEach((k, i) => { if (uk[i] !== k) unmatched.push(i); });
  } else {
    const pool = new Map();
    ek.forEach((k, i) => { if (!pool.has(k)) pool.set(k, []); pool.get(k).push(i); });
    uk.forEach((k, i) => { const a = pool.get(k); if (a && a.length) a.shift(); else bad.add(i); });
    pool.forEach(a => unmatched.push(...a));
  }
  const cells = diffCells(user.rows, exp.rows, bad, unmatched, ordered);
  if (uk.length !== ek.length) return { ok: false, kind: 'rows', msg: `Expected ${ek.length} row${ek.length === 1 ? '' : 's'}, got ${uk.length}.`, bad, cells };
  if (bad.size) {
    if (ordered && [...uk].sort().join('|') === [...ek].sort().join('|'))
      return { ok: false, kind: 'order', msg: 'Right rows, wrong order. Check your ORDER BY against the prompt.', bad, cells };
    return { ok: false, kind: 'rows', msg: `${bad.size} row${bad.size === 1 ? '' : 's'} differ from the expected output. The cells that differ are highlighted.`, bad, cells };
  }
  return { ok: true };
}
function expectedFor(task, extra) {
  const db = makeDb(task, extra);
  try { return runQuery(db, task.ref); } finally { db.close(); }
}
function userFor(task, extra, sql) {
  const db = makeDb(task, extra);
  try { return runQuery(db, sql); } finally { db.close(); }
}
const NO_ORDER_BY = 'The prompt asks for a specific order, but your final SELECT has no ORDER BY. Without one, a database may return rows in any order, even if they happen to look sorted here.';
// One query against one data set. Returns { ok, kind, msg, bad, got, exp }; kind is error | columns | rows | order.
function judge(task, sql, extra) {
  const exp = expectedFor(task, extra);
  let got;
  try { got = userFor(task, extra, sql); } catch (e) { return { ok: false, kind: 'error', msg: e.message, exp }; }
  const c = compare(got, exp, task.ordered);
  if (c.ok && task.ordered && !hasTopLevelOrderBy(sql)) return { ok: false, kind: 'order', msg: NO_ORDER_BY, got, exp, bad: new Set() };
  return Object.assign(c, { got, exp });
}
/* ---------- Generated test data ----------
   A hidden test can build its rows with code instead of listing them: { name, skill, build(g) }.
   build returns INSERT statements (use g.insert); g is seeded from the task id and the test's name,
   so the data is identical on every run and every device. */
const NAMES = ('Aaron Abby Adam Aisha Alan Alex Alma Amir Amy Ana Andre Anika Anna Ari Arjun Ava Ben Bea Beth Bo Brad Bree Cai Cam Cara Carl Cat Chen Chloe Cleo Cody Cole Cy Dale Dan Dara Dee Dev Di Dina Dom Drew Ed Eli Ella Emi Emma Eric Esme Eva Eve Ezra Faye Fern Finn Flo Fox Gabe Gia Gil Gus Hal Hana Hap Hugo Ian Ida Ike Ines Ira Isla Ivy Jack Jade Jay Jen Jo Joel Jon Jude June Kai Kara Kate Kim Kit Kofi Lars Lea Lee Leo Lev Lia Lily Lou Luca Lucy Luis Luz Mae Mai Max Maya Mei Mia Milo Mina Moe Nate Nia Nico Nina Noa Noor Omar Ona Oren Otto Pam Pat Pia Raj Ravi Rex Rhea Rita Rob Rosa Roy Ruby Ruth Sam Sara Seb Shay Sol Sky Tam Tao Tess Theo Tia Tom Tov Uma Una Val Vic Vik Wes Wil Xi Yan Yara Yuki Zac Zara Zed Zoe Zuri').split(' ');
function hashStr(t) { let h = 2166136261; for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
const lit = v => (v === null || v === undefined ? 'NULL' : typeof v === 'number' ? String(v) : "'" + String(v).replace(/'/g, "''") + "'");
const dayMs = d => Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10));
const isoDay = ms => new Date(ms).toISOString().slice(0, 10);
function makeGen(seedText) {
  let a = hashStr(seedText);
  const rand = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const g = {
    rand,
    pad,
    int: (lo, hi) => lo + Math.floor(rand() * (hi - lo + 1)),
    chance: p => rand() < p,
    pick: arr => arr[Math.floor(rand() * arr.length)],
    weighted: pairs => { let r = rand() * pairs.reduce((s, p) => s + p[1], 0); for (const [v, w] of pairs) if ((r -= w) < 0) return v; return pairs[pairs.length - 1][0]; },
    shuffle: arr => { const o = arr.slice(); for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; },
    // A day between from and to (inclusive), as 'YYYY-MM-DD'.
    date: (from, to) => isoDay(dayMs(from) + Math.floor(rand() * ((dayMs(to) - dayMs(from)) / 864e5 + 1)) * 864e5),
    addDays: (d, n) => isoDay(dayMs(d) + n * 864e5),
    daysBetween: (a2, b2) => Math.round((dayMs(b2) - dayMs(a2)) / 864e5),
    time: (h0 = 0, h1 = 23) => pad(g.int(h0, h1)) + ':' + pad(g.int(0, 59)) + ':' + pad(g.int(0, 59)),
    // n first names; with repeats only when unique is false or n is larger than the pool.
    names: (n, unique = true) => unique && n <= NAMES.length ? g.shuffle(NAMES).slice(0, n) : Array.from({ length: n }, () => g.pick(NAMES)),
    // INSERT statements for rows (arrays of values), in chunks.
    insert: (table, rows) => { let out = ''; for (let i = 0; i < rows.length; i += 400) out += `INSERT INTO ${table} VALUES ` + rows.slice(i, i + 400).map(r => '(' + r.map(lit).join(',') + ')').join(',') + ';\n'; return out; }
  };
  return g;
}
const built = new WeakMap();
function caseSql(task, cs) {
  if (!cs.build) return cs.sql;
  if (!built.has(cs)) built.set(cs, cs.build(makeGen(task.id + '|' + cs.name)));
  return built.get(cs);
}
// The sample data plus every hidden test, with generated tests' rows built.
const casesOf = task => [{ name: 'Sample data', sql: null, skill: (task.skills || [])[0] }]
  .concat((task.hidden || []).map(h => (h.build ? Object.assign({}, h, { sql: caseSql(task, h), generated: true }) : h)));

/* ---------- Rendering ---------- */
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* SQL syntax highlighting: hlSQL returns escaped HTML with token spans; attachHL puts a highlighted copy
   behind a transparent textarea, so typing, selection, undo and shortcuts stay native. */
const SQL_KEYWORDS = new Set(('select from where group by order having limit offset as on join inner left right full outer cross natural using ' +
  'and or not in is null like between exists case when then else end distinct all any some union intersect except with recursive ' +
  'over partition rows range groups preceding following unbounded current row window filter asc desc ' +
  'insert into values create table view index primary key unique references default drop alter update set delete ' +
  'integer int real numeric decimal boolean varchar char bigint float double ' +
  'interval true false escape collate signed unsigned div').split(' '));
function hlSQL(src) {
  const s = String(src); let out = '', i = 0;
  const span = (cls, t) => `<span class="sx-${cls}">${esc(t)}</span>`;
  while (i < s.length) {
    const c = s[i], rest = s.slice(i);
    let m;
    if (c === '-' && s[i + 1] === '-' || c === '#') { const j = s.indexOf('\n', i); const e = j < 0 ? s.length : j; out += span('com', s.slice(i, e)); i = e; continue; }
    if (c === '/' && s[i + 1] === '*') { const j = s.indexOf('*/', i + 2); const e = j < 0 ? s.length : j + 2; out += span('com', s.slice(i, e)); i = e; continue; }
    if (c === "'" || c === '"' || c === '`') {
      let j = i + 1;
      while (j < s.length) { if (s[j] === '\\' && c !== '`') { j += 2; continue; } if (s[j] === c) { if (s[j + 1] === c) { j += 2; continue; } j++; break; } j++; }
      out += span(c === '`' ? 'id' : 'str', s.slice(i, j)); i = j; continue;
    }
    if ((m = /^\d+(\.\d+)?([eE][+-]?\d+)?/.exec(rest)) && !/[\w$]/.test(s[i - 1] || '')) { out += span('num', m[0]); i += m[0].length; continue; }
    if ((m = /^[A-Za-z_][\w$]*/.exec(rest))) {
      const w = m[0], after = s.slice(i + w.length);
      if (/^\s*\(/.test(after) && !/^(in|as|on|over|exists|values|using|into|and|or|not|any|all|some|filter|window)$/i.test(w)) out += span('fn', w);
      else if (SQL_KEYWORDS.has(w.toLowerCase()) && s[i - 1] !== '.') out += span('kw', w);
      else out += esc(w);
      i += w.length; continue;
    }
    out += esc(c); i++;
  }
  return out;
}
function attachHL(ta) {
  if (!ta || ta.dataset.hl) return;
  ta.dataset.hl = '1';
  const box = document.createElement('div'); box.className = 'hl-box';
  const pre = document.createElement('pre'); pre.className = 'hl ' + ta.className; pre.setAttribute('aria-hidden', 'true');
  ta.parentNode.insertBefore(box, ta); box.appendChild(pre); box.appendChild(ta);
  ta.classList.add('hl-on');
  const proto = Object.getPrototypeOf(ta), desc = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value');
  const paint = () => { pre.innerHTML = hlSQL(desc.get.call(ta)) + '\n'; pre.scrollTop = ta.scrollTop; pre.scrollLeft = ta.scrollLeft; };
  Object.defineProperty(ta, 'value', { configurable: true, get() { return desc.get.call(ta); }, set(v) { desc.set.call(ta, v); paint(); } });
  const srt = proto.setRangeText; ta.setRangeText = function () { const r = srt.apply(ta, arguments); paint(); return r; };
  ta.addEventListener('input', paint);
  ta.addEventListener('scroll', () => { pre.scrollTop = ta.scrollTop; pre.scrollLeft = ta.scrollLeft; });
  if (typeof ResizeObserver === 'function') new ResizeObserver(paint).observe(ta);
  paint();
}
const inl = s => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>');
// Long results show `limit` rows starting at `start` (by default, a little before the first highlighted row),
// with a row-number column and a line saying which rows are shown.
const firstBad = bad => (bad && bad.size ? Math.min(...bad) : -1);
const windowStart = (n, bad, limit) => (n <= limit ? 0 : Math.max(0, Math.min(firstBad(bad) - 3, n - limit)));
function gridHTML(res, bad, opt = {}) {
  if (!res) return '';
  const n = res.rows.length, limit = opt.limit || 40;
  const long = n > limit, start = long ? (opt.start !== undefined ? Math.min(opt.start, Math.max(0, n - limit)) : windowStart(n, bad, limit)) : 0;
  const shown = res.rows.slice(start, start + (long ? limit : n));
  const head = '<tr>' + (long ? '<th>#</th>' : '') + res.columns.map(c => `<th>${esc(c)}</th>`).join('') + '</tr>';
  const body = shown.map((r, k) => { const i = start + k, x = opt.cells && opt.cells.get(i);
    return `<tr${bad && bad.has(i) ? ' class="bad"' : ''}>` + (long ? `<td class="num rowno">${i + 1}</td>` : '') + r.map((v, c) => {
      const cls = [v === null ? 'null' : typeof v === 'number' ? 'num' : '', x && x.has(c) ? 'x' : ''].filter(Boolean).join(' ');
      return `<td${cls ? ` class="${cls}"` : ''}>${v === null ? 'null' : esc(typeof v === 'number' ? +v.toFixed(6) : v)}</td>`; }).join('') + '</tr>'; }).join('');
  const note = long ? `<div class="empty">Rows ${start + 1}–${start + shown.length} of ${n.toLocaleString('en-US')}${bad && bad.size ? ` · ${bad.size} differ${bad.size === 1 ? 's' : ''}, first at row ${firstBad(bad) + 1}` : ''}</div>` : '';
  return `<div class="scroll"><table class="grid"><thead>${head}</thead><tbody>${body}</tbody></table>${n ? '' : '<div class="empty">(no rows)</div>'}${note}</div>`;
}
function tablesHTML(task, extra) {
  const db = makeDb(task, extra);
  try {
    const names = runQuery(db, "SELECT name FROM sqlite_master WHERE type='table' ORDER BY rowid").rows.map(r => r[0]);
    return names.map(n => {
      const cols = runQuery(db, `PRAGMA table_info(${n})`).rows.map(r => `${r[1]} ${String(r[2]).toLowerCase()}`);
      const count = runQuery(db, `SELECT COUNT(*) FROM ${n}`).rows[0][0], big = count > 30;
      const data = runQuery(db, `SELECT * FROM ${n}${big ? ' LIMIT 12' : ''}`);
      return `<div class="tbl"><div class="cap">${esc(n)} <span>(${esc(cols.join(', '))})</span></div>${gridHTML(data)}${big ? `<div class="empty">First 12 of ${count.toLocaleString('en-US')} rows</div>` : ''}</div>`;
    }).join('');
  } finally { db.close(); }
}
const STATUS = { untouched: 'Not started', attempted: 'Attempted', passed: 'Solved', gaveup: 'Saw solution' };
const isDone = st => st.status === 'passed' || st.status === 'gaveup';
const clock = ms => { const s = Math.floor(ms / 1000); return Math.floor(s / 60) + ':' + pad(s % 60); };
const fmtMin = ms => (ms < 60000 ? '< 1 min' : Math.round(ms / 60000) + ' min');
function blankState() {
  return { sql: '', status: 'untouched', runs: 0, submits: 0, hints: 0, ms: 0, feel: null, failedCases: [], opened: [], custom: '', solvedSubmits: null, lastSubmitted: null };
}

/* ---------- The task workspace ----------
   mount(el, task, st, o): st is the saved state for this task (see blankState).
   o: { save(), onStatus(), meta (html), nextLabel, onNext(), targetMin, onReset() } */
function mount(el, task, st, o) {
  Object.keys(blankState()).forEach(k => { if (st[k] === undefined) st[k] = blankState()[k]; });
  if (!st.sql && task.starter && st.status === 'untouched') st.sql = task.starter;
  const hidden = casesOf(task).slice(1);
  let sel = 'sample'; // 'sample' | index into hidden | 'custom'
  let customErr = null;

  document.body.classList.add('working');
  el.innerHTML = `<div class="ws"><div class="ws-l">
    <div class="plane"><div class="meta">${o.meta || ''}</div><h2>${esc(task.title)}</h2></div>
    <div class="card prompt-card">
    <div class="prompt">${task.prompt}</div>
    <div class="casebar" id="casebar"></div>
    <div class="casepanel" id="casepanel"></div>
    </div></div>
    <div class="ws-r">
    <div class="editor-wrap">
      <div class="editor-bar"><span>query.sql</span><span><span class="timer" id="timer"></span> · <span id="tstat"></span></span></div>
      <textarea class="sql" id="sql" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" aria-label="Your SQL query" placeholder="-- Write your query here"></textarea>
    </div>
    <div class="actions">
      <button class="btn" type="button" id="run">Run <span class="k">⌘↵</span></button>
      <select class="stepsel" id="step" aria-label="Which step of the query to show" hidden></select>
      <button class="btn primary" type="button" id="submit">Submit <span class="k">⇧⌘↵</span></button>
      <button class="btn" type="button" id="hint"></button>
      <span class="spacer"></span>
      <button class="btn" type="button" id="giveup">Show solution</button>
      ${o.onReset ? '<button class="btn" type="button" id="again" hidden>Solve again</button>' : ''}
      ${o.onNext ? `<button class="btn" type="button" id="next">${esc(o.nextLabel || 'Next →')}</button>` : ''}
    </div>
    <div id="hints" class="out"></div>
    <div id="out" class="out" aria-live="polite"></div>
    <div id="after" class="out"></div>
  </div></div>`;
  const $ = id => el.querySelector('#' + id);
  const ta = $('sql'), out = $('out'), stepSel = $('step');
  attachHL(ta);
  ta.value = st.sql || '';

  const extra = () => (sel === 'sample' ? null : sel === 'custom' ? (st.custom || null) : hidden[sel].sql);
  const caseName = () => (sel === 'sample' ? 'the sample data' : sel === 'custom' ? 'your custom data' : `the test "${hidden[sel].name}"`);
  const visible = i => isDone(st) || st.opened.includes(hidden[i].name);

  function renderCases() {
    const tab = (id, label, cls) => `<button type="button" class="casetab ${cls || ''}" data-case="${id}" aria-pressed="${String(sel) === String(id)}" title="${esc(label)}">${esc(label)}</button>`;
    let h = '<span class="label">Run against</span>' + tab('sample', 'Sample data');
    hidden.forEach((c, i) => { if (visible(i)) h += tab(i, c.name, st.failedCases.includes(c.name) && st.status !== 'passed' ? 'failed' : ''); });
    h += tab('custom', 'Custom data');
    const locked = hidden.filter((c, i) => !visible(i)).length;
    if (locked) h += `<span class="muted" style="font-size:12.5px">+ ${locked} hidden test${locked > 1 ? 's' : ''} (a test opens here once it fails)</span>`;
    $('casebar').innerHTML = h;
    let p = '';
    if (sel === 'custom') {
      p += `<h3>Your rows</h3><p class="note">Write INSERT statements. They are added on top of the sample data, and the expected output is worked out for you.</p>
        <textarea class="custom" id="custom" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" aria-label="Custom rows" placeholder="INSERT INTO table_name VALUES (...);">${esc(st.custom || '')}</textarea>
        <div class="actions"><button class="btn" type="button" id="apply">Apply rows</button></div>`;
    } else if (sel !== 'sample') {
      const h = hidden[sel];
      p += h.generated
        ? `<h3>About this test</h3><p class="note">A generated dataset, the same every time${h.about ? `: ${esc(h.about)}` : '.'} The tables below show their first rows.</p><div class="actions"><button class="btn" type="button" id="copysql">Copy the full dataset as SQL</button><span class="muted" id="copied"></span></div>`
        : `<h3>Rows this test adds</h3><pre class="solution">${hlSQL(h.sql.trim())}</pre>`;
    }
    try {
      customErr = null;
      const t = tablesHTML(task, extra()), e = gridHTML(expectedFor(task, extra()));
      p += `<h3>Tables${sel === 'sample' ? ' (sample data)' : ''}</h3><div class="tables">${t}</div><h3>Expected output</h3><div class="tables"><div class="tbl">${e}</div></div>`;
    } catch (err) {
      customErr = err.message;
      p += `<div class="msg fail"><b>Those rows didn't load.</b> ${esc(err.message)}</div>`;
    }
    $('casepanel').innerHTML = p;
    if ($('custom')) attachHL($('custom'));
  }
  $('casebar').addEventListener('click', e => {
    const b = e.target.closest('[data-case]'); if (!b) return;
    sel = /^\d+$/.test(b.dataset.case) ? +b.dataset.case : b.dataset.case;
    renderCases(); out.innerHTML = '';
  });
  $('casepanel').addEventListener('click', async e => {
    if (e.target.id === 'copysql') {
      const text = `-- ${task.title}: ${hidden[sel].name}\n${task.setup.trim()}\n${hidden[sel].sql}`;
      let ok = false;
      try { await navigator.clipboard.writeText(text); ok = true; } catch (err) {}
      $('copied').textContent = ok ? `Copied (${Math.round(text.length / 1024)} KB): schema, sample rows and this test's rows.` : "Couldn't reach the clipboard in this browser.";
      return;
    }
    if (e.target.id !== 'apply') return;
    st.custom = $('custom').value; o.save(); renderCases();
  });

  function renderSteps() {
    const steps = cteSteps(ta.value), keep = stepSel.value;
    stepSel.hidden = !steps.length;
    stepSel.innerHTML = '<option value="">Show: final result</option>' + steps.map(s => `<option value="${esc(s.name)}">Show step: ${esc(s.name)}</option>`).join('');
    if (steps.some(s => s.name === keep)) stepSel.value = keep;
  }
  let stepTimer = null;
  ta.addEventListener('input', () => { st.sql = ta.value; o.save(); clearTimeout(stepTimer); stepTimer = setTimeout(renderSteps, 300); });
  ta.addEventListener('keydown', e => {
    if (e.key === 'Tab' && !e.shiftKey) { e.preventDefault(); const s = ta.selectionStart; ta.setRangeText('  ', s, ta.selectionEnd, 'end'); st.sql = ta.value; }
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') { e.preventDefault(); e.shiftKey ? submit() : run(); }
  });

  const hintBtn = $('hint');
  function renderHints() {
    $('hints').innerHTML = task.hints.slice(0, st.hints).map((h, k) => `<div class="hint"><b>Hint ${k + 1}.</b> ${h}</div>`).join('');
    const left = task.hints.length - st.hints;
    hintBtn.textContent = left ? `Hint (${left} left)` : 'No hints left';
    hintBtn.disabled = !left;
  }
  function renderStat() {
    $('tstat').textContent = `${STATUS[st.status]}${st.submits ? ` · ${st.submits} submit${st.submits > 1 ? 's' : ''}` : ''}${st.hints ? ` · ${st.hints} hint${st.hints > 1 ? 's' : ''}` : ''}`;
    const again = $('again'); if (again) again.hidden = !isDone(st);
  }
  function renderAfter() {
    const a = $('after');
    if (!isDone(st)) { a.innerHTML = ''; return; }
    a.innerHTML = `<div><div class="label">Reference solution</div><pre class="solution">${hlSQL(task.ref)}</pre><p class="note">${task.explain}</p></div>
      <div class="feel"><span class="muted">How did this one feel?</span>${['Easy', 'OK', 'Hard'].map(f => `<button type="button" data-feel="${f}" aria-pressed="${st.feel === f}">${f}</button>`).join('')}</div>`;
    a.querySelectorAll('[data-feel]').forEach(b => b.addEventListener('click', () => { st.feel = b.dataset.feel; o.save(); renderAfter(); }));
  }
  function changed() { o.save(); renderStat(); renderCases(); renderAfter(); if (o.onStatus) o.onStatus(); }

  /* Timer: counts while the tab is visible and the task is not finished. */
  let last = Date.now();
  function tick() {
    const now = Date.now();
    if (!document.hidden && !isDone(st)) st.ms += Math.min(now - last, 60000);
    last = now;
    const t = $('timer'); if (!t) return;
    t.textContent = clock(st.ms) + (o.targetMin ? ` / ${o.targetMin}:00` : '');
    t.classList.toggle('over', !!o.targetMin && st.ms > o.targetMin * 60000);
  }
  const iv = setInterval(tick, 1000);
  let ticks = 0;
  const saver = setInterval(() => { if (++ticks % 5 === 0) o.save(); }, 1000);
  const onVis = () => { last = Date.now(); };
  document.addEventListener('visibilitychange', onVis);

  const pair = r => {
    const start = windowStart(Math.max(r.got.rows.length, r.exp.rows.length), r.bad, 40);
    return `<div class="pair"><div><div class="label">Your output</div>${gridHTML(r.got, r.bad, { start, cells: r.cells })}</div><div><div class="label">Expected</div>${gridHTML(r.exp, null, { start })}</div></div>`;
  };
  function run() {
    tick(); st.runs++; o.save();
    if (sel === 'custom' && customErr) { out.innerHTML = `<div class="msg fail"><b>Fix the custom rows first.</b> ${esc(customErr)}</div>`; return; }
    const step = stepSel.value && cteSteps(ta.value).find(s => s.name === stepSel.value);
    if (step) {
      try {
        const db = makeDb(task, extra());
        let res; try { res = runQuery(db, step.sql); } finally { db.close(); }
        out.innerHTML = `<div class="msg"><b>Step ${esc(step.name)}</b> on ${esc(caseName())}: ${res.rows.length} row${res.rows.length === 1 ? '' : 's'}. This is what the next step receives.</div>${gridHTML(res)}`;
      } catch (err) { out.innerHTML = `<div class="msg fail"><b>SQL error in step ${esc(step.name)}.</b> ${esc(err.message)}</div>`; }
      return;
    }
    let r;
    try { r = judge(task, ta.value, extra()); } catch (err) { out.innerHTML = `<div class="msg fail">${esc(err.message)}</div>`; return; }
    if (r.kind === 'error') { out.innerHTML = `<div class="msg fail"><b>SQL error.</b> ${esc(r.msg)}</div>`; return; }
    out.innerHTML = `<div class="msg ${r.ok ? 'pass' : 'warn'}">${r.ok ? `<b>Matches the expected output for ${esc(caseName())}.</b>${sel === 'sample' ? ' Submit to run the hidden tests.' : ''}` : `<b>Doesn't match yet.</b> ${esc(r.msg)}`}</div>${pair(r)}`;
  }
  function submit() {
    tick();
    const sql = ta.value;
    if (!sql.trim()) { out.innerHTML = '<div class="msg warn">Write a query first.</div>'; return; }
    st.submits++;
    const results = casesOf(task).map(cs => { let r; try { r = judge(task, sql, cs.sql); } catch (err) { r = { ok: false, kind: 'error', msg: err.message }; } return { cs, r }; });
    const passed = results.every(x => x.r.ok);
    results.forEach(x => {
      if (x.r.ok || !x.cs.sql) return;
      if (!st.failedCases.includes(x.cs.name)) st.failedCases.push(x.cs.name);
      if (!st.opened.includes(x.cs.name)) st.opened.push(x.cs.name);
    });
    if (passed && st.status !== 'passed' && st.status !== 'gaveup') { st.status = 'passed'; st.solvedSubmits = st.submits; if (o.onSolved) o.onSolved(); }
    else if (!passed && st.status === 'untouched') st.status = 'attempted';
    st.lastSubmitted = sql;
    const first = results.find(x => !x.r.ok);
    let h = `<div class="msg ${passed ? 'pass' : 'fail'}"><b>${passed ? `All ${results.length} tests passed.` : `${results.filter(x => x.r.ok).length} of ${results.length} tests passed.`}</b>${!passed && results.some(x => !x.r.ok && x.cs.sql) ? ' Each failed test is now in the test list: pick it and use Run to work on it.' : ''}</div>`;
    h += '<div class="cases">' + results.map(x => `<div class="case"><span class="dot ${x.r.ok ? 'pass' : 'fail'}"></span><span>${esc(x.cs.name)}${x.r.ok ? '' : ` — <span class="muted">${esc(x.r.kind === 'error' ? 'SQL error: ' + x.r.msg : x.r.msg)}</span>`}</span></div>`).join('') + '</div>';
    if (first && first.r.got) h += `${first.cs.sql && !first.cs.generated ? `<div><div class="label">Rows added by "${esc(first.cs.name)}"</div><pre class="solution">${hlSQL(first.cs.sql.trim())}</pre></div>` : ''}${first.cs.generated ? `<div class="label">"${esc(first.cs.name)}" (generated; open its tab to see the tables)</div>` : ''}${pair(first.r)}`;
    changed();
    out.innerHTML = h;
  }
  $('run').addEventListener('click', run);
  $('submit').addEventListener('click', submit);
  hintBtn.addEventListener('click', () => { if (st.hints < task.hints.length) { st.hints++; if (st.status === 'untouched') st.status = 'attempted'; o.save(); renderHints(); renderStat(); if (o.onStatus) o.onStatus(); } });
  $('giveup').addEventListener('click', () => {
    if (!isDone(st) && !confirm('Show the reference solution? This will be recorded as not solved.')) return;
    tick();
    if (!isDone(st)) st.status = 'gaveup';
    changed();
    $('after').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  if ($('again')) $('again').addEventListener('click', () => { if (confirm('Clear your query and solve this one again? Earlier solves stay in your history.')) o.onReset(); });
  if ($('next')) $('next').addEventListener('click', o.onNext);

  renderCases(); renderSteps(); renderHints(); renderStat(); renderAfter(); tick();
  return { destroy() { document.body.classList.remove('working'); clearInterval(iv); clearInterval(saver); clearTimeout(stepTimer); document.removeEventListener('visibilitychange', onVis); tick(); o.save(); } };
}

/* ---------- Loading the engine in a browser ---------- */
const CDN = 'https://cdn.jsdelivr.net/npm/sql.js@1.10.3/dist/';
function load() {
  if (typeof root.initSqlJs !== 'function') return Promise.reject(new Error('cdn.jsdelivr.net may be blocked on this network'));
  return root.initSqlJs({ locateFile: f => CDN + f }).then(S => {
    SQL = S;
    const db = new SQL.Database();
    const v = db.exec('SELECT sqlite_version()')[0].values[0][0];
    db.close();
    return v;
  });
}

const api = { intervalFrames, load, ready: () => !!SQL, setSQL: S => { SQL = S; }, expandMacros, aliasQualifiedColumns, addCompat, splitArgs, closeParen, skipQuoted, hasTopLevelOrderBy, cteSteps,
  makeDb, runQuery, compare, judge, casesOf, makeGen, cleanMysqlScript, expectedFor, userFor, esc, hlSQL, attachHL, inl, gridHTML, tablesHTML, mount, blankState, isDone, STATUS, clock, fmtMin };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.SQLLab = api;
})(typeof window !== 'undefined' ? window : globalThis);
