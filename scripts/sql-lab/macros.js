// Usage: node macros.js   Spot-checks the MySQL-to-SQLite function rewriter and the query-shape helpers in core.js.
const assert = require('assert');
require('./load.js')().then(({ core }) => {
  const db = core.makeDb({ setup: 'CREATE TABLE t (x)' });
  const one = sql => core.runQuery(db, sql).rows[0];
  assert.deepStrictEqual(one(`SELECT YEAR('2025-03-01 10:00:00'), MONTH('2025-03-01'), DAY('2025-03-09'), HOUR('2025-03-09 04:59:00'), QUARTER('2025-11-30'), CONCAT('Q', QUARTER('2025-05-01'))`), [2025, 3, 9, 4, 4, 'Q2']);
  assert.deepStrictEqual(one(`SELECT DATEDIFF('2025-03-01','2025-02-28'), DATEDIFF('2024-03-01','2024-02-28'), DATEDIFF('2025-01-01 23:00:00','2025-01-02 01:00:00')`), [1, 2, -1]);
  assert.deepStrictEqual(one(`SELECT DATE_ADD('2025-01-31', INTERVAL 1 DAY), DATE_SUB('2025-03-01', INTERVAL 1 day), DATE_ADD('2025-01-15', INTERVAL 2 MONTH), date_add('2025-01-01', interval 1 week), DATE_ADD('2025-01-01 10:00:00', INTERVAL 3 HOUR)`),
    ['2025-02-01', '2025-02-28', '2025-03-15', '2025-01-08', '2025-01-01 13:00:00']);
  // Month and year arithmetic clamps to the end of the month, as in MySQL.
  assert.deepStrictEqual(one(`SELECT DATE_ADD('2025-01-31', INTERVAL 1 MONTH), DATE_SUB('2025-03-31', INTERVAL 1 MONTH), DATE_ADD('2024-02-29', INTERVAL 1 YEAR), DATE_ADD('2025-11-30', INTERVAL 3 MONTH), DATE_SUB('2025-01-15', INTERVAL 2 MONTH), DATE_ADD('2025-12-31 10:30:00', INTERVAL 2 MONTH), DATE_ADD('2024-01-31', INTERVAL 1 MONTH)`),
    ['2025-02-28', '2025-02-28', '2025-02-28', '2026-02-28', '2024-11-15', '2026-02-28', '2024-02-29']);
  assert.deepStrictEqual(one(`SELECT LAST_DAY('2024-02-10'), IF(1>2,'a','b'), LEFT('hello', 2), RIGHT('hello', 3), GREATEST(1,5,3), LEAST(4,2), DATE_FORMAT('2025-03-07','%Y-%m %b'), DAYNAME('2025-11-05')`),
    ['2024-02-29', 'b', 'he', 'llo', 5, 2, '2025-03 Mar', 'Wednesday']);
  assert.deepStrictEqual(one(`SELECT 'YEAR(x)' AS "quoted YEAR(", year(  '2020-01-01' ) -- YEAR(\n , IF(MONTH('2025-02-01') IN (1,2), CONCAT('Q', QUARTER(DATE_ADD('2025-03-31', INTERVAL 1 DAY))), 'x')`), ['YEAR(x)', 2020, 'Q2']);
  assert.throws(() => core.expandMacros(`SELECT YEAR('2025-01-01', 2)`), /takes 1 argument/);
  // NULL-safe equality: a <=> b is true when both are NULL, false (not NULL) when one is. Not rewritten inside strings or comments.
  assert.deepStrictEqual(one(`SELECT 1 <=> 1, NULL <=> NULL, 1<=>NULL, NOT (2 <=> NULL), 'a <=> b' AS "x<=>y", 3 <=> 1 + 2 -- <=>\n`), [1, 1, 0, 1, 'a <=> b', 1]);
  const db5 = core.makeDb({ setup: "CREATE TABLE pcp (old_p INTEGER, new_p INTEGER); INSERT INTO pcp VALUES (10,10),(10,30),(NULL,20),(20,NULL),(NULL,NULL);" });
  assert.deepStrictEqual(core.runQuery(db5, 'SELECT COUNT(*) FROM pcp WHERE NOT (old_p <=> new_p)').rows, [[3]]);
  db5.close();
  // CONCAT is NULL when any argument is NULL, as in MySQL. ISNULL(x) is x IS NULL; the postfix x ISNULL still works.
  assert.deepStrictEqual(one(`SELECT CONCAT('a', NULL), CONCAT('a', 'b', 1), CONCAT(7), CONCAT('x', CASE WHEN 1 = 1 THEN 'y' END), ISNULL(NULL), ISNULL('a'), ISNULL(1 + NULL), NULL ISNULL`), [null, 'ab1', '7', 'xy', 1, 0, 1, 1]);
  assert.throws(() => core.expandMacros('SELECT CONCAT()'), /at least 1 argument/);
  // FIELD gives the 1-based position of the first argument in the rest, or 0 (also for NULL).
  assert.deepStrictEqual(one(`SELECT FIELD('b', 'a', 'b', 'c'), FIELD('z', 'a', 'b'), FIELD(NULL, 'a'), FIELD(3, 1, 2, 3)`), [2, 0, 0, 3]);
  // TIMESTAMPDIFF counts whole units from the second argument to the third, truncated toward zero.
  assert.deepStrictEqual(one(`SELECT TIMESTAMPDIFF(DAY, '2025-01-01', '2025-01-05'), TIMESTAMPDIFF(day, '2025-01-01 23:00:00', '2025-01-02 01:00:00'), TIMESTAMPDIFF(DAY, '2025-03-05', '2025-03-01'), TIMESTAMPDIFF(HOUR, '2025-01-01 10:00:00', '2025-01-01 12:59:59'), TIMESTAMPDIFF(MINUTE, '2025-01-01 10:00:00', '2025-01-01 10:01:30'), TIMESTAMPDIFF(WEEK, '2025-01-01', '2025-01-15')`), [4, 0, -4, 2, 1, 2]);
  assert.deepStrictEqual(one(`SELECT TIMESTAMPDIFF(MONTH, '2025-01-31', '2025-02-28'), TIMESTAMPDIFF(MONTH, '2025-01-15', '2025-03-15'), TIMESTAMPDIFF(MONTH, '2025-03-15', '2025-01-16'), TIMESTAMPDIFF(YEAR, '2024-02-29', '2025-02-28'), TIMESTAMPDIFF(YEAR, '2020-06-01', '2025-06-01'), TIMESTAMPDIFF(QUARTER, '2025-01-01', '2025-12-31'), TIMESTAMPDIFF(DAY, NULL, '2025-01-01')`), [0, 2, -1, 0, 5, 3, null]);
  assert.throws(() => core.expandMacros(`SELECT TIMESTAMPDIFF(FORTNIGHT, '2025-01-01', '2025-02-01')`), /unit must be/);
  const db6 = core.makeDb({ setup: "CREATE TABLE w (id INTEGER, band TEXT, done TEXT); INSERT INTO w VALUES (1,'Over',NULL),(2,'Low','2025-01-01'),(3,'Mid',NULL);" });
  assert.deepStrictEqual(core.runQuery(db6, "SELECT id FROM w WHERE ISNULL(done) ORDER BY FIELD(band, 'Low', 'Mid', 'Over')").rows, [[3], [1]]);
  db6.close();
  // CAST to a date type keeps the date (SQLite alone would read DATE as a number and give 2025); other casts as in MySQL.
  assert.deepStrictEqual(one(`SELECT CAST('2025-03-02 10:00:00' AS DATE), cast('2025-03-02 10:00:00' as datetime), CAST('2025-03-02 10:05:00' AS TIME), CAST(CAST('2025-03-02' AS CHAR) AS DATE), CAST(NULL AS DATE), CAST('7' AS SIGNED), CAST(2.345 AS DECIMAL(10,2)), CAST(3.7 AS UNSIGNED INTEGER), CAST(12 AS CHAR(1))`),
    ['2025-03-02', '2025-03-02 10:00:00', '10:05:00', '2025-03-02', null, 7, 2.35, 3, '1']);
  // Day numbers, Unix time, periods, EXTRACT and time differences, as in MySQL (TO_DAYS('2007-10-07') is 733321 in MySQL's docs).
  assert.deepStrictEqual(one(`SELECT TO_DAYS('2007-10-07'), TO_DAYS('2025-01-01 23:00:00'), TO_DAYS('2024-03-01') - TO_DAYS('2024-02-28'), FROM_DAYS(739617), UNIX_TIMESTAMP('2025-01-01 00:00:10'), UNIX_TIMESTAMP('2025-01-02 00:30:00') - UNIX_TIMESTAMP('2025-01-01 23:59:00'), SECOND('2025-01-01 10:00:07')`),
    [733321, 739617, 2, '2025-01-01', 1735689610, 1860, 7]);
  assert.deepStrictEqual(one(`SELECT PERIOD_DIFF(202501, 202411), PERIOD_DIFF(DATE_FORMAT('2025-03-09', '%Y%m'), '202412'), PERIOD_DIFF(2501, 2412), PERIOD_ADD(202411, 3), EXTRACT(YEAR_MONTH FROM '2025-03-09'), EXTRACT(year FROM '2025-03-09'), EXTRACT(QUARTER FROM '2025-08-01'), EXTRACT(MINUTE FROM '2025-03-09 10:42:00')`),
    [2, 3, 1, 202502, 202503, 2025, 3, 42]);
  assert.throws(() => core.expandMacros(`SELECT EXTRACT(WEEK FROM '2025-01-01')`), /unit must be/);
  assert.deepStrictEqual(one(`SELECT TIMEDIFF('2025-01-02 00:30:00', '2025-01-01 23:59:00'), TIME_TO_SEC(TIMEDIFF('2025-01-02 00:30:00', '2025-01-01 23:59:00')), TIME_TO_SEC(TIMEDIFF('2025-01-01 10:00:00', '2025-01-03 11:00:01')), TIME_TO_SEC('2025-01-01 01:00:05'), CONCAT('s', TIME_TO_SEC('00:01:00')), TIMEDIFF(NULL, '10:00:00')`),
    ['00:31:00', 1860, -176401, 3605, 's60', null]);
  assert.deepStrictEqual(one(`SELECT STR_TO_DATE('03/02/2025', '%m/%d/%Y'), STR_TO_DATE('2025-03-02 10:05:00', '%Y-%m-%d %H:%i:%s'), STR_TO_DATE('March 2, 2025', '%M %e, %Y'), STR_TO_DATE('2025-02-30', '%Y-%m-%d'), STR_TO_DATE('2 Mar 25 1:05 PM', '%e %b %y %l:%i %p'), STR_TO_DATE('x', '%Y')`),
    ['2025-03-02', '2025-03-02 10:05:00', '2025-03-02', null, '2025-03-02 13:05:00', null]);
  // A select item t.col with no alias is named col for ORDER BY, as MySQL resolves it, so a self-join can ORDER BY the bare name.
  const db7 = core.makeDb({ setup: "CREATE TABLE d (pid INTEGER, day TEXT); INSERT INTO d VALUES (2,'2025-01-01'),(1,'2025-01-01'),(1,'2025-01-03');" });
  const sj = core.runQuery(db7, 'SELECT a.pid, `b`.`day` FROM d a JOIN d b ON b.pid = a.pid AND b.day > a.day ORDER BY pid, day');
  assert.deepStrictEqual([sj.columns, sj.rows], [['pid', 'day'], [[1, '2025-01-03']]]);
  assert.strictEqual(core.aliasQualifiedColumns("SELECT DISTINCT a.x, b.y AS x, c.z, 'a.b' FROM t WHERE w IN (SELECT q.r FROM u q) ORDER BY 1"),
    "SELECT DISTINCT a.x, b.y AS x, c.z AS z, 'a.b' FROM t WHERE w IN (SELECT q.r AS r FROM u q) ORDER BY 1");
  db7.close();
  // ORDER BY inside OVER (...) or a subquery is not the query's own ORDER BY.
  assert.strictEqual(core.hasTopLevelOrderBy('SELECT ROW_NUMBER() OVER (ORDER BY x) FROM t'), false);
  assert.strictEqual(core.hasTopLevelOrderBy('SELECT * FROM (SELECT x FROM t ORDER BY x) s'), false);
  assert.strictEqual(core.hasTopLevelOrderBy("SELECT 'order by' FROM t -- order by x"), false);
  assert.strictEqual(core.hasTopLevelOrderBy('WITH a AS (SELECT x FROM t) SELECT x FROM a\nORDER  BY x'), true);
  // CTE steps.
  const steps = core.cteSteps('-- c\nWITH a AS (SELECT 1 AS x), `b` (y) AS (SELECT x + 1 FROM a /* ) */), c AS (SELECT \')\' AS z)\nSELECT * FROM b');
  assert.deepStrictEqual(steps.map(s => s.name), ['a', 'b', 'c']);
  assert.deepStrictEqual(core.runQuery(db, steps[1].sql).rows, [[2]]);
  assert.deepStrictEqual(core.cteSteps('SELECT 1'), []);
  // Comparison: names, order, rounding.
  const exp = { columns: ['a', 'b'], rows: [[1, 2.5]] };
  assert.strictEqual(core.compare({ columns: ['A', 'B'], rows: [[1, 2.5]] }, exp, true).ok, true);
  assert.strictEqual(core.compare({ columns: ['a', 'count(*)'], rows: [[1, 2.5]] }, exp, true).kind, 'columns');
  assert.strictEqual(core.compare({ columns: ['b', 'a'], rows: [[2.5, 1]] }, exp, true).kind, 'columns');
  assert.strictEqual(core.compare({ columns: ['a', 'b'], rows: [[1, 2.5004]] }, exp, true).kind, 'rows');
  assert.strictEqual(core.compare({ columns: ['a', 'b'], rows: [[1, 2.5000000001]] }, exp, true).ok, true);
  // Pasted MySQL scripts run after cleanMysqlScript.
  const script = "CREATE DATABASE IF NOT EXISTS shop_db;\nUSE shop_db;\nDROP TABLE IF EXISTS t;\nCREATE TABLE t (id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY, name VARCHAR(50), price DECIMAL(8,2)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;\nINSERT INTO t (name, price) VALUES ('It''s', 2.5), ('B', 3);";
  const db2 = core.makeDb({ setup: core.cleanMysqlScript(script) });
  assert.deepStrictEqual(core.runQuery(db2, 'SELECT id, name, price FROM t').rows, [[1, "It's", 2.5], [2, 'B', 3]]);
  db2.close();
  const db4 = core.makeDb({ setup: core.cleanMysqlScript('CREATE TABLE u (id BIGINT(20) NOT NULL AUTO_INCREMENT, n TEXT, PRIMARY KEY (id)) AUTO_INCREMENT=5; INSERT INTO u (n) VALUES (\'a\'), (\'b\');') });
  assert.deepStrictEqual(core.runQuery(db4, 'SELECT id, n FROM u').rows, [[1, 'a'], [2, 'b']]);
  db4.close();
  // The playground's Hollywood dataset loads, with every row.
  const hw = require(require('path').join(require('./load.js').root, 'public', 'sql', 'datasets.js')).DATASETS.find(d => d.id === 'hollywood');
  const db3 = core.makeDb({ setup: hw.setup });
  assert.deepStrictEqual(core.runQuery(db3, "SELECT COUNT(*), COUNT(Profitability), COUNT(AudienceScore), SUM(Film LIKE '%\n%'), ROUND(SUM(WorldwideGross), 2) FROM Hollywood_T").rows[0], [74, 71, 73, 0, 10090.05]);
  db3.close();
  // RANGE frames over dates with INTERVAL run as a numeric RANGE over the key in seconds: calendar days, not rows; ties are peers.
  const db8 = core.makeDb({ setup: "CREATE TABLE v (site TEXT, d TEXT, n INTEGER); INSERT INTO v VALUES ('A','2025-02-26',3),('A','2025-02-28',4),('A','2025-03-02',2),('A','2025-03-02',1),('A','2025-03-06',5),('B','2025-03-01',7);" });
  const q = sql => core.runQuery(db8, sql).rows;
  assert.deepStrictEqual(q(`SELECT d, SUM(n) OVER (PARTITION BY site ORDER BY d RANGE BETWEEN INTERVAL 2 DAY PRECEDING AND CURRENT ROW) FROM v ORDER BY site, d, n`),
    [['2025-02-26', 3], ['2025-02-28', 7], ['2025-03-02', 7], ['2025-03-02', 7], ['2025-03-06', 5], ['2025-03-01', 7]]);
  assert.deepStrictEqual(q(`SELECT SUM(n) OVER w, COUNT(*) OVER (ORDER BY d DESC RANGE BETWEEN INTERVAL '1' week PRECEDING AND INTERVAL 0 DAY FOLLOWING) FROM v WINDOW w AS (ORDER BY d RANGE BETWEEN INTERVAL 1 DAY PRECEDING AND INTERVAL 1 DAY FOLLOWING) ORDER BY d, n LIMIT 3`),
    [[3, 5], [11, 5], [14, 4]]);
  assert.deepStrictEqual(q(`SELECT SUM(n) OVER (ORDER BY d || ' 12:00:00' RANGE BETWEEN INTERVAL 48 HOUR PRECEDING AND CURRENT ROW) FROM v WHERE site = 'A' ORDER BY d, n LIMIT 2`), [[3], [7]]);
  // Same rows as TO_DAYS with a numeric RANGE, and untouched elsewhere: strings, DATE_ADD's own INTERVAL, ROWS frames.
  assert.deepStrictEqual(q(`SELECT SUM(n) OVER (ORDER BY d RANGE BETWEEN INTERVAL 6 DAY PRECEDING AND CURRENT ROW) FROM v ORDER BY d, n`), q(`SELECT SUM(n) OVER (ORDER BY TO_DAYS(d) RANGE BETWEEN 6 PRECEDING AND CURRENT ROW) FROM v ORDER BY d, n`));
  assert.strictEqual(core.intervalFrames(`SELECT 'RANGE INTERVAL 2 DAY PRECEDING', SUM(n) OVER (ORDER BY DATE_ADD(d, INTERVAL 1 DAY) ROWS BETWEEN 2 PRECEDING AND CURRENT ROW) FROM v`),
    `SELECT 'RANGE INTERVAL 2 DAY PRECEDING', SUM(n) OVER (ORDER BY DATE_ADD(d, INTERVAL 1 DAY) ROWS BETWEEN 2 PRECEDING AND CURRENT ROW) FROM v`);
  assert.throws(() => q(`SELECT SUM(n) OVER (ORDER BY d RANGE BETWEEN INTERVAL 1 MONTH PRECEDING AND CURRENT ROW) FROM v`), /SECOND, MINUTE, HOUR, DAY or WEEK/);
  // A -- comment after the key (even one with a comma) doesn't break the rewrite; /* */ comments and comments elsewhere don't either.
  const week = q(`SELECT SUM(n) OVER (PARTITION BY site ORDER BY d RANGE BETWEEN INTERVAL 6 DAY PRECEDING AND CURRENT ROW) FROM v ORDER BY site, d, n`);
  assert.deepStrictEqual(q(`SELECT SUM(n) OVER (PARTITION BY site ORDER BY d -- calendar week, per site\n RANGE BETWEEN INTERVAL 6 DAY PRECEDING AND CURRENT ROW) FROM v ORDER BY site, d, n`), week);
  assert.deepStrictEqual(q(`SELECT SUM(n) OVER (PARTITION BY site -- per site\n ORDER BY d /* week */ RANGE BETWEEN INTERVAL 6 DAY PRECEDING -- 7 days\n AND CURRENT ROW) FROM v ORDER BY site, d, n`), week);
  // What MySQL refuses is refused: INTERVAL over a numeric or string key, and plural units. Fractional days round as in MySQL.
  assert.throws(() => q(`SELECT SUM(n) OVER (ORDER BY TO_DAYS(d) RANGE BETWEEN INTERVAL 6 DAY PRECEDING AND CURRENT ROW) FROM v`), /numeric type, INTERVAL bound value not allowed/);
  assert.throws(() => q(`SELECT SUM(n) OVER (ORDER BY DATE_FORMAT(d, '%Y-%m-%d') RANGE BETWEEN INTERVAL 6 DAY PRECEDING AND CURRENT ROW) FROM v`), /DATE, DATETIME or TIME ORDER BY key/);
  assert.throws(() => q(`SELECT SUM(n) OVER (ORDER BY d RANGE BETWEEN INTERVAL 6 DAYS PRECEDING AND CURRENT ROW) FROM v`), /singular/);
  assert.deepStrictEqual(q(`SELECT SUM(n) OVER (ORDER BY d RANGE BETWEEN INTERVAL 1.5 DAY PRECEDING AND CURRENT ROW) FROM v ORDER BY d, n`),
    q(`SELECT SUM(n) OVER (ORDER BY d RANGE BETWEEN INTERVAL 2 DAY PRECEDING AND CURRENT ROW) FROM v ORDER BY d, n`));
  assert.deepStrictEqual(q(`SELECT SUM(n) OVER (ORDER BY CAST(d AS DATE) RANGE BETWEEN INTERVAL 6 DAY PRECEDING AND CURRENT ROW) FROM v ORDER BY d, n`),
    q(`SELECT SUM(n) OVER (ORDER BY d RANGE BETWEEN INTERVAL 6 DAY PRECEDING AND CURRENT ROW) FROM v ORDER BY d, n`));
  db8.close();
  // Sub-day intervals are exact: rows exactly 1 hour apart are inside INTERVAL 1 HOUR PRECEDING (seconds, not fractional days).
  const db9 = core.makeDb({ setup: "CREATE TABLE e (t TEXT, n INTEGER); INSERT INTO e VALUES ('2025-03-01 07:13:20',1),('2025-03-01 08:13:20',2),('2025-03-01 09:13:21',4),('2025-03-01 10:13:21',8);" });
  assert.deepStrictEqual(core.runQuery(db9, `SELECT SUM(n) OVER (ORDER BY t RANGE BETWEEN INTERVAL 1 HOUR PRECEDING AND CURRENT ROW), SUM(n) OVER (ORDER BY t RANGE BETWEEN INTERVAL 3600 SECOND PRECEDING AND INTERVAL 60 MINUTE FOLLOWING) FROM e ORDER BY t`).rows,
    [[1, 3], [3, 3], [4, 12], [12, 12]]);
  db9.close();
  // CEILING and MOD, as MySQL computes them.
  const db10 = core.makeDb({ setup: '' });
  assert.deepStrictEqual(core.runQuery(db10, 'SELECT CEILING(2.1), CEILING(-2.5), CEILING(4 * 0.75), MOD(7.5, 2), MOD(-7, 3), MOD(7, -3), MOD(10, 0), MOD(14, 7)').rows,
    [[3, -2, 3, 1.5, -1, 1, null, 0]]);
  // Integers stay exact past 2^63 / 7 and keep their type; floats beyond the integer range still get a true remainder.
  assert.deepStrictEqual(core.runQuery(db10, "SELECT MOD(9223372036854775807, 10), typeof(MOD(14, 4)), MOD(1e20, 7), MOD(-7.5, 2), MOD('7', 3), MOD(NULL, 2), MOD(2, 0.0)").rows,
    [[7, 'integer', 2, -1.5, 1, null, null]]);
  db10.close();

  // Syntax highlighting: every query on the site reads back exactly as written, and tokens get the right class.
  const unhl = h => h.replace(/<[^>]+>/g, '').replace(/&(amp|lt|gt|quot|#39);/g, (m, k) => ({ amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'" }[k]));
  const bank = f => require(require('path').join(require('./load.js').root, 'public', 'sql', f));
  const prac = bank('practice-bank.js'), lab = bank('lab-bank.js');
  const texts = [];
  for (const t of [...prac.TOPICS.flatMap(tp => tp.problems), ...lab.TASKS]) {
    texts.push(t.ref, t.setup || '', t.starter || '');
    for (const h of t.hidden || []) if (h.sql) texts.push(h.sql);
  }
  for (const tp of prac.TOPICS) if (tp.lesson) texts.push(tp.lesson.sql);
  texts.push("SELECT 'it''s' AS a, \"q\" , `b` -- tail\n/* open", "x--y", "SELECT 1e3, 2.50, t1.col FROM t1 # note");
  for (const t of texts) assert.strictEqual(unhl(core.hlSQL(t)), t);
  const hl = core.hlSQL("SELECT COUNT(*) AS n, 'it''s' FROM t WHERE x IN (1, 2.5) -- done\nAND month = 3");
  assert.ok(hl.includes('<span class="sx-kw">SELECT</span>') && hl.includes('<span class="sx-fn">COUNT</span>') && hl.includes('<span class="sx-str">&#39;it&#39;&#39;s&#39;</span>'));
  assert.ok(hl.includes('<span class="sx-num">2.5</span>') && hl.includes('<span class="sx-com">-- done</span>') && hl.includes('<span class="sx-kw">IN</span> (') && !hl.includes('sx-kw">month'));
  assert.ok(!core.hlSQL('t1.select_count, col2').includes('sx-'));
  console.log('macros.js: all checks passed');
}).catch(e => { console.error(e); process.exit(1); });
