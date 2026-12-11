// Topics and problems for the practice page (sql-practice.html). A topic has a lesson (a worked example whose steps are run live),
// quick checks, problems ordered from easiest to hardest, and LeetCode problems to try afterwards.
// Problems use the same shape as the lab's tasks (see lab-bank.js): setup, ref, ordered, hidden, hints, explain, muts.
// The rules for writing them are in the project's docs (writing tasks); the mutate.js check enforces the main one.
(function (root) {
const TOPICS = [
{
  id: 'agg-rank',
  title: 'Aggregate, then rank',
  blurb: 'Find the top row in each group when the thing you rank by is a total you have to compute first. The pattern behind Seasonal Sales Analysis.',
  lesson: {
    intro: `<p>Questions like "the best-selling product in each city" or "the top category each season" all have the same three steps. Do them one at a time, each in its own CTE, and check each step's output before writing the next.</p>
<ol>
  <li><b>Totals.</b> Get one row per thing you are comparing, with its number. Here: one row per city and product, with units sold. This is a plain <code>GROUP BY</code>.</li>
  <li><b>Rank.</b> Number those rows inside each group, best first. <code>PARTITION BY</code> says where the numbering restarts (each city). <code>ORDER BY</code> inside <code>OVER</code> says what "best" means, including every tie-break, in order.</li>
  <li><b>Keep.</b> In the outer query, keep number 1 (or the top N). The filter has to be outside, because <code>WHERE</code> runs before window functions.</li>
</ol>`,
    setup: `
CREATE TABLE orders (order_id INTEGER PRIMARY KEY, city TEXT, product TEXT, qty INTEGER);
INSERT INTO orders VALUES (1,'Irvine','Pen',5),(2,'Irvine','Mug',3),(3,'Irvine','Mug',2),(4,'Irvine','Cap',3),
 (5,'Tustin','Pen',4),(6,'Tustin','Cap',1),(7,'Tustin','Cap',2);`,
    question: 'The best-selling product in each city. If two products tie, take the one that comes first alphabetically.',
    sql: `WITH totals AS (
  SELECT city, product, SUM(qty) AS units
  FROM orders
  GROUP BY city, product
),
ranked AS (
  SELECT *,
         ROW_NUMBER() OVER (PARTITION BY city ORDER BY units DESC, product) AS rn
  FROM totals
)
SELECT city, product, units
FROM ranked
WHERE rn = 1
ORDER BY city;`,
    stepNotes: {
      totals: 'Step 1, totals: one row per city and product. In Irvine, Mug and Pen are tied on 5.',
      ranked: 'Step 2, ranked: the numbering restarts in each city. Mug gets 1 ahead of Pen only because of the second sort key, product.',
      '': 'Step 3, keep: only the rows numbered 1.'
    },
    outro: `<h3>Which function?</h3>
<ul>
  <li><code>ROW_NUMBER()</code>: exactly one winner per group. Ties are broken by the sort keys you list, so list all of them. If the keys run out, the database picks arbitrarily.</li>
  <li><code>RANK()</code>: tied rows share a number, then numbers skip (1, 1, 3). Use it for "the top one, and everyone tied with it".</li>
  <li><code>DENSE_RANK()</code>: tied rows share a number and nothing is skipped (1, 1, 2). Use it for "the top N distinct values".</li>
</ul>
<h3>Why not GROUP BY city with MAX(units)?</h3>
<p><code>SELECT city, product, MAX(units) FROM totals GROUP BY city</code> gives you the highest number per city, but not the row it came from. <code>product</code> is not in the GROUP BY, so MySQL rejects the query (or, in a looser mode, returns a product from any row). To get the whole winning row, you rank.</p>
<h3>In the problems below</h3>
<p>If your query uses CTEs, the menu next to Run lets you show the output of any one step. Use it the way this lesson does: look at the totals before you rank them.</p>`
  },
  checks: [
    { id: 'ar-c1', q: 'Totals for Irvine: Pen 5, Mug 5, Cap 3. What does `ROW_NUMBER() OVER (PARTITION BY city ORDER BY units DESC, product)` give Pen?',
      choices: ['1', '2', '1 or 2: it is arbitrary', '3'], answer: 1,
      why: 'Pen and Mug tie on units, so the second key decides: Mug comes before Pen alphabetically. Mug is 1, Pen is 2, Cap is 3. Without the second key, the answer would be arbitrary.' },
    { id: 'ar-c2', q: 'Same totals. With `RANK() OVER (PARTITION BY city ORDER BY units DESC)` and `WHERE rnk = 1`, how many Irvine rows come back?',
      choices: ['1', '2', '3', '0'], answer: 1,
      why: 'RANK gives tied rows the same number: Pen 1, Mug 1, Cap 3. Filtering to 1 keeps both. That is right when the prompt says "return all ties" and wrong when it asks for one winner.' },
    { id: 'ar-c3', q: 'You want the top product per city but write `PARTITION BY product ORDER BY units DESC`. What do you get for `rn = 1`?',
      choices: ['The top product per city', 'For each product, the city where it sold most', 'One row in total', 'An error'], answer: 1,
      why: 'PARTITION BY names the group in which numbering restarts. Partition by product and each product gets its own 1, 2, 3 across cities. Read it as "for each ___, number the rows".' },
    { id: 'ar-c4', q: 'Why does `SELECT city, product, MAX(units) FROM totals GROUP BY city` not answer "top product per city"?',
      choices: ['MAX cannot be used with GROUP BY', 'It returns the highest units per city, but product is not tied to that row', 'It needs HAVING', 'It returns every product'], answer: 1,
      why: 'Each city collapses to one row. MAX(units) is well defined, but product could come from any of the collapsed rows. MySQL refuses the query by default (ONLY_FULL_GROUP_BY).' }
  ],
  followups: [
    { n: 184, title: 'Department Highest Salary', slug: 'department-highest-salary' },
    { n: 185, title: 'Department Top Three Salaries', slug: 'department-top-three-salaries' },
    { n: 1070, title: 'Product Sales Analysis III', slug: 'product-sales-analysis-iii' },
    { n: 3564, title: 'Seasonal Sales Analysis', slug: 'seasonal-sales-analysis' }
  ],
  problems: [
{
  id: 'top-priced', title: 'Most expensive product in each category', level: 'Easy', type: 'Ranking', scenario: 'Retail catalog',
  prompt: `<p>Return <code>category</code>, <code>name</code> and <code>price</code> for the most expensive product in each category. If several products tie for the highest price, return all of them.</p><p>Order by <code>category</code>, then <code>name</code>.</p>`,
  setup: `
CREATE TABLE products (product_id INTEGER PRIMARY KEY, name TEXT, category TEXT, price INTEGER);
INSERT INTO products VALUES (1,'Buds','Audio',120),(2,'Deck','Audio',300),(3,'Amp','Audio',300),
 (4,'Lens','Video',250),(5,'Cam','Video',500),(6,'Bulb','Home',15),(7,'Lamp','Home',40);`,
  ref: `WITH ranked AS (
  SELECT category, name, price,
         RANK() OVER (PARTITION BY category ORDER BY price DESC) AS rnk
  FROM products
)
SELECT category, name, price
FROM ranked
WHERE rnk = 1
ORDER BY category, name;`,
  ordered: true,
  hidden: [
    { name: 'Garden has a single product, Hose', sql: `INSERT INTO products VALUES (8,'Hose','Garden',25);` },
    { name: 'Rug and Fan join Home at 40, so three Home products tie for the highest price', sql: `INSERT INTO products VALUES (8,'Rug','Home',40),(9,'Fan','Home',40);` }
  ],
  muts: [['ties are all returned', 'RANK()', 'ROW_NUMBER()'], ['the highest price, not the lowest', 'ORDER BY price DESC', 'ORDER BY price'], ['the numbering restarts in each category', 'PARTITION BY category ORDER BY', 'ORDER BY']],
  hints: [
    'No totals to compute here: the rows are already one per product. Number the products inside each category from most to least expensive, then keep the ones numbered 1.',
    '<code>WITH ranked AS (SELECT …, ___() OVER (PARTITION BY ___ ORDER BY ___ DESC) AS rnk FROM products) SELECT … FROM ranked WHERE rnk = 1 ORDER BY …</code>',
    'The prompt wants every product tied for first, so use <code>RANK()</code>. <code>ROW_NUMBER()</code> would keep only one of Deck and Amp.'
  ],
  explain: 'Ranking raw rows: PARTITION BY category restarts the numbering, ORDER BY price DESC puts the most expensive first, and RANK gives tied products the same number so "rnk = 1" keeps them all.'
},
{
  id: 'rank-the-totals', title: 'Top rep in each region (write the ranking step)', level: 'Easy', type: 'Top-N per group', scenario: 'Sales',
  prompt: `<p>For each region, return the <code>region</code>, the top <code>rep</code> and their <code>total</code> sales. The top rep is the one with the highest total. If two reps tie on total, the one who needed fewer sales wins. No two reps in a region tie on both.</p><p>Order by <code>region</code>.</p><p>The first and last steps are written for you. <b>Write the <code>ranked</code> step.</b></p>`,
  setup: `
CREATE TABLE sales (sale_id INTEGER PRIMARY KEY, region TEXT, rep TEXT, amount INTEGER);
INSERT INTO sales VALUES (1,'East','Kim',100),(2,'East','Kim',50),(3,'East','Lee',150),
 (4,'West','Ana',200),(5,'West','Bo',120),(6,'West','Bo',90),
 (7,'North','Cy',80),(8,'North','Di',30),(9,'North','Di',30);`,
  starter: `WITH totals AS (
  SELECT region, rep, SUM(amount) AS total, COUNT(*) AS deals
  FROM sales
  GROUP BY region, rep
),
ranked AS (
  -- Your step: number each region's reps, best first, in a column called rn.
  SELECT *
  FROM totals
)
SELECT region, rep, total
FROM ranked
WHERE rn = 1
ORDER BY region;`,
  ref: `WITH totals AS (
  SELECT region, rep, SUM(amount) AS total, COUNT(*) AS deals
  FROM sales
  GROUP BY region, rep
),
ranked AS (
  SELECT *,
         ROW_NUMBER() OVER (PARTITION BY region ORDER BY total DESC, deals) AS rn
  FROM totals
)
SELECT region, rep, total
FROM ranked
WHERE rn = 1
ORDER BY region;`,
  ordered: true,
  hidden: [
    { name: 'South has a single rep, Eve', sql: `INSERT INTO sales VALUES (10,'South','Eve',70);` },
    { name: 'Fay makes five East sales of 40 (total 200), the most sales and the highest total', sql: `INSERT INTO sales VALUES (10,'East','Fay',40),(11,'East','Fay',40),(12,'East','Fay',40),(13,'East','Fay',40),(14,'East','Fay',40);` }
  ],
  muts: [['a tie on total goes to the rep with fewer sales', 'total DESC, deals', 'total DESC'], ['the highest total wins', 'ORDER BY total DESC, deals', 'ORDER BY deals, total DESC'], ['the numbering restarts in each region', 'PARTITION BY region ORDER BY', 'ORDER BY']],
  hints: [
    'Pick "Show step: totals" next to Run to see the rows you are ranking. In East, Kim and Lee are tied on 150. Which column separates them?',
    'Add one column to the SELECT in <code>ranked</code>: <code>ROW_NUMBER() OVER (PARTITION BY ___ ORDER BY ___ DESC, ___) AS rn</code>.',
    '<code>ROW_NUMBER() OVER (PARTITION BY region ORDER BY total DESC, deals) AS rn</code>. The second key, <code>deals</code> ascending, puts the rep with fewer sales first when totals tie.'
  ],
  explain: 'The ranking step works on the aggregated rows, not the raw sales. Every tie-break in the prompt becomes another key in the window\'s ORDER BY, in the same order the prompt gives them.'
},
{
  id: 'best-seller', title: 'Best-selling product in each category', level: 'Easy', type: 'Top-N per group', scenario: 'E-commerce',
  prompt: `<p>For each category, return the <code>category</code>, its best-selling <code>product</code> (the product's name) and the <code>units</code> it sold. Best-selling means the most units in total. If two products tie, take the one whose name comes first alphabetically. Products with no sales are ignored.</p><p>Order by <code>category</code>.</p>`,
  setup: `
CREATE TABLE products (product_id INTEGER PRIMARY KEY, name TEXT, category TEXT);
CREATE TABLE order_items (item_id INTEGER PRIMARY KEY, product_id INTEGER, qty INTEGER);
INSERT INTO products VALUES (1,'Tee','Apparel'),(2,'Cap','Apparel'),(3,'Mug','Home'),(4,'Rug','Home'),(5,'Sock','Apparel');
INSERT INTO order_items VALUES (1,1,3),(2,1,2),(3,2,5),(4,5,1),(5,3,4),(6,4,2),(7,4,1);`,
  ref: `WITH totals AS (
  SELECT p.product_id, p.category, p.name AS product, SUM(oi.qty) AS units
  FROM products p
  JOIN order_items oi ON oi.product_id = p.product_id
  GROUP BY p.product_id, p.category, p.name
),
ranked AS (
  SELECT *,
         ROW_NUMBER() OVER (PARTITION BY category ORDER BY units DESC, product) AS rn
  FROM totals
)
SELECT category, product, units
FROM ranked
WHERE rn = 1
ORDER BY category;`,
  ordered: true,
  hidden: [
    { name: 'Home gets its own product called Tee (product 6), which sells 6 units', sql: `INSERT INTO products VALUES (6,'Tee','Home'); INSERT INTO order_items VALUES (8,6,6);` },
    { name: 'Toys has one product, Kite, with no sales, so Toys does not appear', sql: `INSERT INTO products VALUES (6,'Kite','Toys');` }
  ],
  muts: [['a tie goes to the name that comes first', 'units DESC, product', 'units DESC'], ['products with no sales are ignored', 'JOIN order_items', 'LEFT JOIN order_items'], ['one total per product, not per name', 'GROUP BY p.product_id, p.category, p.name', 'GROUP BY p.name'], ['the numbering restarts in each category', 'PARTITION BY category ORDER BY', 'ORDER BY'], ['the most units, not the fewest', 'ORDER BY units DESC, product', 'ORDER BY units, product']],
  hints: [
    'Three steps: total units per product (join the two tables, then GROUP BY), number the products inside each category, keep number 1.',
    '<code>WITH totals AS (SELECT p.product_id, p.category, p.name AS product, SUM(oi.qty) AS units FROM … JOIN … GROUP BY …), ranked AS (SELECT *, ROW_NUMBER() OVER (…) AS rn FROM totals) SELECT … WHERE rn = 1 …</code>',
    'Group by <code>p.product_id</code> (plus category and name), because two products can share a name. Rank with <code>ORDER BY units DESC, product</code> so Cap beats Tee when both sold 5.'
  ],
  explain: 'The full pattern: totals, rank, keep. Grouping by the product\'s id keeps two different products called Tee apart, and the second sort key settles the Cap/Tee tie.'
},
{
  id: 'top-two-spenders', title: 'Top two spenders in each city', level: 'Medium', type: 'Top-N per group', scenario: 'E-commerce',
  prompt: `<p>A customer's spend is the sum of their orders. For each city, return <code>city</code>, <code>name</code> and <code>total_spent</code> for every customer whose spend is one of the two highest spends in that city. Customers who tie are all included, so a city can return more than two rows. Customers with no orders are left out.</p><p>Order by <code>city</code>, then <code>total_spent</code> descending, then <code>name</code>.</p>`,
  setup: `
CREATE TABLE customers (customer_id INTEGER PRIMARY KEY, name TEXT, city TEXT);
CREATE TABLE orders (order_id INTEGER PRIMARY KEY, customer_id INTEGER, amount INTEGER);
INSERT INTO customers VALUES (1,'Ben','Irvine'),(2,'Ana','Irvine'),(3,'Cy','Irvine'),(4,'Di','Irvine'),(5,'Eve','Tustin'),(6,'Fay','Tustin'),(7,'Gus','Tustin');
INSERT INTO orders VALUES (1,1,300),(2,2,200),(3,2,100),(4,3,250),(5,4,100),(6,5,80),(7,6,30),(8,6,30),(9,7,20);`,
  ref: `WITH totals AS (
  SELECT c.customer_id, c.city, c.name, SUM(o.amount) AS total_spent
  FROM customers c
  JOIN orders o ON o.customer_id = c.customer_id
  GROUP BY c.customer_id, c.city, c.name
),
ranked AS (
  SELECT *,
         DENSE_RANK() OVER (PARTITION BY city ORDER BY total_spent DESC) AS rnk
  FROM totals
)
SELECT city, name, total_spent
FROM ranked
WHERE rnk <= 2
ORDER BY city, total_spent DESC, name;`,
  ordered: true,
  hidden: [
    { name: 'Orange has two customers: Hal spent 50 and Ivy has no orders', sql: `INSERT INTO customers VALUES (8,'Hal','Orange'),(9,'Ivy','Orange'); INSERT INTO orders VALUES (10,8,50);` },
    { name: 'A second Irvine customer named Ana (id 10) spent 40; she is a different person from Ana with id 2', sql: `INSERT INTO customers VALUES (10,'Ana','Irvine'); INSERT INTO orders VALUES (10,10,40);` }
  ],
  muts: [['the two highest spends, with ties sharing a place', 'DENSE_RANK()', 'RANK()'], ['customers who tie are all included', 'DENSE_RANK()', 'ROW_NUMBER()'], ['two highest spends, not one', 'rnk <= 2', 'rnk <= 1'], ['customers with no orders are left out', 'JOIN orders', 'LEFT JOIN orders'], ['one total per customer, not per name', 'GROUP BY c.customer_id, c.city, c.name', 'GROUP BY c.city, c.name'], ['the numbering restarts in each city', 'PARTITION BY city ORDER BY', 'ORDER BY']],
  hints: [
    'Totals per customer first. Then decide which ranking function fits "one of the two highest spends, ties included": Irvine\'s spends are 300, 300, 250, 100, and the answer should include the 250.',
    'In <code>ranked</code>: <code>___() OVER (PARTITION BY city ORDER BY total_spent DESC) AS rnk</code>, then <code>WHERE rnk &lt;= 2</code>. Try each function and use "Show step: ranked" to compare the numbers.',
    '<code>DENSE_RANK()</code> numbers 300, 300, 250, 100 as 1, 1, 2, 3. <code>RANK()</code> gives 1, 1, 3, 4 and loses the 250. Group by <code>c.customer_id</code> so two customers with the same name stay separate.'
  ],
  explain: '"The top N values, ties included" is DENSE_RANK() <= N. The inner join drops customers with no orders, and grouping by customer_id keeps the two Anas apart.'
},
{
  id: 'genre-by-age', title: 'Favorite genre by age group', level: 'Medium', type: 'Buckets and ranking', scenario: 'Streaming',
  prompt: `<p>Put each user in an age group: <code>'18-24'</code>, <code>'25-34'</code> or <code>'35+'</code> (every user is at least 18). For each age group that has views, return <code>age_group</code>, its favorite <code>genre</code> and that genre's total <code>minutes</code>. The favorite genre is the one with the most minutes watched. If two genres tie on minutes, the one with more views wins. No two genres in a group tie on both.</p><p>Order by <code>age_group</code>.</p>`,
  setup: `
CREATE TABLE users (user_id INTEGER PRIMARY KEY, age INTEGER);
CREATE TABLE views (view_id INTEGER PRIMARY KEY, user_id INTEGER, genre TEXT, minutes INTEGER);
INSERT INTO users VALUES (1,24),(2,25),(3,34),(4,35),(5,19),(6,52);
INSERT INTO views VALUES (1,1,'Comedy',60),(2,1,'Drama',30),(3,5,'Drama',30),(4,5,'Sci-Fi',50),
 (5,2,'Action',40),(6,3,'Action',20),(7,3,'Drama',55),
 (8,4,'Docs',45),(9,6,'Docs',10),(10,6,'Action',50);`,
  ref: `WITH totals AS (
  SELECT CASE WHEN u.age <= 24 THEN '18-24'
              WHEN u.age <= 34 THEN '25-34'
              ELSE '35+' END AS age_group,
         v.genre,
         SUM(v.minutes) AS minutes,
         COUNT(*) AS view_count
  FROM views v
  JOIN users u ON u.user_id = v.user_id
  GROUP BY age_group, v.genre
),
ranked AS (
  SELECT *,
         ROW_NUMBER() OVER (PARTITION BY age_group ORDER BY minutes DESC, view_count DESC) AS rn
  FROM totals
)
SELECT age_group, genre, minutes
FROM ranked
WHERE rn = 1
ORDER BY age_group;`,
  ordered: true,
  hidden: [
    { name: 'A user aged 70 watches 90 minutes of Opera', sql: `INSERT INTO users VALUES (7,70); INSERT INTO views VALUES (11,7,'Opera',90);` },
    { name: 'The views of users 2 and 3 are removed, so nobody aged 25-34 has views and that group does not appear', sql: `DELETE FROM views WHERE user_id IN (2,3);` }
  ],
  muts: [['age 24 is in 18-24', 'u.age <= 24', 'u.age < 24'], ['age 25 is in 25-34', 'u.age <= 24', 'u.age <= 25'], ['age 34 is in 25-34', 'u.age <= 34', 'u.age < 34'], ['age 35 is in 35+', 'u.age <= 34', 'u.age <= 35'], ['a tie on minutes goes to the genre with more views', 'minutes DESC, view_count DESC', 'minutes DESC'], ['the numbering restarts in each age group', 'PARTITION BY age_group ORDER BY', 'ORDER BY'], ['the most minutes, not the fewest', 'ORDER BY minutes DESC, view_count DESC', 'ORDER BY minutes, view_count DESC']],
  hints: [
    'One more step than before: the group you rank within (age group) is not a column yet. Build it with CASE in the totals step, then total minutes and count views per age group and genre.',
    '<code>WITH totals AS (SELECT CASE WHEN u.age &lt;= 24 THEN \'18-24\' WHEN … END AS age_group, v.genre, SUM(v.minutes) AS minutes, COUNT(*) AS view_count FROM views v JOIN users u … GROUP BY age_group, v.genre), ranked AS (…) …</code>',
    'Rank with <code>ROW_NUMBER() OVER (PARTITION BY age_group ORDER BY minutes DESC, view_count DESC)</code>. In 18-24, Comedy and Drama both have 60 minutes; Drama has two views, so it wins.'
  ],
  explain: 'When the grouping is a bucket you define (age group, season, quarter), build it with CASE in the first step and treat it like any other column after that. CASE takes the first branch that matches, so "<= 24, then <= 34, else" covers the ranges without gaps.'
},
{
  id: 'peak-station', title: 'Busiest station by time of day', level: 'Medium', type: 'Buckets and ranking', scenario: 'Bike share',
  prompt: `<p>Each ride starts at a station. Label each ride by the hour it started: <code>'Morning'</code> (5 to 11), <code>'Afternoon'</code> (12 to 16), <code>'Evening'</code> (17 to 21) or <code>'Night'</code> (22 to 4).</p><p>For each time of day that has rides, return <code>time_of_day</code>, the busiest <code>station</code> (its name), its <code>ride_count</code> and its <code>total_minutes</code>. The busiest station has the most rides. If stations tie on rides, the one with more total minutes wins. If they still tie, take the name that comes first alphabetically.</p><p>Order by <code>ride_count</code> descending, then <code>time_of_day</code>.</p>`,
  setup: `
CREATE TABLE stations (station_id INTEGER PRIMARY KEY, name TEXT);
CREATE TABLE rides (ride_id INTEGER PRIMARY KEY, station_id INTEGER, started_at TEXT, minutes INTEGER);
INSERT INTO stations VALUES (1,'Pier'),(2,'Dock'),(3,'Arch');
INSERT INTO rides VALUES
 (1,1,'2025-06-02 05:00:00',10),(2,1,'2025-06-02 11:59:00',20),(3,2,'2025-06-02 08:15:00',15),(4,2,'2025-06-03 09:00:00',15),(5,3,'2025-06-03 07:00:00',50),
 (6,3,'2025-06-02 12:00:00',5),(7,3,'2025-06-03 16:59:00',5),(8,2,'2025-06-02 13:00:00',30),(9,2,'2025-06-03 14:00:00',30),
 (10,2,'2025-06-02 17:00:00',12),(11,2,'2025-06-02 19:30:00',8),(12,2,'2025-06-03 21:59:00',25),(13,1,'2025-06-03 18:00:00',60),
 (14,3,'2025-06-02 22:00:00',20),(15,1,'2025-06-03 04:59:00',9),(16,1,'2025-06-03 00:30:00',11);`,
  ref: `WITH totals AS (
  SELECT CASE WHEN HOUR(r.started_at) BETWEEN 5 AND 11 THEN 'Morning'
              WHEN HOUR(r.started_at) BETWEEN 12 AND 16 THEN 'Afternoon'
              WHEN HOUR(r.started_at) BETWEEN 17 AND 21 THEN 'Evening'
              ELSE 'Night' END AS time_of_day,
         s.station_id,
         s.name AS station,
         COUNT(*) AS ride_count,
         SUM(r.minutes) AS total_minutes
  FROM rides r
  JOIN stations s ON s.station_id = r.station_id
  GROUP BY time_of_day, s.station_id, s.name
),
ranked AS (
  SELECT *,
         ROW_NUMBER() OVER (PARTITION BY time_of_day
                            ORDER BY ride_count DESC, total_minutes DESC, station) AS rn
  FROM totals
)
SELECT time_of_day, station, ride_count, total_minutes
FROM ranked
WHERE rn = 1
ORDER BY ride_count DESC, time_of_day;`,
  ordered: true,
  hidden: [
    { name: 'The three night rides are removed, so Night does not appear', sql: `DELETE FROM rides WHERE ride_id IN (14,15,16);` },
    { name: 'A second station named Dock (id 4) has one morning ride; it is a different station from Dock with id 2', sql: `INSERT INTO stations VALUES (4,'Dock'); INSERT INTO rides VALUES (17,4,'2025-06-04 10:00:00',5);` }
  ],
  muts: [['05:00 is Morning', 'BETWEEN 5 AND 11', 'BETWEEN 6 AND 11'], ['11:59 is Morning', 'BETWEEN 5 AND 11', 'BETWEEN 5 AND 10'], ['12:00 is Afternoon', 'BETWEEN 12 AND 16', 'BETWEEN 13 AND 16'], ['16:59 is Afternoon', 'BETWEEN 12 AND 16', 'BETWEEN 12 AND 15'], ['17:00 is Evening', 'BETWEEN 17 AND 21', 'BETWEEN 18 AND 21'], ['21:59 is Evening', 'BETWEEN 17 AND 21', 'BETWEEN 17 AND 20'],
    ['a tie on rides goes to more minutes', 'ride_count DESC, total_minutes DESC, station)', 'ride_count DESC, station)'], ['a tie on both goes to the name that comes first', 'total_minutes DESC, station)', 'total_minutes DESC)'], ['one total per station, not per name', 'GROUP BY time_of_day, s.station_id, s.name', 'GROUP BY time_of_day, s.name'], ['the numbering restarts for each time of day', 'PARTITION BY time_of_day\n                            ORDER BY', 'ORDER BY']],
  hints: [
    'Same three steps, with a bucket built from the hour. <code>HOUR(started_at)</code> gives 0 to 23. Night wraps past midnight (22, 23, 0 to 4), so it is easiest as the ELSE branch.',
    '<code>WITH totals AS (SELECT CASE WHEN HOUR(r.started_at) BETWEEN 5 AND 11 THEN \'Morning\' … ELSE \'Night\' END AS time_of_day, s.station_id, s.name AS station, COUNT(*) AS ride_count, SUM(r.minutes) AS total_minutes FROM rides r JOIN stations s … GROUP BY …), ranked AS (…) …</code>',
    'Three tie-break levels means three sort keys: <code>ROW_NUMBER() OVER (PARTITION BY time_of_day ORDER BY ride_count DESC, total_minutes DESC, station)</code>. The final ORDER BY is a separate thing: it sorts the winners, not the candidates.'
  ],
  explain: 'This is the shape of Seasonal Sales Analysis: bucket with CASE, total two measures per bucket and item, rank with one sort key per tie-break rule, keep number 1. The window\'s ORDER BY decides who wins; the final ORDER BY only decides how the winners are listed.'
},
{
  id: 'best-month', title: "Each rep's best month", level: 'Medium', type: 'Ranking with windows', scenario: 'Sales',
  prompt: `<p>Looking only at deals closed in 2025, find each rep's best month: the month with their highest total <code>amount</code>. If two months tie, take the more recent one.</p><p>Return <code>rep</code>, <code>month</code> as <code>'YYYY-MM'</code>, <code>best_total</code> and <code>pct_of_year</code>: the best month's total as a percentage of that rep's 2025 total, rounded to 1 decimal. Reps with no 2025 deals do not appear.</p><p>Order by <code>pct_of_year</code> descending, then <code>rep</code>.</p>`,
  setup: `
CREATE TABLE deals (deal_id INTEGER PRIMARY KEY, rep TEXT, closed_on TEXT, amount INTEGER);
INSERT INTO deals VALUES (1,'Ana','2025-01-10',100),(2,'Ana','2025-01-28',50),(3,'Ana','2025-03-05',150),(4,'Ana','2025-06-17',60),
 (5,'Bo','2025-02-11',200),(6,'Bo','2025-05-20',100),(7,'Bo','2024-12-30',900),
 (8,'Di','2025-07-01',30),(9,'Di','2025-07-19',40),(10,'Cy','2025-04-08',80);`,
  ref: `WITH monthly AS (
  SELECT rep, DATE_FORMAT(closed_on, '%Y-%m') AS month, SUM(amount) AS total
  FROM deals
  WHERE YEAR(closed_on) = 2025
  GROUP BY rep, month
),
ranked AS (
  SELECT *,
         ROW_NUMBER() OVER (PARTITION BY rep ORDER BY total DESC, month DESC) AS rn,
         SUM(total) OVER (PARTITION BY rep) AS year_total
  FROM monthly
)
SELECT rep, month, total AS best_total, ROUND(100.0 * total / year_total, 1) AS pct_of_year
FROM ranked
WHERE rn = 1
ORDER BY pct_of_year DESC, rep;`,
  ordered: true,
  hidden: [
    { name: "Eve's only deal closed in 2024, so she does not appear", sql: `INSERT INTO deals VALUES (11,'Eve','2024-08-09',500);` },
    { name: 'Ana closes a deal of 400 on 2026-01-15, outside 2025', sql: `INSERT INTO deals VALUES (11,'Ana','2026-01-15',400);` },
    { name: 'Bo closes another 100 in May 2025, so February and May tie at 200', sql: `INSERT INTO deals VALUES (11,'Bo','2025-05-27',100);` }
  ],
  muts: [['only deals closed in 2025', 'WHERE YEAR(closed_on) = 2025', ''], ['a tie goes to the more recent month', 'total DESC, month DESC', 'total DESC'], ['share of that rep\'s own year', 'SUM(total) OVER (PARTITION BY rep)', 'SUM(total) OVER ()'], ['the highest month, not the lowest', 'ORDER BY total DESC, month DESC', 'ORDER BY total, month DESC'], ['the numbering restarts for each rep', 'ROW_NUMBER() OVER (PARTITION BY rep ORDER BY', 'ROW_NUMBER() OVER (ORDER BY']],
  hints: [
    'Totals per rep and month first (filter to 2025 in that step). The ranking step can carry a second window: the rep\'s total for the whole year, which you need for the percentage.',
    'In <code>ranked</code>, add two columns: <code>ROW_NUMBER() OVER (PARTITION BY rep ORDER BY ___ DESC, ___ DESC) AS rn</code> and <code>SUM(total) OVER (PARTITION BY rep) AS year_total</code>.',
    'Rank with <code>ORDER BY total DESC, month DESC</code>: \'YYYY-MM\' text sorts in date order, so DESC puts the more recent month first. Then <code>ROUND(100.0 * total / year_total, 1)</code> on the row where rn = 1.'
  ],
  explain: 'Two windows over the same aggregated rows: one numbers each rep\'s months, the other adds up the rep\'s year. A window with PARTITION BY and no ORDER BY covers the whole partition, so every row carries the year total.'
},
{
  id: 'leader-runner-up', title: 'Leader, runner-up and the gap between them', level: 'Hard', type: 'Rank, then pivot', scenario: 'Retail',
  prompt: `<p>A store's total is the sum of its sales. For each region, return one row with <code>region</code>, <code>leader</code> (the store with the highest total), <code>runner_up</code> (the store with the second-highest total) and <code>gap</code> (the leader's total minus the runner-up's). If a region has only one store, <code>runner_up</code> and <code>gap</code> are NULL. No two stores in a region have the same total.</p><p>Order by <code>region</code>.</p>`,
  setup: `
CREATE TABLE store_sales (sale_id INTEGER PRIMARY KEY, region TEXT, store TEXT, amount INTEGER);
INSERT INTO store_sales VALUES (1,'West','Zed',100),(2,'West','Zed',200),(3,'West','Amy',250),(4,'West','Kai',400),
 (5,'East','Lux',90),(6,'East','Oak',60),(7,'East','Oak',50),(8,'North','Sol',75);`,
  ref: `WITH totals AS (
  SELECT region, store, SUM(amount) AS total
  FROM store_sales
  GROUP BY region, store
),
ranked AS (
  SELECT *,
         ROW_NUMBER() OVER (PARTITION BY region ORDER BY total DESC) AS rn
  FROM totals
)
SELECT region,
       MAX(CASE WHEN rn = 1 THEN store END) AS leader,
       MAX(CASE WHEN rn = 2 THEN store END) AS runner_up,
       MAX(CASE WHEN rn = 1 THEN total END) - MAX(CASE WHEN rn = 2 THEN total END) AS gap
FROM ranked
WHERE rn <= 2
GROUP BY region
ORDER BY region;`,
  ordered: true,
  hidden: [
    { name: 'South has four stores with totals 10, 40, 30 and 20', sql: `INSERT INTO store_sales VALUES (9,'South','Ash',10),(10,'South','Bay',40),(11,'South','Elm',30),(12,'South','Fir',20);` },
    { name: 'North gets a second store, Ivy, with sales of 80, which beats Sol', sql: `INSERT INTO store_sales VALUES (9,'North','Ivy',80);` }
  ],
  muts: [['a store\'s total is the sum of its sales', 'SUM(amount) AS total\n  FROM store_sales\n  GROUP BY region, store', 'amount AS total\n  FROM store_sales'], ['the highest total leads', 'ORDER BY total DESC', 'ORDER BY total'], ['the numbering restarts in each region', 'PARTITION BY region ORDER BY', 'ORDER BY'], ['the gap is leader minus runner-up', 'MAX(CASE WHEN rn = 1 THEN total END) - MAX(CASE WHEN rn = 2 THEN total END)', 'MAX(CASE WHEN rn = 2 THEN total END) - MAX(CASE WHEN rn = 1 THEN total END)']],
  hints: [
    'Totals and ranking as before. The new part is the last step: the leader and the runner-up are two rows (rn 1 and rn 2) that have to end up side by side in one row per region.',
    'Keep <code>rn &lt;= 2</code>, <code>GROUP BY region</code>, and pick each value with conditional aggregation: <code>MAX(CASE WHEN rn = 1 THEN store END) AS leader</code>, and the same idea for the runner-up and the two totals.',
    '<code>MAX(CASE WHEN rn = 2 THEN store END)</code> is NULL when a region has no second store, and a number minus NULL is NULL, so the one-store case works without extra code. (Another way: <code>LEAD(store) OVER (PARTITION BY region ORDER BY total DESC)</code> in the ranking step.)'
  ],
  explain: 'Rank, then pivot: once rows are numbered, MAX(CASE WHEN rn = k …) pulls the k-th row\'s values into columns. NULL handling comes for free, because a CASE with no match returns NULL.'
}
  ]
},
{
  id: 'growth-retention',
  title: 'Growth, retention and funnels',
  blurb: 'The metrics analysts report every week: active users, growth, new vs returning customers, funnels, cohort retention and churn. Business questions on realistic multi-table data, in the style of company interview questions.',
  lesson: {
    intro: `<p>Active users, growth, conversion, retention and churn look like different questions, but almost all of them have the same four steps:</p>
<ol>
  <li><b>Anchor.</b> Decide who you're measuring and the date everything is relative to: the signup date, the first order, the first visit. Usually a <code>MIN(date)</code> per person, or a column that's already there.</li>
  <li><b>Bucket.</b> Turn dates into periods: <code>DATE_FORMAT(d, '%Y-%m')</code> for months, or the gap from the anchor in days.</li>
  <li><b>Flag.</b> For each person, mark whether they did the thing with a <code>CASE</code> that gives 1 or 0. Use a <code>LEFT JOIN</code> so people who did nothing are still there, as zeros.</li>
  <li><b>Aggregate.</b> Per bucket: <code>COUNT(*)</code> for the population, <code>SUM(flag)</code> for the matches, and <code>100.0 * SUM(flag) / COUNT(*)</code> for the rate.</li>
</ol>
<p>Before writing any SQL, say the denominator out loud: <em>out of whom?</em> Most wrong answers to these questions have the right numerator and the wrong denominator.</p>`,
    setup: `
CREATE TABLE users (user_id INTEGER PRIMARY KEY, signup_date TEXT);
CREATE TABLE orders (order_id INTEGER PRIMARY KEY, user_id INTEGER, order_date TEXT);
INSERT INTO users VALUES (1,'2025-01-05'),(2,'2025-01-20'),(3,'2025-01-28'),(4,'2025-02-02'),(5,'2025-02-14');
INSERT INTO orders VALUES (1,1,'2025-01-07'),(2,1,'2025-01-20'),(3,2,'2025-03-15'),(4,4,'2025-02-03'),(5,5,'2025-03-01');`,
    question: 'For each signup month, what share of new users placed their first order within 30 days of signing up?',
    sql: `WITH cohorts AS (
  SELECT user_id, signup_date, DATE_FORMAT(signup_date, '%Y-%m') AS cohort
  FROM users
),
first_orders AS (
  SELECT user_id, MIN(order_date) AS first_order
  FROM orders
  GROUP BY user_id
),
flagged AS (
  SELECT c.cohort, c.user_id,
         CASE WHEN DATEDIFF(f.first_order, c.signup_date) <= 30 THEN 1 ELSE 0 END AS converted
  FROM cohorts c
  LEFT JOIN first_orders f ON f.user_id = c.user_id
)
SELECT cohort,
       COUNT(*) AS users,
       SUM(converted) AS converted,
       ROUND(100.0 * SUM(converted) / COUNT(*), 1) AS conversion_pct
FROM flagged
GROUP BY cohort
ORDER BY cohort;`,
    stepNotes: {
      cohorts: 'Step 1, anchor and bucket: each user with their signup date and signup month.',
      first_orders: 'Step 2, anchor the behavior: each user\'s first order. User 3 never ordered, so there\'s no row for them here.',
      flagged: 'Step 3, flag: the LEFT JOIN keeps user 3 with a NULL first order. DATEDIFF of NULL is NULL, so the CASE falls through to 0.',
      '': 'Step 4, aggregate: per cohort, the population, the matches and the rate. January is 1 of 3 because user 3 stays in the denominator.'
    },
    outro: `<h3>Traps to check every time</h3>
<ul>
  <li><b>People or events?</b> "Active customers" counts people: <code>COUNT(DISTINCT customer_id)</code>, not <code>COUNT(*)</code>.</li>
  <li><b>Who's in the denominator?</b> An inner join drops everyone with no activity, which inflates every rate. Start from the population table and <code>LEFT JOIN</code> the activity.</li>
  <li><b>Which rows count?</b> Cancelled orders, no-shows and test accounts usually don't. Filter them before you find anyone's "first" anything.</li>
  <li><b>Filter before you look back.</b> When comparing with the previous period, filter the date range first, and use <code>PARTITION BY</code> so <code>LAG</code> never reaches into another region or product.</li>
  <li><b>Month arithmetic.</b> "The next month" after December is January of the next year. Use <code>DATE_ADD(d, INTERVAL 1 MONTH)</code>, not <code>MONTH(d) + 1</code>.</li>
</ul>`
  },
  checks: [
    { id: 'gr-c1', q: 'Customer 7 placed 3 orders in March. Which expression counts customer 7 once in March\'s active customers?',
      choices: ['COUNT(*)', 'COUNT(customer_id)', 'COUNT(DISTINCT customer_id)', 'SUM(1)'], answer: 2,
      why: 'COUNT(*), COUNT(customer_id) and SUM(1) all count rows, so customer 7 counts three times. COUNT(DISTINCT customer_id) counts each person once.' },
    { id: 'gr-c2', q: 'After `users u LEFT JOIN orders o`, user 3 (who has no orders) appears in one row. Grouped by user, what do `COUNT(*)` and `COUNT(o.order_id)` give for user 3?',
      choices: ['1 and 1', '1 and 0', '0 and 0', '0 and 1'], answer: 1,
      why: 'The LEFT JOIN keeps user 3 as one row with NULLs on the orders side. COUNT(*) counts that row; COUNT(o.order_id) skips NULLs. That\'s why per-user counts use a column from the joined table.' },
    { id: 'gr-c3', q: 'Monthly revenue has one row per region and month. What can `LAG(revenue) OVER (ORDER BY month)` return on West\'s January row?',
      choices: ['Always NULL', 'Another region\'s revenue', 'West\'s revenue from last December', 'An error'], answer: 1,
      why: 'Without PARTITION BY region, all rows form one sequence ordered by month, so the row before West\'s January can be East\'s January. Add PARTITION BY region to compare each region with itself.' },
    { id: 'gr-c4', q: 'A user signed up on 2025-12-15. Which gives the month they must come back in to count as retained next month?',
      choices: ['MONTH(signup_date) + 1', "DATE_FORMAT(DATE_ADD(signup_date, INTERVAL 1 MONTH), '%Y-%m')", "DATE_FORMAT(signup_date, '%Y-%m') + 1", 'YEAR(signup_date) * 100 + 13'], answer: 1,
      why: 'MONTH(signup_date) + 1 is 13, which isn\'t a month. DATE_ADD rolls over to 2026-01, and it also handles month ends: Jan 31 plus one month is Feb 28.' }
  ],
  followups: [
    { n: 550, title: 'Game Play Analysis IV', slug: 'game-play-analysis-iv' },
    { n: 1141, title: 'User Activity for the Past 30 Days I', slug: 'user-activity-for-the-past-30-days-i' },
    { n: 1174, title: 'Immediate Food Delivery II', slug: 'immediate-food-delivery-ii' },
    { n: 1193, title: 'Monthly Transactions I', slug: 'monthly-transactions-i' }
  ],
  problems: [
{
  id: 'no-show-rate', title: 'No-show rate by clinic', level: 'Easy', type: 'Rates', scenario: 'Healthcare operations · ClinicFlow',
  prompt: `<p>ClinicFlow runs several clinics. Each appointment's <code>status</code> is <code>'completed'</code>, <code>'no_show'</code> or <code>'cancelled'</code>.</p><p>Using appointments dated in 2025, return for each clinic: <code>clinic</code>, <code>booked</code> (appointments that were completed or no-shows; cancelled ones don't count), <code>no_shows</code> and <code>no_show_rate</code>, the no-shows as a percentage of booked, rounded to 1 decimal. Clinics with no booked appointments in 2025 don't appear.</p><p>Order by <code>no_show_rate</code> descending, then <code>clinic</code>.</p>`,
  setup: `
CREATE TABLE appointments (appt_id INTEGER PRIMARY KEY, patient_id INTEGER, clinic TEXT, appt_date TEXT, status TEXT);
INSERT INTO appointments VALUES
 (1,11,'Irvine','2025-01-06','completed'),(2,12,'Irvine','2025-01-09','no_show'),(3,13,'Irvine','2025-02-11','completed'),
 (4,14,'Irvine','2025-03-03','completed'),(5,15,'Irvine','2025-03-04','cancelled'),(6,16,'Irvine','2024-12-30','no_show'),
 (7,21,'Tustin','2025-01-14','completed'),(8,22,'Tustin','2025-02-02','no_show'),(9,23,'Tustin','2025-02-20','completed'),
 (10,24,'Tustin','2026-01-02','no_show'),
 (11,31,'Orange','2025-01-21','completed'),(12,32,'Orange','2025-02-18','completed'),(13,33,'Orange','2025-03-25','no_show'),
 (14,34,'Orange','2025-04-08','completed');`,
  ref: `SELECT clinic,
       COUNT(*) AS booked,
       SUM(CASE WHEN status = 'no_show' THEN 1 ELSE 0 END) AS no_shows,
       ROUND(100.0 * SUM(CASE WHEN status = 'no_show' THEN 1 ELSE 0 END) / COUNT(*), 1) AS no_show_rate
FROM appointments
WHERE status IN ('completed', 'no_show')
  AND appt_date >= '2025-01-01' AND appt_date < '2026-01-01'
GROUP BY clinic
ORDER BY no_show_rate DESC, clinic;`,
  ordered: true,
  hidden: [
    { name: 'Laguna\'s only 2025 appointments were cancelled, so Laguna doesn\'t appear', sql: `INSERT INTO appointments VALUES (15,41,'Laguna','2025-05-05','cancelled'),(16,42,'Laguna','2025-06-12','cancelled');` },
    { name: 'Brea had four completed appointments and no no-shows (0.0%)', sql: `INSERT INTO appointments VALUES (15,51,'Brea','2025-02-03','completed'),(16,52,'Brea','2025-04-14','completed'),(17,53,'Brea','2025-07-21','completed'),(18,54,'Brea','2025-11-30','completed');` },
    { name: '4,000 appointments at 12 clinics from October 2024 to February 2026', build: g => {
      const clinics = ['Anaheim', 'Brea', 'Costa Mesa', 'Fullerton', 'Garden Grove', 'Huntington', 'Laguna', 'Mission Viejo', 'Newport', 'Santa Ana', 'Westminster', 'Yorba Linda'], rows = [];
      const risk = Object.fromEntries(clinics.map(c => [c, g.int(4, 20)]));
      for (let i = 0; i < 4000; i++) { const c = g.pick(clinics); rows.push([1000 + i, g.int(1000, 3999), c, g.date('2024-10-01', '2026-02-28'), g.weighted([['completed', 100 - risk[c]], ['no_show', risk[c]], ['cancelled', 15]])]); }
      return g.insert('appointments', rows);
    } }
  ],
  muts: [['cancelled appointments are not booked', "WHERE status IN ('completed', 'no_show')\n  AND", 'WHERE'], ['only appointments dated in 2025', "\n  AND appt_date >= '2025-01-01' AND appt_date < '2026-01-01'", '']],
  hints: [
    'Out of whom? The denominator is booked appointments: completed plus no-shows. Filter out cancelled ones and other years in WHERE, then count per clinic.',
    '<code>SELECT clinic, COUNT(*) AS booked, SUM(CASE WHEN status = \'no_show\' THEN 1 ELSE 0 END) AS no_shows, … FROM appointments WHERE status IN (…) AND appt_date … GROUP BY clinic</code>',
    'The rate is <code>ROUND(100.0 * SUM(CASE WHEN status = \'no_show\' THEN 1 ELSE 0 END) / COUNT(*), 1)</code>. Because cancelled rows are filtered out, COUNT(*) is exactly the booked appointments.'
  ],
  explain: 'A rate is a conditional count over a population. Filtering the population in WHERE (not booked = cancelled, other years) makes COUNT(*) the denominator, and SUM(CASE …) counts the matches inside it.'
},
{
  id: 'monthly-active', title: 'Monthly active customers', level: 'Easy', type: 'Active users', scenario: 'E-commerce · Brightcart',
  prompt: `<p>Brightcart counts a customer as active in a month if they placed at least one order that month that wasn't cancelled (<code>status = 'cancelled'</code>). Other statuses are <code>'delivered'</code> and <code>'shipped'</code>.</p><p>For each month of 2025 that has at least one active customer, return <code>month</code> as <code>'YYYY-MM'</code> and <code>active_customers</code>.</p><p>Order by <code>month</code>.</p>`,
  setup: `
CREATE TABLE orders (order_id INTEGER PRIMARY KEY, customer_id INTEGER, order_date TEXT, status TEXT, amount INTEGER);
INSERT INTO orders VALUES
 (1,1,'2025-01-04','delivered',40),(2,1,'2025-01-19','delivered',25),(3,2,'2025-01-22','shipped',60),(4,3,'2025-01-30','cancelled',80),
 (5,1,'2025-02-02','delivered',35),(6,3,'2025-02-14','delivered',90),
 (7,2,'2025-03-08','cancelled',20),(8,2,'2025-03-09','delivered',20),
 (9,4,'2024-12-28','delivered',75),(10,5,'2026-01-03','delivered',15);`,
  ref: `SELECT DATE_FORMAT(order_date, '%Y-%m') AS month,
       COUNT(DISTINCT customer_id) AS active_customers
FROM orders
WHERE status <> 'cancelled'
  AND order_date >= '2025-01-01' AND order_date < '2026-01-01'
GROUP BY month
ORDER BY month;`,
  ordered: true,
  hidden: [
    { name: 'Customer 6\'s only April order was cancelled, so April has no active customers and doesn\'t appear', sql: `INSERT INTO orders VALUES (11,6,'2025-04-11','cancelled',50);` },
    { name: '5,000 orders from 800 customers between November 2024 and February 2026', build: g => {
      const rows = [];
      for (let i = 0; i < 5000; i++) rows.push([1000 + i, g.int(1000, 1799), g.date('2024-11-01', '2026-02-28'), g.weighted([['delivered', 75], ['shipped', 12], ['cancelled', 13]]), g.int(5, 300)]);
      return g.insert('orders', rows);
    } }
  ],
  muts: [['each customer once per month', 'COUNT(DISTINCT customer_id)', 'COUNT(customer_id)'], ['cancelled orders don\'t count', "WHERE status <> 'cancelled'\n  AND", 'WHERE'], ['only 2025', "\n  AND order_date >= '2025-01-01' AND order_date < '2026-01-01'", '']],
  hints: [
    'Two filters (not cancelled, in 2025), then one row per month. The count is of people, not orders.',
    '<code>SELECT DATE_FORMAT(order_date, \'%Y-%m\') AS month, COUNT(___) AS active_customers FROM orders WHERE … GROUP BY month ORDER BY month</code>',
    '<code>COUNT(DISTINCT customer_id)</code>. Customer 1 ordered twice in January but is one active customer.'
  ],
  explain: 'Active users is COUNT(DISTINCT person) per period, after removing the activity that doesn\'t count. Filtering cancelled orders in WHERE also means a month with only cancelled orders has no row at all.'
},
{
  id: 'signup-funnel', title: 'Activation funnel by signup channel', level: 'Medium', type: 'Funnel', scenario: 'SaaS · TaskPilot',
  prompt: `<p>TaskPilot logs product events in <code>events</code>. The <code>event_type</code> values that matter are <code>'create_project'</code> and <code>'upgrade'</code>; there are others, and a user's events can repeat.</p><p>For each signup <code>channel</code>, return <code>channel</code>, <code>signups</code> (users who signed up through it), <code>activated</code> (those users with at least one <code>create_project</code> event), <code>upgraded</code> (those with at least one <code>upgrade</code> event) and <code>activation_rate</code>: activated as a percentage of signups, rounded to 1 decimal. Events from users who aren't in <code>users</code> are ignored.</p><p>Order by <code>signups</code> descending, then <code>channel</code>.</p>`,
  setup: `
CREATE TABLE users (user_id INTEGER PRIMARY KEY, signup_date TEXT, channel TEXT);
CREATE TABLE events (event_id INTEGER PRIMARY KEY, user_id INTEGER, event_type TEXT, event_time TEXT);
INSERT INTO users VALUES (1,'2025-03-01','ads'),(2,'2025-03-02','ads'),(3,'2025-03-02','ads'),(4,'2025-03-05','ads'),
 (5,'2025-03-03','organic'),(6,'2025-03-06','organic'),(7,'2025-03-07','organic'),
 (8,'2025-03-01','referral'),(9,'2025-03-04','referral'),(10,'2025-03-08','referral');
INSERT INTO events VALUES
 (1,1,'create_project','2025-03-01 10:00:00'),(2,1,'create_project','2025-03-03 09:30:00'),(3,1,'upgrade','2025-03-10 12:00:00'),
 (4,2,'create_project','2025-03-02 15:00:00'),(5,3,'invite_teammate','2025-03-04 11:00:00'),
 (6,5,'create_project','2025-03-03 08:00:00'),(7,7,'create_project','2025-03-07 13:00:00'),(8,7,'upgrade','2025-03-09 16:00:00'),
 (9,7,'upgrade','2025-04-09 16:00:00'),(10,9,'create_project','2025-03-05 10:00:00'),
 (11,10,'create_project','2025-03-08 09:00:00'),(12,10,'create_project','2025-03-09 09:00:00'),(13,10,'create_project','2025-03-11 09:00:00');`,
  ref: `WITH flags AS (
  SELECT u.user_id,
         u.channel,
         MAX(CASE WHEN e.event_type = 'create_project' THEN 1 ELSE 0 END) AS did_create,
         MAX(CASE WHEN e.event_type = 'upgrade' THEN 1 ELSE 0 END) AS did_upgrade
  FROM users u
  LEFT JOIN events e ON e.user_id = u.user_id
  GROUP BY u.user_id, u.channel
)
SELECT channel,
       COUNT(*) AS signups,
       SUM(did_create) AS activated,
       SUM(did_upgrade) AS upgraded,
       ROUND(100.0 * SUM(did_create) / COUNT(*), 1) AS activation_rate
FROM flags
GROUP BY channel
ORDER BY signups DESC, channel;`,
  ordered: true,
  hidden: [
    { name: 'A new channel, podcast, brings 2 users who have no events at all', sql: `INSERT INTO users VALUES (11,'2025-03-10','podcast'),(12,'2025-03-11','podcast');` },
    { name: 'Events from user_id 999, a deleted account that isn\'t in users', sql: `INSERT INTO events VALUES (14,999,'create_project','2025-03-12 10:00:00'),(15,999,'upgrade','2025-03-13 10:00:00');` },
    { name: '1,500 users from 6 channels and about 6,000 events, including events from deleted accounts', build: g => {
      const channels = [['ads', 30], ['organic', 25], ['referral', 15], ['partner', 10], ['social', 12], ['webinar', 8]], users = [], events = [];
      const act = { ads: 0.35, organic: 0.55, referral: 0.6, partner: 0.45, social: 0.3, webinar: 0.65 };
      let eid = 1000;
      for (let i = 0; i < 1500; i++) {
        const id = 1000 + i, ch = g.weighted(channels), day = g.date('2025-01-01', '2025-06-30');
        users.push([id, day, ch]);
        const ev = (type, n) => { for (let k = 0; k < n; k++) events.push([eid++, id, type, `${g.addDays(day, g.int(0, 40))} ${g.time()}`]); };
        if (g.chance(0.5)) ev('view_dashboard', g.int(1, 4));
        if (g.chance(act[ch])) { ev('create_project', g.int(1, 5)); if (g.chance(0.4)) ev('invite_teammate', g.int(1, 3)); if (g.chance(0.25)) ev('upgrade', g.int(1, 2)); }
      }
      for (let k = 0; k < 60; k++) events.push([eid++, g.int(90000, 90020), g.pick(['create_project', 'upgrade']), `${g.date('2025-01-01', '2025-06-30')} ${g.time()}`]);
      return g.insert('users', users) + g.insert('events', g.shuffle(events));
    } }
  ],
  muts: [['users with no events still count as signups', 'LEFT JOIN events', 'JOIN events'], ['a user counts once, however many events', 'MAX(CASE WHEN e.event_type = \'create_project\' THEN 1 ELSE 0 END)', 'SUM(CASE WHEN e.event_type = \'create_project\' THEN 1 ELSE 0 END)'], ['upgraded is about upgrade events', "MAX(CASE WHEN e.event_type = 'upgrade' THEN 1 ELSE 0 END)", "MAX(CASE WHEN e.event_type = 'invite_teammate' THEN 1 ELSE 0 END)"]],
  hints: [
    'Out of whom? Every user who signed up, including those who never did anything. Start from users, not from events.',
    'First make one row per user with two flags: <code>MAX(CASE WHEN e.event_type = \'create_project\' THEN 1 ELSE 0 END) AS did_create</code> from <code>users u LEFT JOIN events e</code>, grouped by user. Then sum the flags per channel.',
    'MAX of a 0/1 flag means "at least once", so a user with three projects still counts once. COUNT(*) over the per-user rows is the number of signups.'
  ],
  explain: 'Funnels are per-person flags, then sums. Building one row per user first (MAX of a CASE) stops repeated events from inflating counts, and starting from users with a LEFT JOIN keeps the people who dropped out, which is the whole point of a funnel.'
},
{
  id: 'region-growth', title: 'Revenue growth by region', level: 'Medium', type: 'Growth rate', scenario: 'E-commerce · Brightcart',
  prompt: `<p>Each order belongs to a customer, and each customer to a <code>region</code>. Revenue is the sum of <code>amount</code> for orders that weren't cancelled.</p><p>For each region and each month of the first quarter of 2025 (January to March), return <code>region</code>, <code>month</code> (<code>'YYYY-MM'</code>), <code>revenue</code>, <code>prev_revenue</code> (the same region's revenue in the previous month; NULL for January) and <code>growth_pct</code>: the percentage change from <code>prev_revenue</code>, rounded to 1 decimal (NULL for January). Every region has revenue in every month of the quarter.</p><p>Order by <code>region</code>, then <code>month</code>.</p>`,
  setup: `
CREATE TABLE customers (customer_id INTEGER PRIMARY KEY, region TEXT);
CREATE TABLE orders (order_id INTEGER PRIMARY KEY, customer_id INTEGER, order_date TEXT, status TEXT, amount INTEGER);
INSERT INTO customers VALUES (1,'West'),(2,'West'),(3,'East'),(4,'East');
INSERT INTO orders VALUES
 (1,1,'2024-12-20','delivered',500),(2,1,'2025-01-08','delivered',100),(3,2,'2025-01-22','delivered',50),
 (4,2,'2025-02-10','delivered',300),(5,1,'2025-02-12','cancelled',999),(6,1,'2025-03-05','delivered',245),
 (7,3,'2025-01-15','delivered',200),(8,4,'2025-02-03','delivered',150),(9,3,'2025-03-18','delivered',150),(10,4,'2025-03-27','delivered',30);`,
  ref: `WITH monthly AS (
  SELECT c.region,
         DATE_FORMAT(o.order_date, '%Y-%m') AS month,
         SUM(o.amount) AS revenue
  FROM orders o
  JOIN customers c ON c.customer_id = o.customer_id
  WHERE o.status <> 'cancelled'
    AND o.order_date >= '2025-01-01' AND o.order_date < '2025-04-01'
  GROUP BY c.region, month
)
SELECT region,
       month,
       revenue,
       LAG(revenue) OVER (PARTITION BY region ORDER BY month) AS prev_revenue,
       ROUND(100.0 * (revenue - LAG(revenue) OVER (PARTITION BY region ORDER BY month))
             / LAG(revenue) OVER (PARTITION BY region ORDER BY month), 1) AS growth_pct
FROM monthly
ORDER BY region, month;`,
  ordered: true,
  hidden: [
    { name: 'Orders on 2025-03-31 (in the quarter) and 2025-04-01 (outside it)', sql: `INSERT INTO orders VALUES (11,3,'2025-03-31','delivered',70),(12,3,'2025-04-01','delivered',400);` },
    { name: 'A third region, North, whose revenue falls by two thirds in February', sql: `INSERT INTO customers VALUES (5,'North'); INSERT INTO orders VALUES (11,5,'2025-01-09','delivered',300),(12,5,'2025-02-09','delivered',100),(13,5,'2025-03-09','delivered',130);` },
    { name: '600 customers in 6 regions and 6,000 orders from December 2024 to April 2025', build: g => {
      const regions = ['Central', 'Coast', 'Desert', 'Inland', 'Metro', 'Mountain'], customers = [], orders = [];
      for (let i = 0; i < 600; i++) customers.push([1000 + i, regions[i % 6]]);
      let id = 1000;
      regions.forEach((r, k) => ['01', '02', '03'].forEach(m => orders.push([id++, 1000 + k, `2025-${m}-15`, 'delivered', g.int(50, 500)])));
      while (orders.length < 6000) orders.push([id++, g.int(1000, 1599), g.date('2024-12-01', '2025-04-30'), g.weighted([['delivered', 80], ['shipped', 10], ['cancelled', 10]]), g.int(5, 400)]);
      return g.insert('customers', customers) + g.insert('orders', g.shuffle(orders));
    } }
  ],
  muts: [['compare each region with itself', 'PARTITION BY region ', ''], ['cancelled orders aren\'t revenue', "WHERE o.status <> 'cancelled'\n    AND", 'WHERE'], ['only the first quarter of 2025, filtered before LAG', "\n    AND o.order_date >= '2025-01-01' AND o.order_date < '2025-04-01'", '']],
  hints: [
    'Two steps: revenue per region and month (join orders to customers, filter, GROUP BY), then compare each month with the one before it in the same region.',
    '<code>WITH monthly AS (SELECT c.region, DATE_FORMAT(o.order_date, \'%Y-%m\') AS month, SUM(o.amount) AS revenue FROM orders o JOIN customers c … WHERE … GROUP BY c.region, month) SELECT …, LAG(revenue) OVER (PARTITION BY ___ ORDER BY ___) AS prev_revenue …</code>',
    'Filter the quarter inside <code>monthly</code>, so December 2024 never becomes January\'s previous month. The growth is <code>ROUND(100.0 * (revenue - prev) / prev, 1)</code> with the same LAG expression for prev.'
  ],
  explain: 'Growth by segment is LAG with PARTITION BY the segment. The date filter has to happen before the window runs; otherwise the period just before the range leaks into the first month\'s comparison.'
},
{
  id: 'new-vs-returning', title: 'New vs returning customers each month', level: 'Medium', type: 'New vs returning', scenario: 'E-commerce · Brightcart',
  prompt: `<p>A customer's first order is their earliest order that wasn't cancelled, at any time (including before 2025).</p><p>For each month of 2025 with at least one non-cancelled order, return <code>month</code> (<code>'YYYY-MM'</code>), <code>new_customers</code> (customers whose first order was in that month) and <code>returning_customers</code> (customers who placed a non-cancelled order that month and whose first order was in an earlier month). Each customer counts at most once per month.</p><p>Order by <code>month</code>.</p>`,
  setup: `
CREATE TABLE orders (order_id INTEGER PRIMARY KEY, customer_id INTEGER, order_date TEXT, status TEXT, amount INTEGER);
INSERT INTO orders VALUES
 (1,1,'2024-11-14','delivered',50),(2,1,'2025-01-03','delivered',20),(3,1,'2025-01-25','delivered',35),
 (4,2,'2024-12-29','cancelled',80),(5,2,'2025-01-10','delivered',80),
 (6,3,'2025-01-12','delivered',15),(7,3,'2025-01-20','delivered',40),(8,3,'2025-02-07','shipped',60),
 (9,4,'2025-02-18','delivered',25),(10,5,'2025-03-02','cancelled',90),(11,6,'2025-03-21','delivered',45);`,
  ref: `WITH valid AS (
  SELECT customer_id, order_date
  FROM orders
  WHERE status <> 'cancelled'
),
firsts AS (
  SELECT customer_id, MIN(order_date) AS first_date
  FROM valid
  GROUP BY customer_id
),
monthly AS (
  SELECT DISTINCT v.customer_id,
         DATE_FORMAT(v.order_date, '%Y-%m') AS month,
         DATE_FORMAT(f.first_date, '%Y-%m') AS first_month
  FROM valid v
  JOIN firsts f ON f.customer_id = v.customer_id
)
SELECT month,
       SUM(CASE WHEN month = first_month THEN 1 ELSE 0 END) AS new_customers,
       SUM(CASE WHEN month > first_month THEN 1 ELSE 0 END) AS returning_customers
FROM monthly
WHERE month BETWEEN '2025-01' AND '2025-12'
GROUP BY month
ORDER BY month;`,
  ordered: true,
  hidden: [
    { name: 'Customer 7\'s first order was cancelled in March 2025 and their next order is in June, so they are new in June', sql: `INSERT INTO orders VALUES (12,7,'2025-03-30','cancelled',30),(13,7,'2025-06-02','delivered',30);` },
    { name: '5,000 orders from 900 customers between January 2024 and February 2026', build: g => {
      const rows = [];
      for (let c = 1000; c < 1900; c++) {
        let d = g.date('2024-01-01', '2025-12-15');
        for (let k = g.weighted([[1, 3], [3, 3], [6, 3], [12, 1]]); k > 0 && d <= '2026-02-28'; k--) { rows.push([c, d, g.weighted([['delivered', 78], ['shipped', 10], ['cancelled', 12]]), g.int(5, 300)]); d = g.addDays(d, g.weighted([[0, 1], [g.int(1, 30), 3], [g.int(31, 120), 3]])); }
      }
      return g.insert('orders', g.shuffle(rows).map((r, i) => [1000 + i].concat(r)));
    } }
  ],
  muts: [['a cancelled order is never a first order, and isn\'t activity', "  WHERE status <> 'cancelled'\n", ''], ['each customer at most once per month', 'SELECT DISTINCT v.customer_id', 'SELECT v.customer_id'], ['only months of 2025', "WHERE month BETWEEN '2025-01' AND '2025-12'\n", ''], ['first order at any time, not just in 2025', '  FROM valid\n  GROUP BY customer_id', "  FROM valid\n  WHERE order_date >= '2025-01-01'\n  GROUP BY customer_id"]],
  hints: [
    'Anchor first: each customer\'s first valid order date, over all time. Then make one row per customer per month they were active, and compare that month with their first month.',
    '<code>WITH valid AS (…not cancelled…), firsts AS (SELECT customer_id, MIN(order_date) AS first_date FROM valid GROUP BY customer_id), monthly AS (SELECT DISTINCT v.customer_id, DATE_FORMAT(v.order_date, …) AS month, DATE_FORMAT(f.first_date, …) AS first_month FROM valid v JOIN firsts f …) …</code>',
    'Then <code>SUM(CASE WHEN month = first_month THEN 1 ELSE 0 END)</code> for new and <code>month &gt; first_month</code> for returning, filtering to 2025 at the end. Filtering to 2025 before taking MIN would make customer 1 look new.'
  ],
  explain: 'The anchor (first order) has to be found over all history and over valid rows only; only the report is restricted to 2025. Comparing \'YYYY-MM\' strings works because they sort in date order.'
},
{
  id: 'cohort-retention', title: 'Next-month retention by signup cohort', level: 'Hard', type: 'Cohort retention', scenario: 'SaaS · TaskPilot',
  prompt: `<p>A user's cohort is the month they signed up. A user is <em>retained</em> if they have at least one event in the calendar month right after their signup month. For example, someone who signed up in December 2025 needs an event in January 2026.</p><p>For each cohort of 2025, return <code>cohort</code> (<code>'YYYY-MM'</code>), <code>users</code> (signups that month), <code>retained</code> and <code>retention_pct</code>: retained as a percentage of users, rounded to 1 decimal.</p><p>Order by <code>cohort</code>.</p>`,
  setup: `
CREATE TABLE users (user_id INTEGER PRIMARY KEY, signup_date TEXT);
CREATE TABLE events (event_id INTEGER PRIMARY KEY, user_id INTEGER, event_time TEXT);
INSERT INTO users VALUES (1,'2025-01-05'),(2,'2025-01-31'),(3,'2025-01-20'),(4,'2025-02-10'),(5,'2025-02-14'),(6,'2024-12-15'),(7,'2025-02-27'),(8,'2025-02-20');
INSERT INTO events VALUES
 (1,1,'2025-02-03 09:00:00'),(2,2,'2025-02-28 18:00:00'),(3,3,'2025-01-25 10:00:00'),(4,3,'2025-03-02 10:00:00'),
 (5,4,'2025-03-01 08:00:00'),(6,4,'2025-03-01 09:00:00'),(7,6,'2025-01-05 12:00:00'),(8,7,'2025-03-31 23:00:00'),(9,8,'2025-02-21 11:00:00');`,
  ref: `WITH cohorts AS (
  SELECT user_id,
         DATE_FORMAT(signup_date, '%Y-%m') AS cohort,
         DATE_FORMAT(DATE_ADD(signup_date, INTERVAL 1 MONTH), '%Y-%m') AS next_month
  FROM users
  WHERE signup_date >= '2025-01-01' AND signup_date < '2026-01-01'
),
retained AS (
  SELECT DISTINCT c.user_id
  FROM cohorts c
  JOIN events e ON e.user_id = c.user_id
               AND DATE_FORMAT(e.event_time, '%Y-%m') = c.next_month
)
SELECT c.cohort,
       COUNT(*) AS users,
       COUNT(r.user_id) AS retained,
       ROUND(100.0 * COUNT(r.user_id) / COUNT(*), 1) AS retention_pct
FROM cohorts c
LEFT JOIN retained r ON r.user_id = c.user_id
GROUP BY c.cohort
ORDER BY c.cohort;`,
  ordered: true,
  hidden: [
    { name: 'Ivy (user 9) signs up on 2025-12-30 and comes back on 2026-01-02: cohort 2025-12, retained', sql: `INSERT INTO users VALUES (9,'2025-12-30'); INSERT INTO events VALUES (10,9,'2026-01-02 10:00:00');` },
    { name: 'Users who signed up in late 2024 and early 2026 aren\'t 2025 cohorts', sql: `INSERT INTO users VALUES (9,'2024-12-31'),(10,'2026-01-01'); INSERT INTO events VALUES (10,9,'2025-01-02 10:00:00'),(11,10,'2026-02-02 10:00:00');` },
    { name: '2,000 signups from November 2024 to January 2026 (including month ends) and about 14,000 events', build: g => {
      const users = [], events = []; let eid = 1000;
      for (let i = 0; i < 2000; i++) {
        const id = 1000 + i, d = g.chance(0.1) ? g.pick(['2025-01-31', '2025-03-31', '2025-05-31', '2025-08-31', '2025-10-31', '2025-12-31', '2025-01-30', '2024-12-31']) : g.date('2024-11-01', '2026-01-31');
        users.push([id, d]);
        const firstOfNext = g.addDays(d.slice(0, 8) + '01', 32).slice(0, 8) + '01';
        if (g.chance(0.4)) for (let k = g.int(1, 4); k > 0; k--) events.push([eid++, id, `${g.date(firstOfNext, g.addDays(firstOfNext, 27))} ${g.time()}`]);
        for (let k = g.int(0, 6); k > 0; k--) events.push([eid++, id, `${g.addDays(d, g.int(0, 120))} ${g.time()}`]);
      }
      return g.insert('users', users) + g.insert('events', g.shuffle(events));
    } }
  ],
  muts: [['an event in the next month, not any later month', '= c.next_month', '>= c.next_month'], ['a retained user counts once', 'SELECT DISTINCT c.user_id', 'SELECT c.user_id'], ['only 2025 cohorts', "  WHERE signup_date >= '2025-01-01' AND signup_date < '2026-01-01'\n", ''], ['users who never came back stay in the denominator', 'LEFT JOIN retained', 'JOIN retained']],
  hints: [
    'Anchor each user to their signup month and work out which month counts as "next" for them. Then flag users with an event in that month, keeping everyone else as zeros.',
    '<code>WITH cohorts AS (SELECT user_id, DATE_FORMAT(signup_date, \'%Y-%m\') AS cohort, DATE_FORMAT(DATE_ADD(signup_date, INTERVAL 1 MONTH), \'%Y-%m\') AS next_month FROM users WHERE …), retained AS (SELECT DISTINCT … FROM cohorts c JOIN events e ON …) SELECT … FROM cohorts c LEFT JOIN retained r …</code>',
    '<code>COUNT(*)</code> over cohorts is the users; <code>COUNT(r.user_id)</code> counts only the matched ones, because unmatched rows have NULL there. "Next month" is a calendar month, so an event 5 days after signup in the same month doesn\'t count.'
  ],
  explain: 'Cohort retention is anchor (signup month), target period (the next calendar month, computed with DATE_ADD so December rolls into January), a de-duplicated flag, and a LEFT JOIN so the denominator keeps everyone.'
},
{
  id: 'overdue-patients', title: 'Patients overdue for a follow-up', level: 'Hard', type: 'Churn and anti-joins', scenario: 'Healthcare operations · ClinicFlow',
  prompt: `<p>ClinicFlow wants to call patients who are overdue for a follow-up as of <b>2025-12-31</b>. Only visits with <code>status = 'completed'</code> dated on or before 2025-12-31 count. A patient is overdue if their last such visit was more than 180 days before 2025-12-31, or if they have none at all.</p><p>Return <code>patient_id</code>, <code>name</code>, <code>last_visit</code> (NULL if none) and <code>days_since</code>: the days from <code>last_visit</code> to 2025-12-31 (NULL if none).</p><p>List patients with no qualifying visit first, then the rest by <code>days_since</code> descending; break any remaining ties by <code>patient_id</code>.</p>`,
  setup: `
CREATE TABLE patients (patient_id INTEGER PRIMARY KEY, name TEXT, clinic TEXT);
CREATE TABLE visits (visit_id INTEGER PRIMARY KEY, patient_id INTEGER, visit_date TEXT, status TEXT);
INSERT INTO patients VALUES (1,'Ana','Irvine'),(2,'Ben','Irvine'),(3,'Cai','Tustin'),(4,'Dee','Tustin'),(5,'Eli','Orange'),(6,'Fay','Orange'),(7,'Gus','Irvine'),(8,'Hal','Tustin');
INSERT INTO visits VALUES
 (1,1,'2025-01-05','completed'),(2,1,'2025-11-02','completed'),(3,2,'2025-07-04','completed'),(4,3,'2025-07-03','completed'),
 (5,4,'2025-03-10','completed'),(6,4,'2025-10-01','no_show'),(7,5,'2025-06-01','no_show'),(8,7,'2025-03-10','completed'),
 (9,8,'2026-01-05','completed');`,
  ref: `WITH last_visits AS (
  SELECT patient_id, MAX(visit_date) AS last_visit
  FROM visits
  WHERE status = 'completed' AND visit_date <= '2025-12-31'
  GROUP BY patient_id
)
SELECT p.patient_id,
       p.name,
       l.last_visit,
       DATEDIFF('2025-12-31', l.last_visit) AS days_since
FROM patients p
LEFT JOIN last_visits l ON l.patient_id = p.patient_id
WHERE l.last_visit IS NULL OR DATEDIFF('2025-12-31', l.last_visit) > 180
ORDER BY days_since IS NULL DESC, days_since DESC, p.patient_id;`,
  ordered: true,
  hidden: [
    { name: 'Kim\'s last completed visit was in 2024, and their December 2025 visit was a no-show', sql: `INSERT INTO patients VALUES (9,'Kim','Orange'); INSERT INTO visits VALUES (10,9,'2024-08-19','completed'),(11,9,'2025-12-08','no_show');` },
    { name: '1,500 patients and 6,000 visits from mid 2023 to early 2026, including visits exactly 180 and 181 days before the cutoff', build: g => {
      const patients = [], visits = []; let vid = 1000;
      for (let i = 0; i < 1500; i++) {
        const id = 1000 + i; patients.push([id, g.pick(['Ana', 'Ben', 'Cai', 'Dee', 'Eli', 'Fay', 'Gus', 'Hal', 'Ivy', 'Jon', 'Kim', 'Lia', 'Max', 'Nia', 'Oli', 'Pam']), g.pick(['Irvine', 'Tustin', 'Orange', 'Laguna'])]);
        if (g.chance(0.08)) continue;
        for (let k = g.int(1, 7); k > 0; k--) visits.push([vid++, id, g.chance(0.05) ? g.pick(['2025-07-04', '2025-07-03']) : g.date('2023-06-01', '2026-02-28'), g.weighted([['completed', 80], ['no_show', 12], ['cancelled', 8]])]);
      }
      return g.insert('patients', patients) + g.insert('visits', g.shuffle(visits));
    } }
  ],
  muts: [['only completed visits count', "status = 'completed' AND ", ''], ['visits after the cutoff don\'t count', " AND visit_date <= '2025-12-31'", ''], ['more than 180 days (180 exactly is not overdue)', '> 180', '>= 180'], ['the last visit, not the first', 'MAX(visit_date)', 'MIN(visit_date)'], ['patients with no visits are included', 'LEFT JOIN last_visits', 'JOIN last_visits']],
  hints: [
    'Two parts: each patient\'s last qualifying visit, then every patient (including those with none) checked against the 180-day rule.',
    '<code>WITH last_visits AS (SELECT patient_id, MAX(visit_date) AS last_visit FROM visits WHERE … GROUP BY patient_id) SELECT … FROM patients p LEFT JOIN last_visits l … WHERE l.last_visit IS NULL OR DATEDIFF(\'2025-12-31\', l.last_visit) &gt; 180</code>',
    'For the order, sort on whether days_since is NULL first: <code>ORDER BY days_since IS NULL DESC, days_since DESC, p.patient_id</code>. In MySQL, NULLs sort last when descending, so they need their own sort key to come first.'
  ],
  explain: 'Churn lists are anti-joins with a threshold: LEFT JOIN each person to their latest qualifying activity, then keep the NULLs (never active) and the stale ones. Filtering activity inside the CTE (completed, before the cutoff) keeps no-shows and future visits from resetting the clock.'
}
  ]
},
{
  id: 'nulls-antijoins',
  title: 'NULLs and anti-joins',
  blurb: 'The NULL mistakes interviewers look for: not-equal and NOT IN dropping rows, filters in ON vs WHERE, and what COUNT, SUM and AVG skip. Business questions at a clinic, an online store, a SaaS app and a hospital.',
  lesson: {
    intro: `<p>NULL means "no value": unknown, missing, or not applicable. Most wrong answers in interviews come from four rules about it. Learn them once and check each one every time a column can be NULL.</p>
<ol>
  <li><b>Comparisons with NULL are unknown, and WHERE keeps only true.</b> <code>NULL = 1</code>, <code>NULL &lt;&gt; 'cancelled'</code> and <code>NULL IN (…)</code> are all unknown, so the row is dropped. Test for it with <code>IS NULL</code> / <code>IS NOT NULL</code>, never <code>= NULL</code>.</li>
  <li><b>Outer joins create NULLs.</b> A <code>LEFT JOIN</code> keeps unmatched rows by filling the right side with NULLs. A condition on the right table belongs in <code>ON</code>. In <code>WHERE</code> it removes exactly the rows the LEFT JOIN kept.</li>
  <li><b>Aggregates skip NULLs.</b> <code>COUNT(col)</code>, <code>SUM</code>, <code>AVG</code>, <code>MIN</code> and <code>MAX</code> ignore them. Only <code>COUNT(*)</code> counts rows. Over no values at all, <code>SUM</code> and <code>AVG</code> return NULL, not 0.</li>
  <li><b>Decide what NULL means, then say it in SQL.</b> "Unknown" usually means skip it. "None" usually means 0, so write <code>COALESCE(x, 0)</code>. Where you put COALESCE (inside or outside the aggregate) changes the answer.</li>
</ol>
<p>For "rows in A with no match in B", use <code>NOT EXISTS</code> or <code>LEFT JOIN … WHERE b.key IS NULL</code>. Avoid <code>NOT IN (subquery)</code>: one NULL in the subquery makes it return nothing.</p>`,
    setup: `
CREATE TABLE customers (customer_id INTEGER PRIMARY KEY, name TEXT);
CREATE TABLE orders (order_id INTEGER PRIMARY KEY, customer_id INTEGER, status TEXT, amount INTEGER);
INSERT INTO customers VALUES (1,'Ana'),(2,'Ben'),(3,'Cai');
INSERT INTO orders VALUES (1,1,'delivered',40),(2,1,'delivered',25),(3,2,'cancelled',60),(4,NULL,'delivered',30),(5,1,NULL,15);`,
    question: 'For every customer, how many delivered orders did they place, and how much did they spend? Customers with none show 0.',
    sql: `WITH joined AS (
  SELECT c.customer_id, c.name, o.order_id, o.amount
  FROM customers c
  LEFT JOIN orders o ON o.customer_id = c.customer_id
                    AND o.status = 'delivered'
),
totals AS (
  SELECT customer_id, name,
         COUNT(*) AS rows_after_join,
         COUNT(order_id) AS delivered_orders,
         SUM(amount) AS raw_sum
  FROM joined
  GROUP BY customer_id, name
)
SELECT customer_id, name, delivered_orders,
       COALESCE(raw_sum, 0) AS spend
FROM totals
ORDER BY spend DESC, customer_id;`,
    stepNotes: {
      joined: 'Step 1, join: the status test is in ON, so Ben (whose only order was cancelled) and Cai (no orders) stay, with NULLs. Order 4 has customer_id NULL and matches nobody, because NULL = 1 is unknown. Order 5\'s status is NULL, which isn\'t \'delivered\', so it isn\'t joined either.',
      totals: 'Step 2, aggregate: COUNT(*) gives Ben and Cai 1, because the kept row counts. COUNT(order_id) skips the NULL and gives 0. SUM over only NULLs is NULL, not 0.',
      '': 'Step 3, fix the meaning: no orders means 0 spend, so COALESCE after the SUM.'
    },
    outro: `<h3>Traps to check every time</h3>
<ul>
  <li><b>NOT IN with a subquery.</b> If the subquery can return NULL, <code>NOT IN</code> returns no rows at all. Use <code>NOT EXISTS</code>.</li>
  <li><b>Anti-join with a condition.</b> "No sale in Q4" puts the Q4 and status tests inside <code>NOT EXISTS</code>, never in the outer <code>WHERE</code>. Chaining two LEFT JOINs with the tests in the second <code>ON</code> keeps any product that has one line outside Q4.</li>
  <li><b>LEFT JOIN, then WHERE on the right table.</b> This turns it back into an inner join. Move the condition into <code>ON</code>. Adding <code>OR b.id IS NULL</code> isn't a fix: it still drops rows whose matches all failed the condition.</li>
  <li><b>MIN and MAX ignore NULLs.</b> A "last completion date" exists even while some tasks are still open. To check that every row has a value, compare <code>COUNT(col)</code> with <code>COUNT(*)</code>.</li>
  <li><b>NULL in a CASE falls to ELSE.</b> <code>CASE WHEN days &gt; 30 THEN 0 ELSE 1 END</code> gives 1 when days is NULL. Write the condition you want to be true, or give NULL its own branch.</li>
  <li><b>"Changed" needs NULL-safe comparison.</b> <code>a &lt;&gt; b</code> misses NULL→value and value→NULL. Use MySQL's <code>NOT (a &lt;=&gt; b)</code>, or test the NULL cases explicitly.</li>
</ul>`
  },
  checks: [
    { id: 'nl-c1', q: 'Orders have status `\'delivered\'`, `\'cancelled\'`, `NULL`, `\'shipped\'`. How many rows does `WHERE status <> \'cancelled\'` return?',
      choices: ['3', '2', '4', '1'], answer: 1,
      why: '`NULL <> \'cancelled\'` is unknown, not true, so the NULL row is dropped along with the cancelled one. If unknown-status orders should count, write `WHERE status <> \'cancelled\' OR status IS NULL`.' },
    { id: 'nl-c2', q: 'Order 99 has no refunds. What does `SELECT SUM(amount) FROM refunds WHERE order_id = 99` return?',
      choices: ['One row: 0', 'One row: NULL', 'No rows', 'An error'], answer: 1,
      why: 'An aggregate with no GROUP BY always returns one row. Over zero values, SUM (and AVG, MIN, MAX) give NULL. Only COUNT gives 0. Use COALESCE(SUM(amount), 0) when \'none\' should read as 0.' },
    { id: 'nl-c3', q: '`CASE coupon_code WHEN NULL THEN \'none\' ELSE \'used\' END`: what does it give for an order whose coupon_code is NULL?',
      choices: ["'none'", "'used'", 'NULL', 'An error'], answer: 1,
      why: 'A simple CASE compares with `=`, so it tests coupon_code = NULL, which is unknown. No branch matches and the row falls to ELSE. Write `CASE WHEN coupon_code IS NULL THEN \'none\' ELSE \'used\' END`.' },
    { id: 'nl-c4', q: 'Each patient\'s primary care provider in September and December, as (old, new): (10, 10), (10, 30), (NULL, 20), (20, NULL), (NULL, NULL). How many rows does `WHERE old_provider <> new_provider` return?',
      choices: ['3', '1', '4', '2'], answer: 1,
      why: 'Only 10 → 30. NULL → 20 and 20 → NULL are real changes, but comparing with NULL is unknown, so they\'re dropped. Add `OR (old_provider IS NULL AND new_provider IS NOT NULL) OR (old_provider IS NOT NULL AND new_provider IS NULL)`. NULL → NULL is not a change, so `OR old_provider IS NULL` would be too broad. MySQL\'s `NOT (a <=> b)` does the same thing.' }
  ],
  followups: [
    { n: 584, title: 'Find Customer Referee', slug: 'find-customer-referee' },
    { n: 1581, title: 'Customer Who Visited but Did Not Make Any Transactions', slug: 'customer-who-visited-but-did-not-make-any-transactions' },
    { n: 1158, title: 'Market Analysis I', slug: 'market-analysis-i' },
    { n: 1934, title: 'Confirmation Rate', slug: 'confirmation-rate' }
  ],
  problems: [
{
  id: 'not-medicaid', title: 'Patients not on Medicaid', level: 'Easy', type: 'Filtering with NULLs', scenario: 'Healthcare operations · ClinicFlow',
  prompt: `<p>ClinicFlow is mailing a price estimate to every patient who isn't on Medicaid (<code>insurance_plan = 'Medicaid'</code>). Patients with no insurance plan on file (<code>insurance_plan</code> is NULL) are self-pay and get the mailing too.</p><p>Return <code>patient_id</code>, <code>name</code> and <code>coverage</code>: the patient's plan, or <code>'Self-pay'</code> when no plan is on file.</p><p>Order by <code>coverage</code>, then <code>patient_id</code>.</p>`,
  setup: `
CREATE TABLE patients (patient_id INTEGER PRIMARY KEY, name TEXT, clinic TEXT, insurance_plan TEXT);
INSERT INTO patients VALUES (1,'Ana','Irvine','Medicaid'),(2,'Ben','Irvine',NULL),(3,'Cai','Tustin','Blue Shield'),(4,'Dee','Tustin','Aetna'),
 (5,'Eli','Orange',NULL),(6,'Fay','Orange','Medicaid'),(7,'Gus','Irvine','Aetna'),(8,'Hal','Tustin','Medicare');`,
  ref: `SELECT patient_id,
       name,
       COALESCE(insurance_plan, 'Self-pay') AS coverage
FROM patients
WHERE insurance_plan <> 'Medicaid' OR insurance_plan IS NULL
ORDER BY coverage, patient_id;`,
  ordered: true,
  hidden: [
    { name: 'Kim (patient 9) and Lia (patient 10) are on Medicaid; Max (patient 11) has no plan on file', sql: `INSERT INTO patients VALUES (9,'Kim','Irvine','Medicaid'),(10,'Lia','Orange','Medicaid'),(11,'Max','Tustin',NULL);` },
    { name: 'Ivy (patient 12) is on Medicare and Jon (patient 9) has no plan on file', sql: `INSERT INTO patients VALUES (12,'Ivy','Orange','Medicare'),(9,'Jon','Irvine',NULL);` },
    { name: '2,000 patients at 4 clinics; about 1 in 9 has no plan on file and about 1 in 5 is on Medicaid', build: g => {
      const rows = [];
      for (let i = 0; i < 2000; i++) rows.push([1000 + i, g.pick(NAMES_PRACTICE), g.pick(['Irvine', 'Tustin', 'Orange', 'Anaheim']),
        g.weighted([['Medicaid', 22], [null, 11], ['Aetna', 15], ['Blue Shield', 15], ['Medicare', 15], ['Kaiser', 12], ['Cigna', 10]])]);
      return g.insert('patients', g.shuffle(rows));
    } }
  ],
  muts: [['self-pay patients are included', ' OR insurance_plan IS NULL', ''], ['Medicaid patients are left out', "WHERE insurance_plan <> 'Medicaid' OR insurance_plan IS NULL", 'WHERE 1 = 1'], ["no plan on file shows as 'Self-pay'", "COALESCE(insurance_plan, 'Self-pay')", 'insurance_plan']],
  hints: [
    'Two jobs: keep everyone except Medicaid patients (self-pay included), then turn a missing plan into the label \'Self-pay\'. Check what <code>insurance_plan &lt;&gt; \'Medicaid\'</code> gives for Ben.',
    '<code>SELECT patient_id, name, COALESCE(___, \'Self-pay\') AS coverage FROM patients WHERE ___ ORDER BY coverage, patient_id</code>',
    '<code>WHERE insurance_plan &lt;&gt; \'Medicaid\' OR insurance_plan IS NULL</code>, because <code>NULL &lt;&gt; \'Medicaid\'</code> is unknown and would drop Ben and Eli. Order by the <code>coverage</code> alias, not the raw column, so the self-pay patients sort as \'Self-pay\'.'
  ],
  explain: 'Not-equal is never true for NULL, so "everyone except X" needs an explicit OR col IS NULL. COALESCE then says what the missing value means. Order by the cleaned column, not the raw one, or the self-pay patients jump to the top.'
},
{
  id: 'visits-per-provider', title: 'Completed visits per provider (write the join step)', level: 'Easy', type: 'Counting with zeros', scenario: 'Healthcare operations · ClinicFlow',
  prompt: `<p>ClinicFlow's monthly scorecard shows how many visits each provider completed. Each appointment's <code>status</code> is <code>'completed'</code>, <code>'no_show'</code> or <code>'cancelled'</code>, or NULL if it hasn't been charted yet. Some appointments have no provider assigned (<code>provider_id</code> NULL).</p><p>For December 2025, return every provider's <code>provider_id</code>, <code>name</code> and <code>completed_visits</code>: their completed appointments whose <code>appt_time</code> falls in December 2025. Providers with none show 0.</p><p>Order by <code>completed_visits</code> descending, then <code>provider_id</code>.</p><p>The last step is written for you. <b>Write the <code>joined</code> step.</b></p>`,
  setup: `
CREATE TABLE providers (provider_id INTEGER PRIMARY KEY, name TEXT, clinic TEXT);
CREATE TABLE appointments (appt_id INTEGER PRIMARY KEY, provider_id INTEGER, appt_time TEXT, status TEXT);
INSERT INTO providers VALUES (1,'Dr. Patel','Irvine'),(2,'Dr. Kim','Irvine'),(3,'Dr. Ruiz','Tustin'),(4,'Dr. Shah','Tustin'),(5,'Dr. Cole','Orange');
INSERT INTO appointments VALUES
 (1,1,'2025-12-02 09:00:00','completed'),(2,1,'2025-12-09 10:30:00','completed'),(3,1,'2025-12-15 14:00:00','no_show'),
 (4,2,'2025-11-20 11:00:00','completed'),(5,2,'2025-12-03 08:30:00','completed'),
 (6,3,'2025-12-04 13:00:00','no_show'),(7,3,'2025-12-18 15:30:00','cancelled'),(8,3,'2025-11-28 09:00:00','completed'),
 (9,4,'2025-12-01 08:00:00','completed'),(10,4,'2025-12-22 16:00:00','completed'),(11,4,'2025-12-23 09:15:00','completed'),
 (12,NULL,'2025-12-05 10:00:00','completed'),(13,1,'2025-12-29 11:00:00',NULL);`,
  starter: `WITH joined AS (
  -- Your step: every provider, with their completed December 2025 visits.
  SELECT p.provider_id, p.name, a.appt_id
  FROM providers p
  LEFT JOIN appointments a ON a.provider_id = p.provider_id
)
SELECT provider_id, name, COUNT(appt_id) AS completed_visits
FROM joined
GROUP BY provider_id, name
ORDER BY completed_visits DESC, provider_id;`,
  ref: `WITH joined AS (
  SELECT p.provider_id, p.name, a.appt_id
  FROM providers p
  LEFT JOIN appointments a ON a.provider_id = p.provider_id
                          AND a.status = 'completed'
                          AND a.appt_time >= '2025-12-01' AND a.appt_time < '2026-01-01'
)
SELECT provider_id, name, COUNT(appt_id) AS completed_visits
FROM joined
GROUP BY provider_id, name
ORDER BY completed_visits DESC, provider_id;`,
  ordered: true,
  hidden: [
    { name: 'Dr. Cole\'s (provider 5) only completed December visit is on 2025-12-31 at 16:30', sql: `INSERT INTO appointments VALUES (14,5,'2025-12-31 16:30:00','completed');` },
    { name: 'Dr. Kim (provider 2) has a completed visit on 2026-01-02, which is January', sql: `INSERT INTO appointments VALUES (14,2,'2026-01-02 09:00:00','completed');` },
    { name: '60 providers and 5,000 appointments from October 2025 to January 2026; some providers have none in December', build: g => {
      const surnames = ['Patel', 'Kim', 'Ruiz', 'Shah', 'Cole', 'Nguyen', 'Okafor', 'Chen', 'Lopez', 'Singh', 'Garcia', 'Brooks'], provs = [], appts = [];
      for (let i = 0; i < 60; i++) provs.push([1000 + i, 'Dr. ' + g.pick(surnames), g.pick(['Irvine', 'Tustin', 'Orange', 'Anaheim'])]);
      const busy = provs.filter(() => g.chance(0.85)).map(p => p[0]);
      const edges = ['2025-12-31 17:45:00', '2025-12-01 07:30:00', '2025-11-30 18:00:00', '2026-01-01 08:00:00'];
      for (let i = 0; i < 5000; i++) appts.push([1000 + i, g.chance(0.02) ? null : g.pick(busy),
        g.chance(0.04) ? g.pick(edges) : g.date('2025-10-01', '2026-01-31') + ' ' + g.time(7, 18),
        g.weighted([['completed', 68], ['no_show', 12], ['cancelled', 17], [null, 3]])]);
      return g.insert('providers', provs) + g.insert('appointments', g.shuffle(appts));
    } }
  ],
  muts: [['providers with no completed December visits show 0', 'LEFT JOIN', 'JOIN'], ['only completed visits count', "a.status = 'completed'", '1 = 1'], ['only December 2025 (from December 1)', "a.appt_time >= '2025-12-01' AND ", ''], ['only December 2025 (through December 31)', " AND a.appt_time < '2026-01-01'", ''], ['December 31 counts all day', "a.appt_time < '2026-01-01'", "a.appt_time <= '2025-12-31'"]],
  hints: [
    'Every provider must appear, so start from providers and LEFT JOIN appointments. Which conditions decide whether an appointment counts, and where do they go?',
    'Extend the ON clause: <code>LEFT JOIN appointments a ON a.provider_id = p.provider_id AND a.status = ___ AND a.appt_time ___</code>.',
    '<code>… AND a.status = \'completed\' AND a.appt_time &gt;= \'2025-12-01\' AND a.appt_time &lt; \'2026-01-01\'</code>. In WHERE, these tests would remove Dr. Ruiz and Dr. Cole, and adding <code>OR a.appt_id IS NULL</code> brings back only Dr. Cole. <code>BETWEEN … AND \'2025-12-31\'</code> would miss visits later on December 31.'
  ],
  explain: 'Conditions on the right table of a LEFT JOIN go in ON: an appointment that fails them simply doesn\'t match, and the provider stays with a NULL that COUNT(appt_id) turns into 0. Patching WHERE with OR a.appt_id IS NULL only rescues providers with no appointments at all, not those whose appointments all failed the test. A half-open range (on or after the first day, before next month\'s first day) is the safe way to filter timestamps by month.'
},
{
  id: 'unsold-q4', title: 'Products with no sales last quarter', level: 'Medium', type: 'Anti-join', scenario: 'E-commerce · Brightcart',
  prompt: `<p>Brightcart wants to clear out products that didn't sell last quarter. An order's <code>status</code> is <code>'delivered'</code>, <code>'shipped'</code> or <code>'cancelled'</code> (never NULL). A product sold in Q4 2025 if it appears on at least one order placed between 2025-10-01 and 2025-12-31 (inclusive) that wasn't cancelled. Some order lines, such as gift cards and gift wrap, have no <code>product_id</code>.</p><p>Return <code>product_id</code>, <code>name</code> and <code>category</code> for every product with no Q4 2025 sales, including products that have never sold.</p><p>Order by <code>category</code>, then <code>product_id</code>.</p>`,
  setup: `
CREATE TABLE products (product_id INTEGER PRIMARY KEY, name TEXT, category TEXT);
CREATE TABLE orders (order_id INTEGER PRIMARY KEY, customer_id INTEGER, order_date TEXT, status TEXT);
CREATE TABLE order_items (item_id INTEGER PRIMARY KEY, order_id INTEGER, product_id INTEGER, qty INTEGER);
INSERT INTO products VALUES (1,'Mug','Home'),(2,'Tee','Apparel'),(3,'Lamp','Home'),(4,'Cap','Apparel'),(5,'Rug','Home'),(6,'Sock','Apparel'),(7,'Vase','Home');
INSERT INTO orders VALUES (1,11,'2025-10-04','delivered'),(2,12,'2025-11-15','delivered'),(3,13,'2025-12-20','cancelled'),
 (4,14,'2025-08-09','delivered'),(5,15,'2025-12-02','shipped'),(6,16,'2025-07-21','delivered');
INSERT INTO order_items VALUES (1,1,1,2),(2,1,2,1),(3,2,1,1),(4,3,3,4),(5,4,4,1),(6,4,2,2),(7,5,6,1),(8,6,6,3);`,
  ref: `SELECT p.product_id, p.name, p.category
FROM products p
WHERE NOT EXISTS (
  SELECT 1
  FROM order_items oi
  JOIN orders o ON o.order_id = oi.order_id
  WHERE oi.product_id = p.product_id
    AND o.status <> 'cancelled'
    AND o.order_date >= '2025-10-01' AND o.order_date < '2026-01-01'
)
ORDER BY p.category, p.product_id;`,
  ordered: true,
  hidden: [
    { name: 'Order 7 on 2025-11-03 has a gift-card line with no product_id (NULL)', sql: `INSERT INTO orders VALUES (7,17,'2025-11-03','delivered'); INSERT INTO order_items VALUES (9,7,NULL,1),(10,7,2,1);` },
    { name: 'Rug\'s (product 5) only sale is on 2025-10-01, the first day of the quarter', sql: `INSERT INTO orders VALUES (7,17,'2025-10-01','delivered'); INSERT INTO order_items VALUES (9,7,5,1);` },
    { name: 'Vase\'s (product 7) only sale is on 2025-12-31, the last day of the quarter', sql: `INSERT INTO orders VALUES (7,17,'2025-12-31','shipped'); INSERT INTO order_items VALUES (9,7,7,1);` },
    { name: 'Lamp\'s (product 3) next sale is on 2026-01-02, after the quarter', sql: `INSERT INTO orders VALUES (7,17,'2026-01-02','delivered'); INSERT INTO order_items VALUES (9,7,3,2);` },
    { name: '400 products, 3,000 orders and about 7,500 order lines from June 2025 to February 2026, with gift-card lines that have no product', build: g => {
      const products = [], orders = [], items = [];
      for (let i = 0; i < 400; i++) products.push([1000 + i, g.pick(WORDS) + ' ' + g.int(1, 99), g.pick(['Home', 'Apparel', 'Kitchen', 'Outdoor', 'Toys'])]);
      const popular = products.filter(() => g.chance(0.7)).map(p => p[0]), rare = products.map(p => p[0]).filter(id => !popular.includes(id));
      let item = 1000;
      for (let i = 0; i < 3000; i++) {
        const oid = 1000 + i;
        orders.push([oid, g.int(1, 900), g.chance(0.05) ? g.pick(['2025-09-30', '2025-10-01', '2025-12-31', '2026-01-01']) : g.date('2025-06-01', '2026-02-28'),
          g.weighted([['delivered', 75], ['shipped', 12], ['cancelled', 13]])]);
        for (let k = g.int(1, 4); k > 0; k--) items.push([item++, oid, g.chance(0.06) ? null : g.chance(0.03) ? g.pick(rare) : g.pick(popular), g.int(1, 3)]);
      }
      return g.insert('products', products) + g.insert('orders', g.shuffle(orders)) + g.insert('order_items', g.shuffle(items));
    } }
  ],
  muts: [['cancelled orders are not sales', "o.status <> 'cancelled'", '1 = 1'], ['only Q4 2025 (from October 1)', "o.order_date >= '2025-10-01' AND ", ''], ['only Q4 2025 (through December 31)', " AND o.order_date < '2026-01-01'", ''], ['October 1 is in the quarter', ">= '2025-10-01'", "> '2025-10-01'"], ['December 31 is in the quarter', "< '2026-01-01'", "< '2025-12-31'"]],
  hints: [
    'This is "products with no matching sale", where a matching sale has three conditions: same product, not cancelled, in Q4. All three belong inside the anti-join.',
    '<code>SELECT … FROM products p WHERE NOT EXISTS (SELECT 1 FROM order_items oi JOIN orders o ON … WHERE oi.product_id = p.product_id AND ___ AND ___) ORDER BY …</code>',
    '<code>… AND o.status &lt;&gt; \'cancelled\' AND o.order_date &gt;= \'2025-10-01\' AND o.order_date &lt; \'2026-01-01\'</code>, all inside NOT EXISTS. Avoid <code>product_id NOT IN (SELECT oi.product_id …)</code>: the gift-card lines have product_id NULL, and one NULL in the list makes NOT IN return nothing. NOT EXISTS isn\'t affected.'
  ],
  explain: 'An anti-join with a condition: NOT EXISTS checks for "a sale of this product, not cancelled, in the quarter", so everything that defines a sale lives inside it. NOT IN fails on NULL product ids. A chained LEFT JOIN with the quarter in the second ON keeps a product whenever any of its lines falls outside Q4.'
},
{
  id: 'finished-projects', title: 'Projects with every task done', level: 'Medium', type: 'Aggregates and NULLs', scenario: 'SaaS · TaskPilot',
  prompt: `<p>In TaskPilot, a task's <code>completed_on</code> is NULL until it's done. A project is <em>finished</em> when it has at least one task and every one of its tasks has a <code>completed_on</code>.</p><p>For each finished project, return <code>project_id</code>, <code>name</code>, <code>tasks</code> (its number of tasks), <code>finished_on</code> (the date its last task was completed) and <code>days_to_finish</code> (days from its earliest <code>created_on</code> to <code>finished_on</code>).</p><p>Order by <code>finished_on</code> descending, then <code>project_id</code>.</p>`,
  setup: `
CREATE TABLE projects (project_id INTEGER PRIMARY KEY, name TEXT, workspace_id INTEGER);
CREATE TABLE tasks (task_id INTEGER PRIMARY KEY, project_id INTEGER, created_on TEXT, completed_on TEXT);
INSERT INTO projects VALUES (1,'Website refresh',7),(2,'Q3 launch',7),(3,'Hiring plan',8),(4,'Website refresh',9),(5,'Office move',8),(6,'Budget review',9);
INSERT INTO tasks VALUES
 (1,1,'2025-03-01','2025-03-05'),(2,1,'2025-03-02','2025-03-20'),(3,1,'2025-03-04','2025-03-11'),
 (4,2,'2025-03-03','2025-03-30'),(5,2,'2025-03-03',NULL),
 (6,3,'2025-02-10','2025-02-12'),(7,3,'2025-02-11','2025-03-20'),
 (8,4,'2025-01-15','2025-02-01'),
 (9,6,'2025-03-10',NULL),(10,6,'2025-03-12',NULL);`,
  ref: `SELECT p.project_id,
       p.name,
       COUNT(*) AS tasks,
       MAX(t.completed_on) AS finished_on,
       DATEDIFF(MAX(t.completed_on), MIN(t.created_on)) AS days_to_finish
FROM projects p
JOIN tasks t ON t.project_id = p.project_id
GROUP BY p.project_id, p.name
HAVING COUNT(t.completed_on) = COUNT(*)
ORDER BY finished_on DESC, p.project_id;`,
  ordered: true,
  hidden: [
    { name: 'Project 2\'s open task is completed on 2025-03-25, so Q3 launch is now finished on 2025-03-30', sql: `UPDATE tasks SET completed_on = '2025-03-25' WHERE task_id = 5;` },
    { name: 'Office move (project 5) gets one task that is still open', sql: `INSERT INTO tasks VALUES (11,5,'2025-04-01',NULL);` },
    { name: 'Budget review (project 6) gets a third task, completed on 2025-04-02, while the other two stay open', sql: `INSERT INTO tasks VALUES (11,6,'2025-03-15','2025-04-02');` },
    { name: '400 projects and 5,000 tasks in 2025; about 1 task in 6 still open, and some projects have no tasks', build: g => {
      const names = ['Website refresh', 'Q3 launch', 'Hiring plan', 'Office move', 'Budget review', 'Onboarding', 'Data migration', 'Brand audit', 'Pricing test', 'Vendor review'];
      const projects = [], tasks = [];
      for (let i = 0; i < 400; i++) projects.push([1000 + i, g.pick(names), g.int(1, 40)]);
      const withTasks = projects.filter(() => g.chance(0.93)), openRate = new Map(withTasks.map(p => [p[0], g.chance(0.5) ? 0 : 0.3]));
      for (let i = 0; i < 5000; i++) {
        const p = g.pick(withTasks)[0], c = g.date('2025-01-01', '2025-10-31');
        tasks.push([1000 + i, p, c, g.chance(openRate.get(p)) ? null : g.addDays(c, g.int(0, 45))]);
      }
      return g.insert('projects', projects) + g.insert('tasks', g.shuffle(tasks));
    } }
  ],
  muts: [['only projects where every task is completed', '\nHAVING COUNT(t.completed_on) = COUNT(*)', ''], ['finished on the last completion, not the first', 'MAX(t.completed_on)', 'MIN(t.completed_on)'], ['measured from the first task created', 'MIN(t.created_on)', 'MAX(t.created_on)'], ['one row per project, not per name', 'GROUP BY p.project_id, p.name', 'GROUP BY p.name']],
  hints: [
    'Group tasks by project. Then look at Q3 launch: what does <code>MAX(completed_on)</code> return when one of its two tasks is still NULL?',
    '<code>… GROUP BY p.project_id, p.name HAVING ___ = ___</code>. Compare two counts that differ exactly when a task is open.',
    '<code>HAVING COUNT(t.completed_on) = COUNT(*)</code>. COUNT(col) skips the NULLs, so the counts match only when nothing is open. An inner join already leaves out projects with no tasks.'
  ],
  explain: 'MIN and MAX quietly skip NULLs, so a "last completion date" exists even while work is still open. To check that every row has a value, compare COUNT(col) with COUNT(*), or test that no row IS NULL (NOT EXISTS, or SUM(CASE WHEN col IS NULL THEN 1 ELSE 0 END) = 0).'
},
{
  id: 'wait-bands', title: 'Urgent-care wait times, including walkouts', level: 'Medium', type: 'Buckets with NULLs', scenario: 'Healthcare operations · ClinicFlow',
  prompt: `<p>ClinicFlow's urgent-care clinics record, for each visit, <code>wait_minutes</code>: the minutes from check-in to first being seen by a provider. It is NULL when the patient left without being seen.</p><p>For visits that arrived in Q2 2025 (April to June, by <code>arrived_at</code>), put each visit in a <code>wait_band</code>: <code>'0-15 min'</code>, <code>'16-30 min'</code>, <code>'31-60 min'</code> or <code>'Over 60 min'</code>, or <code>'Left without being seen'</code> when the patient was never seen.</p><p>For each clinic and band that has visits, return <code>clinic</code>, <code>wait_band</code>, <code>visits</code> and <code>pct_of_clinic</code>: the band's visits as a percentage of all the clinic's Q2 visits (walkouts included), rounded to 1 decimal.</p><p>Order by <code>clinic</code>, then by band from shortest wait to longest, with <code>'Left without being seen'</code> last.</p>`,
  setup: `
CREATE TABLE ed_visits (visit_id INTEGER PRIMARY KEY, clinic TEXT, arrived_at TEXT, wait_minutes INTEGER);
INSERT INTO ed_visits VALUES
 (1,'Irvine','2025-04-02 08:10:00',12),(2,'Irvine','2025-04-15 19:45:00',15),(3,'Irvine','2025-05-03 11:20:00',16),(4,'Irvine','2025-05-19 22:05:00',45),
 (5,'Irvine','2025-06-07 14:30:00',61),(6,'Irvine','2025-06-11 20:15:00',NULL),(7,'Irvine','2025-06-28 23:10:00',NULL),(8,'Irvine','2025-03-31 22:10:00',NULL),
 (9,'Tustin','2025-04-04 09:00:00',0),(10,'Tustin','2025-04-09 10:30:00',8),(11,'Tustin','2025-04-21 17:40:00',30),(12,'Tustin','2025-05-02 08:15:00',31),
 (13,'Tustin','2025-05-14 12:00:00',60),(14,'Tustin','2025-05-30 18:20:00',95),(15,'Tustin','2025-06-16 21:00:00',120),(16,'Tustin','2025-06-30 16:45:00',NULL),
 (17,'Tustin','2025-07-01 00:20:00',20);`,
  ref: `WITH banded AS (
  SELECT clinic,
         CASE WHEN wait_minutes IS NULL THEN 'Left without being seen'
              WHEN wait_minutes <= 15 THEN '0-15 min'
              WHEN wait_minutes <= 30 THEN '16-30 min'
              WHEN wait_minutes <= 60 THEN '31-60 min'
              ELSE 'Over 60 min' END AS wait_band
  FROM ed_visits
  WHERE arrived_at >= '2025-04-01' AND arrived_at < '2025-07-01'
),
counts AS (
  SELECT clinic, wait_band, COUNT(*) AS visits
  FROM banded
  GROUP BY clinic, wait_band
)
SELECT clinic,
       wait_band,
       visits,
       ROUND(100.0 * visits / SUM(visits) OVER (PARTITION BY clinic), 1) AS pct_of_clinic
FROM counts
ORDER BY clinic, CASE wait_band WHEN '0-15 min' THEN 1 WHEN '16-30 min' THEN 2 WHEN '31-60 min' THEN 3 WHEN 'Over 60 min' THEN 4 ELSE 5 END;`,
  ordered: true,
  hidden: [
    { name: 'A walk-in at Irvine on 2025-06-30 at 23:45 waited 20 minutes', sql: `INSERT INTO ed_visits VALUES (18,'Irvine','2025-06-30 23:45:00',20);` },
    { name: 'Laguna opened in June 2025 and all 3 of its patients left without being seen', sql: `INSERT INTO ed_visits VALUES (18,'Laguna','2025-06-20 10:00:00',NULL),(19,'Laguna','2025-06-21 11:00:00',NULL),(20,'Laguna','2025-06-22 12:00:00',NULL);` },
    { name: '6,000 visits at 8 clinics from mid March to mid July 2025, about 7% left without being seen', build: g => {
      const clinics = ['Anaheim', 'Brea', 'Costa Mesa', 'Fullerton', 'Garden Grove', 'Laguna', 'Newport', 'Santa Ana'], rows = [];
      const rates = g.shuffle([3, 4, 5, 6, 8, 9, 10, 11]), walkout = Object.fromEntries(clinics.map((c, k) => [c, rates[k] / 100]));
      for (let i = 0; i < 6000; i++) {
        const c = g.pick(clinics), w = g.chance(walkout[c]) ? null : g.chance(0.06) ? g.pick([0, 15, 16, 30, 31, 60, 61]) : g.weighted([[g.int(0, 15), 40], [g.int(16, 30), 25], [g.int(31, 60), 20], [g.int(61, 240), 15]]);
        rows.push([1000 + i, c, `${g.chance(0.03) ? g.pick(['2025-03-31', '2025-04-01', '2025-06-30', '2025-07-01']) : g.date('2025-03-15', '2025-07-15')} ${g.time()}`, w]);
      }
      return g.insert('ed_visits', rows);
    } }
  ],
  muts: [['patients who left without being seen get their own band', "WHEN wait_minutes IS NULL THEN 'Left without being seen'\n              ", ''],
    ['15 minutes is 0-15', 'wait_minutes <= 15', 'wait_minutes < 15'], ['16 minutes is 16-30', 'wait_minutes <= 15', 'wait_minutes <= 16'],
    ['30 minutes is 16-30', 'wait_minutes <= 30', 'wait_minutes < 30'], ['31 minutes is 31-60', 'wait_minutes <= 30', 'wait_minutes <= 31'],
    ['60 minutes is 31-60', 'wait_minutes <= 60', 'wait_minutes < 60'], ['61 minutes is over 60', 'wait_minutes <= 60', 'wait_minutes <= 61'],
    ['share of the clinic\'s own visits', 'SUM(visits) OVER (PARTITION BY clinic)', 'SUM(visits) OVER ()'],
    ['only Q2 (from April 1)', "arrived_at >= '2025-04-01' AND ", ''], ['only Q2 (through June 30)', " AND arrived_at < '2025-07-01'", '']],
  hints: [
    'Build the band with CASE, then count per clinic and band, then divide by the clinic\'s total. What does <code>wait_minutes &lt;= 15</code> give when the patient was never seen, and which branch catches it?',
    '<code>CASE WHEN wait_minutes IS NULL THEN \'Left without being seen\' WHEN … &lt;= 15 THEN \'0-15 min\' … ELSE \'Over 60 min\' END</code>, then <code>COUNT(*)</code> per clinic and band, and the share with <code>SUM(visits) OVER (PARTITION BY clinic)</code>.',
    'Give NULL its own branch (first is clearest); without one, NULLs fall through to ELSE. Sort the bands with <code>ORDER BY clinic, CASE wait_band WHEN \'0-15 min\' THEN 1 … ELSE 5 END</code>, because alphabetical order puts \'Left…\' before \'Over…\'.'
  ],
  explain: 'CASE takes the first WHEN that is true, and a comparison with NULL is never true, so NULLs land in ELSE unless a branch tests IS NULL. Decide explicitly where a missing value goes: here, a band of its own that still counts in the clinic\'s total.'
},
{
  id: 'revenue-per-customer', title: 'Revenue per customer vs per buyer', level: 'Medium', type: 'Averages with NULLs', scenario: 'E-commerce · Brightcart',
  prompt: `<p>Brightcart compares acquisition channels on two numbers: revenue per customer (every customer the channel brought in) and revenue per buyer (only customers who ordered). A customer's revenue is the sum of their orders placed in 2025.</p><p>For each <code>channel</code>, return <code>channel</code>, <code>customers</code> (all customers from that channel), <code>buyers</code> (those with at least one 2025 order), <code>revenue_per_customer</code> (average 2025 revenue over all customers, counting customers with no 2025 orders as 0) and <code>revenue_per_buyer</code> (average over buyers only; NULL if the channel has no buyers). Round both averages to 2 decimals. Customers with no recorded channel are reported as <code>'unknown'</code>. Orders from accounts that aren't in <code>customers</code> are ignored.</p><p>Order by <code>revenue_per_customer</code> descending, then <code>channel</code>.</p>`,
  setup: `
CREATE TABLE customers (customer_id INTEGER PRIMARY KEY, name TEXT, channel TEXT);
CREATE TABLE orders (order_id INTEGER PRIMARY KEY, customer_id INTEGER, order_date TEXT, amount INTEGER);
INSERT INTO customers VALUES (1,'Ana','ads'),(2,'Ben','ads'),(3,'Cai','ads'),(4,'Dee','organic'),(5,'Eli','organic'),(6,'Fay',NULL),(7,'Gus',NULL),(8,'Hal','referral');
INSERT INTO orders VALUES (1,1,'2025-02-03',40),(2,1,'2025-05-19',60),(3,2,'2025-03-08',55),(4,3,'2024-12-30',90),
 (5,4,'2025-06-11',35),(6,5,'2025-07-01',20),(7,5,'2025-08-15',25),(8,6,'2025-09-09',70),(9,8,'2025-04-04',15),(10,8,'2025-10-10',18);`,
  ref: `WITH spend AS (
  SELECT customer_id, SUM(amount) AS total
  FROM orders
  WHERE order_date >= '2025-01-01' AND order_date < '2026-01-01'
  GROUP BY customer_id
),
per_customer AS (
  SELECT COALESCE(c.channel, 'unknown') AS channel, s.total
  FROM customers c
  LEFT JOIN spend s ON s.customer_id = c.customer_id
)
SELECT channel,
       COUNT(*) AS customers,
       COUNT(total) AS buyers,
       ROUND(AVG(COALESCE(total, 0)), 2) AS revenue_per_customer,
       ROUND(AVG(total), 2) AS revenue_per_buyer
FROM per_customer
GROUP BY channel
ORDER BY revenue_per_customer DESC, channel;`,
  ordered: true,
  hidden: [
    { name: 'Two new channels, podcast and tv, each bring 2 customers who haven\'t ordered', sql: `INSERT INTO customers VALUES (9,'Ivy','tv'),(10,'Jon','podcast'),(11,'Kim','tv'),(12,'Lia','podcast');` },
    { name: 'Orders 11 and 12 belong to customer 99, who is not in customers', sql: `INSERT INTO orders VALUES (11,99,'2025-03-01',500),(12,99,'2025-04-01',700);` },
    { name: 'Dee (customer 4) orders 300 on 2026-01-02, which is not 2025', sql: `INSERT INTO orders VALUES (11,4,'2026-01-02',300);` },
    { name: '1,200 customers in 6 channels (some with no channel) and 4,000 orders from mid 2024 to early 2026', build: g => {
      const customers = [], orders = [];
      for (let i = 0; i < 1200; i++) customers.push([1000 + i, g.pick(NAMES_PRACTICE), g.chance(0.08) ? null : g.pick(['ads', 'organic', 'referral', 'email', 'affiliate', 'social'])]);
      const buyers = customers.filter(() => g.chance(0.65)).map(c => c[0]);
      for (let i = 0; i < 4000; i++) orders.push([1000 + i, g.chance(0.01) ? 9000 + g.int(1, 20) : g.pick(buyers),
        g.chance(0.04) ? g.pick(['2024-12-31', '2025-01-01', '2025-12-31', '2026-01-01']) : g.date('2024-06-01', '2026-02-28'), g.int(5, 400)]);
      return g.insert('customers', g.shuffle(customers)) + g.insert('orders', g.shuffle(orders));
    } }
  ],
  muts: [['customers with no 2025 orders count as 0', 'AVG(COALESCE(total, 0))', 'AVG(total)'], ['revenue per buyer leaves out non-buyers', 'ROUND(AVG(total), 2)', 'ROUND(AVG(COALESCE(total, 0)), 2)'], ['buyers are customers with a 2025 order', 'COUNT(total)', 'COUNT(*)'], ['only 2025 orders (from January 1)', "order_date >= '2025-01-01' AND ", ''], ['only 2025 orders (through December 31)', " AND order_date < '2026-01-01'", ''], ["customers with no channel are grouped as 'unknown'", "COALESCE(c.channel, 'unknown')", 'c.channel'], ['every customer counts, not just buyers', 'LEFT JOIN spend', 'JOIN spend']],
  hints: [
    'Out of whom? First get one row per customer with their 2025 total (NULL if they didn\'t order), then aggregate per channel. The two averages use different denominators.',
    '<code>WITH spend AS (… GROUP BY customer_id), per_customer AS (SELECT COALESCE(c.channel, \'unknown\') AS channel, s.total FROM customers c LEFT JOIN spend s …) SELECT channel, COUNT(*), COUNT(total), …</code>',
    '<code>AVG(total)</code> skips the NULLs, so it is revenue per buyer. <code>AVG(COALESCE(total, 0))</code> counts non-buyers as 0, so it is revenue per customer. <code>COALESCE(AVG(total), 0)</code> is not the same thing: it only fixes a channel with no buyers at all.'
  ],
  explain: 'AVG ignores NULLs, so where COALESCE goes decides the denominator: inside the AVG, non-buyers count as 0; without it, they\'re skipped. COUNT(*) vs COUNT(total) is the same choice for counts. GROUP BY puts all NULL channels in one group, and COALESCE gives it a name.'
},
{
  id: 'net-revenue', title: 'Net revenue after refunds', level: 'Medium', type: 'Sums with NULLs', scenario: 'E-commerce · Brightcart',
  prompt: `<p>Brightcart reports revenue net of refunds. An order can be refunded in several parts, and a refund can be issued after the month (or year) the order was placed. Refunds count toward the month of the <em>original order</em>.</p><p>For each month of 2025 with at least one order, return <code>month</code> (<code>'YYYY-MM'</code>), <code>gross_revenue</code> (sum of order amounts), <code>refunded</code> (sum of refunds on those orders; 0 if none), <code>net_revenue</code> (gross minus refunded) and <code>refund_pct</code>: refunded as a percentage of gross, rounded to 1 decimal. Refunds for orders that aren't in <code>orders</code> are ignored.</p><p>Order by <code>month</code>.</p>`,
  setup: `
CREATE TABLE orders (order_id INTEGER PRIMARY KEY, customer_id INTEGER, order_date TEXT, amount INTEGER);
CREATE TABLE refunds (refund_id INTEGER PRIMARY KEY, order_id INTEGER, refund_date TEXT, amount INTEGER);
INSERT INTO orders VALUES (1,11,'2025-01-05',120),(2,12,'2025-01-18',85),(3,13,'2025-01-29',200),(4,11,'2025-02-07',60),(5,14,'2025-02-21',90),
 (6,15,'2025-03-03',150),(7,16,'2025-03-14',45),(8,12,'2024-12-28',70);
INSERT INTO refunds VALUES (1,3,'2025-02-02',50),(2,3,'2025-02-10',30),(3,5,'2025-02-25',90),(4,8,'2025-01-04',70);`,
  ref: `WITH refund_totals AS (
  SELECT order_id, SUM(amount) AS refunded
  FROM refunds
  GROUP BY order_id
),
monthly AS (
  SELECT DATE_FORMAT(o.order_date, '%Y-%m') AS month,
         SUM(o.amount) AS gross_revenue,
         COALESCE(SUM(r.refunded), 0) AS refunded
  FROM orders o
  LEFT JOIN refund_totals r ON r.order_id = o.order_id
  WHERE o.order_date >= '2025-01-01' AND o.order_date < '2026-01-01'
  GROUP BY month
)
SELECT month,
       gross_revenue,
       refunded,
       gross_revenue - refunded AS net_revenue,
       ROUND(100.0 * refunded / gross_revenue, 1) AS refund_pct
FROM monthly
ORDER BY month;`,
  ordered: true,
  hidden: [
    { name: 'Order 9 is placed on 2025-12-31 and refunded on 2026-01-05: the refund belongs to December', sql: `INSERT INTO orders VALUES (9,17,'2025-12-31',80); INSERT INTO refunds VALUES (5,9,'2026-01-05',20);` },
    { name: 'A refund for order 999, which is not in orders', sql: `INSERT INTO refunds VALUES (5,999,'2025-03-20',40);` },
    { name: 'Order 9 is placed on 2026-01-02, after 2025', sql: `INSERT INTO orders VALUES (9,17,'2026-01-02',80);` },
    { name: '6,000 orders and about 1,100 refunds (some in two or three parts) from December 2024 to January 2026', build: g => {
      const orders = [], refunds = []; let rid = 1000;
      for (let i = 0; i < 6000; i++) {
        const oid = 1000 + i, d = g.chance(0.03) ? g.pick(['2024-12-31', '2025-01-01', '2025-12-31', '2026-01-01']) : g.date('2024-12-01', '2026-01-31'), amt = g.int(10, 500);
        orders.push([oid, g.int(1, 2000), d, amt]);
        if (g.chance(0.13)) { let left = amt; for (let k = g.weighted([[1, 70], [2, 22], [3, 8]]); k > 0 && left > 0; k--) { const a = g.int(1, left); left -= a; refunds.push([rid++, oid, g.addDays(d, g.int(0, 45)), a]); } }
      }
      for (let k = 0; k < 20; k++) refunds.push([rid++, 90000 + k, g.date('2025-01-01', '2025-12-31'), g.int(5, 200)]);
      return g.insert('orders', g.shuffle(orders)) + g.insert('refunds', g.shuffle(refunds));
    } }
  ],
  muts: [['a month with no refunds shows 0, not NULL', 'COALESCE(SUM(r.refunded), 0)', 'SUM(r.refunded)'], ['refunds are totaled per order before the join', 'SELECT order_id, SUM(amount) AS refunded\n  FROM refunds\n  GROUP BY order_id', 'SELECT order_id, amount AS refunded\n  FROM refunds'], ['orders with no refunds still count', 'LEFT JOIN refund_totals', 'JOIN refund_totals'], ['only orders placed in 2025 (from January 1)', "o.order_date >= '2025-01-01' AND ", ''], ['only orders placed in 2025 (through December 31)', " AND o.order_date < '2026-01-01'", '']],
  hints: [
    'Order 3 has two refunds. Joining raw refunds to orders would count order 3\'s amount twice. Total the refunds per order first, then attach them to orders.',
    '<code>WITH refund_totals AS (SELECT order_id, SUM(amount) AS refunded FROM refunds GROUP BY order_id), monthly AS (SELECT DATE_FORMAT(o.order_date, \'%Y-%m\') AS month, SUM(o.amount) AS gross_revenue, ___ AS refunded FROM orders o LEFT JOIN refund_totals r … WHERE … GROUP BY month) SELECT …</code>',
    'March has no refunds, so <code>SUM(r.refunded)</code> is NULL there, and <code>gross_revenue - NULL</code> is NULL. Use <code>COALESCE(SUM(r.refunded), 0)</code>.'
  ],
  explain: 'SUM over nothing is NULL, and anything minus NULL is NULL, so a clean month would report no net revenue. COALESCE after the SUM fixes it. COALESCE inside, SUM(COALESCE(r.refunded, 0)), also works here, because every month has order rows. It fails only when the aggregate has no rows at all. Pre-aggregating refunds per order keeps the join one-to-one, so gross revenue isn\'t inflated by multi-part refunds.'
},
{
  id: 'readmissions', title: '30-day readmission rate by unit', level: 'Hard', type: 'Readmissions', scenario: 'Hospital operations · Wardwise',
  prompt: `<p>Wardwise tracks hospital stays in <code>admissions</code>. <code>discharge_date</code> is NULL while the patient is still in hospital. A patient is never admitted twice on the same day.</p><p>An <em>index stay</em> is any stay discharged between 2025-01-01 and 2025-06-30 (inclusive). It counts as <em>readmitted</em> if the same patient's next admission, in any unit, starts 0 to 30 days after that discharge. The next admission can fall after June and can be a stay that's still open.</p><p>For each <code>unit</code> of the index stays, return <code>unit</code>, <code>discharges</code> (index stays), <code>readmissions</code> (index stays that were readmitted) and <code>readmit_rate</code>: readmissions as a percentage of discharges, rounded to 1 decimal.</p><p>Order by <code>readmit_rate</code> descending, then <code>unit</code>.</p>`,
  setup: `
CREATE TABLE admissions (admission_id INTEGER PRIMARY KEY, patient_id INTEGER, unit TEXT, admit_date TEXT, discharge_date TEXT);
INSERT INTO admissions VALUES
 (1,1,'Cardiology','2025-01-03','2025-01-08'),(2,1,'Cardiology','2025-01-30','2025-02-04'),
 (3,2,'Surgery','2025-02-10','2025-02-15'),(4,2,'Medicine','2025-03-20','2025-03-24'),
 (5,3,'Medicine','2025-03-01','2025-03-05'),(6,3,'Medicine','2025-03-05','2025-03-09'),
 (7,4,'Surgery','2025-04-02','2025-04-06'),
 (8,5,'Cardiology','2025-05-10','2025-05-16'),(9,5,'Medicine','2025-06-10',NULL),
 (10,6,'Medicine','2025-06-01','2025-06-03'),(11,6,'Surgery','2025-06-20','2025-06-29'),
 (12,7,'Surgery','2025-05-01','2025-05-04'),(13,7,'Surgery','2025-05-20','2025-05-25');`,
  ref: `WITH ordered AS (
  SELECT admission_id, patient_id, unit, discharge_date,
         LEAD(admit_date) OVER (PARTITION BY patient_id ORDER BY admit_date) AS next_admit
  FROM admissions
),
index_stays AS (
  SELECT unit,
         CASE WHEN DATEDIFF(next_admit, discharge_date) <= 30 THEN 1 ELSE 0 END AS readmitted
  FROM ordered
  WHERE discharge_date >= '2025-01-01' AND discharge_date < '2025-07-01'
)
SELECT unit,
       COUNT(*) AS discharges,
       SUM(readmitted) AS readmissions,
       ROUND(100.0 * SUM(readmitted) / COUNT(*), 1) AS readmit_rate
FROM index_stays
GROUP BY unit
ORDER BY readmit_rate DESC, unit;`,
  ordered: true,
  hidden: [
    { name: 'Patient 8 is discharged from Oncology on 2025-06-25 and readmitted on 2025-07-05', sql: `INSERT INTO admissions VALUES (14,8,'Oncology','2025-06-20','2025-06-25'),(15,8,'Oncology','2025-07-05','2025-07-09');` },
    { name: 'Patient 8 is readmitted to Oncology exactly 30 days after discharge, and patient 9 after 31 days', sql: `INSERT INTO admissions VALUES (14,8,'Oncology','2025-03-01','2025-03-05'),(15,8,'Oncology','2025-04-04','2025-04-08'),(16,9,'Oncology','2025-03-01','2025-03-05'),(17,9,'Oncology','2025-04-05','2025-04-08');` },
    { name: 'Patient 8 was discharged on 2024-12-30 and readmitted on 2025-01-10', sql: `INSERT INTO admissions VALUES (14,8,'Oncology','2024-12-26','2024-12-30'),(15,8,'Oncology','2025-01-10','2025-01-14');` },
    { name: 'Admission ids are not in date order: patient 8 has Oncology admission 20 on March 1, then Neurology admission 14 on March 20', sql: `INSERT INTO admissions VALUES (20,8,'Oncology','2025-03-01','2025-03-06'),(14,8,'Neurology','2025-03-20','2025-03-24');` },
    { name: 'Oncology has two discharges and one readmission (50.0%), the same rate as Medicine', sql: `INSERT INTO admissions VALUES (14,8,'Oncology','2025-02-01','2025-02-05'),(15,8,'Oncology','2025-02-20','2025-02-25');` },
    { name: '2,500 patients and about 4,500 admissions from October 2024 to September 2025, some still in hospital, with readmissions exactly 0, 30 and 31 days after discharge', build: g => {
      const units = ['Cardiology', 'Medicine', 'Surgery', 'Oncology', 'Neurology', 'Orthopedics', 'Pulmonology'], rows = [];
      for (let p = 0; p < 2500; p++) {
        let admit = g.date('2024-10-01', '2025-06-30');
        for (let k = g.weighted([[1, 45], [2, 30], [3, 15], [4, 10]]); k > 0; k--) {
          const discharge = g.addDays(admit, g.int(1, 12)), last = k === 1;
          if (last && g.chance(0.12)) { rows.push([0, 1000 + p, g.pick(units), admit, null]); break; }
          if (discharge > '2025-09-30') break;
          rows.push([0, 1000 + p, g.pick(units), admit, discharge]);
          admit = g.addDays(discharge, g.chance(0.12) ? g.pick([0, 30, 31]) : g.weighted([[g.int(1, 29), 35], [g.int(32, 120), 65]]));
          if (admit > '2025-09-30') break;
        }
      }
      // Admission ids are assigned after shuffling, so they aren't in date order.
      return g.insert('admissions', g.shuffle(rows).map((r, i) => (r[0] = 1000 + i, r)));
    } }
  ],
  muts: [['each patient is compared with their own next admission', 'PARTITION BY patient_id ', ''], ['within 30 days (30 counts)', '<= 30', '< 30'], ['within 30 days (31 does not)', '<= 30', '<= 31'], ['only discharges in January to June 2025 are index stays', "discharge_date >= '2025-01-01' AND ", ''], ['a discharge on or after July 1 is not an index stay', " AND discharge_date < '2025-07-01'", " AND discharge_date < '2025-08-01'"], ['the next admission, in date order', 'ORDER BY admit_date)', 'ORDER BY admission_id)']],
  hints: [
    'Two steps: give every stay its patient\'s next admit date (over all admissions, open ones included), and only then keep the index stays and flag the readmissions. The rate\'s denominator is the index stays.',
    '<code>WITH ordered AS (SELECT …, LEAD(admit_date) OVER (PARTITION BY ___ ORDER BY ___) AS next_admit FROM admissions), index_stays AS (SELECT unit, CASE WHEN … THEN 1 ELSE 0 END AS readmitted FROM ordered WHERE discharge_date …) SELECT unit, COUNT(*), SUM(readmitted), …</code>',
    'Write the condition that makes it a readmission: <code>CASE WHEN DATEDIFF(next_admit, discharge_date) &lt;= 30 THEN 1 ELSE 0 END</code>. With no next admission, LEAD gives NULL, DATEDIFF is NULL, and the CASE falls to 0. The negated form <code>WHEN … &gt; 30 THEN 0 ELSE 1</code> would count every never-readmitted stay. Don\'t filter the dates or the NULL discharges before LEAD, or you lose the readmissions that happen after June or are still open.'
  ],
  explain: 'LEAD returns NULL on a patient\'s last stay, and a comparison with NULL sends a CASE to its ELSE, so phrase the flag positively. That NULL comes from the window, not the data: "no next admission" and "still in hospital" are different NULLs, and the open stay must stay in the window\'s input so it can be someone\'s next admission. Filtering is split in two: the window runs over every admission, and the index-stay filter is applied afterwards. This is the opposite of month-over-month growth, where you filter before LAG, because here the event you look for may lie outside the period. The same discipline applies to LAG-based change detection: label the data\'s NULLs (COALESCE) before LAG, so LAG\'s own NULL on the first row still means "no earlier row".'
}
  ]
},
{
  id: 'consecutive-runs',
  title: 'Consecutive runs',
  blurb: 'Streaks, gaps, sessions and coverage episodes: give every row in a run the same label with date minus ROW_NUMBER, two row numbers or a running sum of flags, then group by it. Business questions at a clinic, a pharmacy, an online store, a SaaS app and an insurer.',
  lesson: {
    intro: `<p>A <em>run</em> is a stretch of rows that belong together because nothing breaks them: consecutive days with a logged dose, no-shows with no completed visit in between, page views no more than 30 minutes apart, insurance spans that overlap. A <em>gap</em> is the space between two runs. Interview questions about streaks, ranges, sessions and episodes all come down to one move: <b>give every row in a run the same label</b>, then <code>GROUP BY</code> the label (or <code>COUNT(*) OVER</code> it, when you need to keep the rows).</p>
<p>Pick the labeling by what "consecutive" means:</p>
<ol>
  <li><b>Steps of exactly one (days, months, sequence numbers).</b> Number the rows with <code>ROW_NUMBER()</code> and subtract: <code>DATE_SUB(day, INTERVAL rn DAY)</code>, <code>month_no - rn</code> or <code>claim_no - rn</code>. Inside a run, the value and the row number both go up by one, so the difference stays the same. A gap bumps it.</li>
  <li><b>The same value several times in a row (status, result).</b> Subtract two row numbers: one over all the rows, one within the value. <code>ROW_NUMBER() OVER (PARTITION BY id ORDER BY t) - ROW_NUMBER() OVER (PARTITION BY id, status ORDER BY t)</code> is constant along a run of one status.</li>
  <li><b>"Close enough" (within 30 minutes, overlapping or adjacent date ranges).</b> There's nothing constant to subtract. Flag each row that <em>starts</em> a run, by comparing it with the previous row (<code>LAG</code>) or with the furthest end so far (a running <code>MAX</code>). Then a running <code>SUM</code> of the flags numbers the runs.</li>
</ol>
<p>Two rules apply every time. <b>One row per step:</b> two logs on the same day are one day, so take <code>DISTINCT</code> after truncating to the day or month. <b>Use real date math:</b> <code>DATEDIFF</code>, <code>DATE_SUB(…, INTERVAL n DAY)</code>, <code>YEAR(d) * 12 + MONTH(d)</code>. <code>DAY()</code> and <code>MONTH()</code> restart at every month and year boundary.</p>
<p>Gaps are the other side of runs. To find them, put each row next to its neighbor with <code>LAG</code> or <code>LEAD</code> and keep the pairs that are too far apart.</p>`,
    setup: `
CREATE TABLE dose_logs (log_id INTEGER PRIMARY KEY, patient_id INTEGER, logged_at TEXT);
INSERT INTO dose_logs VALUES
 (1,1,'2025-02-26 08:05:00'),(2,1,'2025-02-27 07:50:00'),(3,1,'2025-02-27 21:10:00'),(4,1,'2025-02-28 08:00:00'),(5,1,'2025-03-01 08:20:00'),
 (6,1,'2025-03-03 07:55:00'),(7,1,'2025-03-04 08:10:00'),
 (8,2,'2025-02-27 19:30:00'),(9,2,'2025-03-01 20:00:00'),(10,2,'2025-03-02 19:45:00'),(11,2,'2025-03-02 22:15:00'),(12,2,'2025-03-03 20:05:00');`,
    question: 'CareScript patients log each dose in an app, sometimes twice a day. List each patient\'s streaks of consecutive days with at least one logged dose: when each one started and ended, and how many days it lasted.',
    sql: `WITH dose_days AS (
  SELECT DISTINCT patient_id, DATE(logged_at) AS dose_day
  FROM dose_logs
),
numbered AS (
  SELECT patient_id, dose_day,
         ROW_NUMBER() OVER (PARTITION BY patient_id ORDER BY dose_day) AS rn
  FROM dose_days
),
keyed AS (
  SELECT patient_id, dose_day, rn,
         DATE_SUB(dose_day, INTERVAL rn DAY) AS streak_key
  FROM numbered
)
SELECT patient_id,
       MIN(dose_day) AS streak_start,
       MAX(dose_day) AS streak_end,
       COUNT(*) AS days
FROM keyed
GROUP BY patient_id, streak_key
ORDER BY patient_id, streak_start;`,
    stepNotes: {
      dose_days: 'Step 1, one row per patient and day: DATE() drops the time, and DISTINCT turns patient 1\'s two logs on Feb 27 and patient 2\'s two on Mar 2 into one day each. A repeated day would take its own row number and break the streak.',
      numbered: 'Step 2, number each patient\'s days in date order. PARTITION BY restarts the count for each patient.',
      keyed: 'Step 3, subtract: inside a streak, the day and rn both go up by one, so the key stays the same. Patient 1\'s first four days all give 2025-02-25, across the end of February. Mar 2 is missing, so Mar 3 and Mar 4 give 2025-02-26: a new streak. The key is only a label (patient 2\'s Feb 27 also gives 2025-02-26), so read a streak\'s start with MIN, not from the key.',
      '': 'Step 4, one group per patient and key: each group is a streak, and MIN, MAX and COUNT give its start, end and length. Group by the patient too, because two patients can have the same key.'
    },
    outro: `<h3>Traps to check every time</h3>
<ul>
  <li><b>Duplicates per day.</b> Truncate to the day (or month), then <code>DISTINCT</code>, then number. Two logs on one day otherwise split a streak.</li>
  <li><b>Date math, not day numbers.</b> <code>DAY(d) - rn</code> and <code>MONTH(d) - rn</code> break at month ends and at New Year (in MySQL they can even fail with an out-of-range error, because <code>ROW_NUMBER()</code> is unsigned). Use <code>DATE_SUB(d, INTERVAL rn DAY)</code>, <code>DATEDIFF</code>, or <code>YEAR(d) * 12 + MONTH(d)</code> for months.</li>
  <li><b>Where you filter decides what breaks a run.</b> Rows removed before numbering are invisible: they neither add to nor break a run. Rows removed after numbering still break it. Decide which one the business rule means.</li>
  <li><b>Order by time, not by id, and make the order unique.</b> Ids follow upload or booking order. When two rows can share a timestamp, add the id as a tie-break in every window (<code>ORDER BY viewed_at, view_id</code>), so every database numbers them the same way.</li>
  <li><b>Off-by-one at the edges.</b> Two dates N days apart have N − 1 missing days between them. A range from start to end inclusive has <code>DATEDIFF(end, start) + 1</code> days. Adjacent ranges (end Mar 31, start Apr 1) are continuous. Compare calendar days with <code>DATE()</code>, not hours.</li>
  <li><b>Overlapping ranges need a running MAX.</b> Compare each range with the furthest end of all earlier ranges, not with the previous row's end: a long range can contain shorter ones.</li>
  <li><b>A current streak must still be alive.</b> It has to end today, or yesterday if today isn't logged yet. Cut the data at the snapshot first.</li>
  <li><b>Partition every window by the entity, and group by entity and label.</b> Two patients can have the same label.</li>
</ul>`
  },
  checks: [
    { id: 'cr-c1', q: 'A visitor\'s page views are at 9:00, 9:10, 9:45, 9:50 and 10:30. A view more than 30 minutes after the previous one starts a new session (`new_session` = 1; the first view gets 1 too). What does `SUM(new_session) OVER (ORDER BY viewed_at)` give, in order?',
      choices: ['1, 2, 3, 4, 5', '1, 1, 2, 2, 3', '1, 0, 1, 0, 1', '1, 1, 2, 3, 4'], answer: 1,
      why: 'The flags are 1, 0, 1, 0, 1 (9:45 is 35 minutes after 9:10; 10:30 is 40 minutes after 9:50). A running total of the flags stays the same until the next session starts, so it numbers the sessions: 1, 1, 2, 2, 3. 1, 0, 1, 0, 1 is the flag itself.' },
    { id: 'cr-c2', q: 'Deliveries for one route, in order: failed, failed, delivered, failed, failed, failed. On the failed rows, what is `ROW_NUMBER() OVER (ORDER BY t) - ROW_NUMBER() OVER (PARTITION BY status ORDER BY t)`, and what is the longest run of failures?',
      choices: ['0, 0, 0, 0, 0: longest run 5', '1, 1, 2, 2, 2: longest run 2', '0, 0, 1, 1, 1: longest run 3', '0, 1, 2, 3, 4: no runs'], answer: 2,
      why: 'The overall numbers of the failed rows are 1, 2, 4, 5, 6, and their numbers among failures are 1, 2, 3, 4, 5. The difference is 0, 0, 1, 1, 1: the delivered row in between bumps it. Grouping by the difference gives runs of 2 and 3. If you filter to failed rows before numbering, both numbers move together and you get one run of 5.' },
    { id: 'cr-c3', q: 'A member\'s coverage, sorted by start: Jan 1–Jun 30, Feb 1–Feb 10, Apr 1–Apr 30 (same year). A range starts a new episode when it starts more than one day after `LAG(end_date)`. How many episodes does that report?',
      choices: ['1', '2', '3', '0'], answer: 1,
      why: 'Apr 1 is compared with Feb 10, the end of the row just before it, so it looks like a gap, even though the January–June range still covers April. The right answer is 1: compare each range with the furthest end date so far, not just the previous row\'s.' },
    { id: 'cr-c4', q: 'A workspace paid in 2024-11, 2024-12, 2025-01 and 2025-02 (one row per month, row numbers 1 to 4). Which month number makes `month_no - rn` the same for all four months?',
      choices: ['`MONTH(paid_on)`', '`DATE_FORMAT(paid_on, \'%Y%m\')` read as a number', '`DAYOFYEAR(paid_on)`', '`YEAR(paid_on) * 12 + MONTH(paid_on)`'], answer: 3,
      why: 'YEAR * 12 + MONTH gives 24299, 24300, 24301, 24302: up by exactly 1 each month, so minus the row number it is 24298 every time. MONTH() drops from 12 to 1 at New Year (in MySQL, 1 − 3 even fails, because ROW_NUMBER() is unsigned). 202412 to 202501 jumps by 89, not 1. DAYOFYEAR counts days, and it also restarts in January.' }
  ],
  followups: [
    { n: 180, title: 'Consecutive Numbers', slug: 'consecutive-numbers' },
    { n: 601, title: 'Human Traffic of Stadium', slug: 'human-traffic-of-stadium' },
    { n: 1225, title: 'Report Contiguous Dates', slug: 'report-contiguous-dates' },
    { n: 2173, title: 'Longest Winning Streak', slug: 'longest-winning-streak' }
  ],
  problems: [
{
  id: 'reading-gaps', title: 'Gaps in home blood-pressure readings', level: 'Easy', type: 'Gaps', scenario: 'Healthcare operations · ClinicFlow',
  prompt: `<p>ClinicFlow's remote monitoring program gives hypertension patients a home blood-pressure cuff that uploads each reading. Patients are asked to take a reading every day, and some take several. Care managers call patients who go two or more days in a row without a reading.</p><p>List every such gap: for each reading day and the same patient's next reading day, when at least two calendar days between them have no reading, return <code>patient_id</code>, <code>gap_start</code> (the first day without a reading), <code>gap_end</code> (the last day without one) and <code>missed_days</code>.</p><p>Order by <code>missed_days</code> descending, then <code>patient_id</code>, then <code>gap_start</code>.</p>`,
  setup: `
CREATE TABLE bp_readings (reading_id INTEGER PRIMARY KEY, patient_id INTEGER, reading_time TEXT, bp TEXT);
INSERT INTO bp_readings VALUES
 (1,1,'2025-03-01 07:40:00','138/88'),(2,1,'2025-03-01 20:15:00','131/84'),(3,1,'2025-03-02 07:55:00','135/86'),(4,1,'2025-03-05 08:10:00','142/90'),
 (5,1,'2025-03-06 07:30:00','129/82'),(6,1,'2025-03-10 08:05:00','136/87'),
 (7,2,'2025-03-01 21:00:00','150/95'),(8,2,'2025-03-03 20:40:00','147/93'),(9,2,'2025-03-04 21:10:00','144/91'),(10,2,'2025-03-07 20:55:00','149/94'),
 (11,2,'2025-03-10 21:20:00','146/92'),
 (12,3,'2025-03-02 06:50:00','128/80'),(13,3,'2025-03-09 07:05:00','133/85'),
 (14,4,'2025-03-01 09:00:00','125/79'),(15,4,'2025-03-02 09:10:00','127/81'),(16,4,'2025-03-03 08:55:00','124/78'),
 (17,5,'2025-03-04 18:30:00','139/89');`,
  ref: `WITH ordered AS (
  SELECT patient_id,
         DATE(reading_time) AS reading_day,
         LAG(DATE(reading_time)) OVER (PARTITION BY patient_id ORDER BY reading_time) AS prev_day
  FROM bp_readings
)
SELECT patient_id,
       DATE_ADD(prev_day, INTERVAL 1 DAY) AS gap_start,
       DATE_SUB(reading_day, INTERVAL 1 DAY) AS gap_end,
       DATEDIFF(reading_day, prev_day) - 1 AS missed_days
FROM ordered
WHERE DATEDIFF(reading_day, prev_day) >= 3
ORDER BY missed_days DESC, patient_id, gap_start;`,
  ordered: true,
  hidden: [
    { name: 'Patient 6 reads on 2024-02-27 and next on 2024-03-02, so Feb 28, Feb 29 (a leap day) and Mar 1 are missed', sql: `INSERT INTO bp_readings VALUES (18,6,'2024-02-27 08:00:00','140/90'),(19,6,'2024-03-02 08:15:00','137/88');` },
    { name: 'Patient 7 misses exactly one day (2025-03-11), then exactly two (2025-03-14 and 2025-03-15)', sql: `INSERT INTO bp_readings VALUES (18,7,'2025-03-10 07:00:00','130/85'),(19,7,'2025-03-12 07:10:00','132/84'),(20,7,'2025-03-13 07:05:00','129/83'),(21,7,'2025-03-16 07:20:00','131/86');` },
    { name: 'Patient 8 reads on 2024-12-30 and next on 2025-01-02, across New Year', sql: `INSERT INTO bp_readings VALUES (18,8,'2024-12-30 19:00:00','141/91'),(19,8,'2025-01-02 19:30:00','139/90');` },
    { name: 'Patient 9\'s cuff uploaded late: reading 30 is from March 20, readings 31 and 32 from March 14 and March 17', sql: `INSERT INTO bp_readings VALUES (30,9,'2025-03-20 08:00:00','134/86'),(31,9,'2025-03-14 08:00:00','136/87'),(32,9,'2025-03-17 08:00:00','133/85');` },
    { name: 'Patient 10 reads at 23:59:59 on 2025-03-20 and next at 00:00:00 on 2025-03-23: just over 48 hours apart, yet March 21 and 22 are both missed', sql: `INSERT INTO bp_readings VALUES (18,10,'2025-03-20 23:59:59','138/87'),(19,10,'2025-03-23 00:00:00','141/89');` },
    { name: 'Patient 11 reads at 06:00 on 2025-03-20 and next at 23:00 on 2025-03-22: 65 hours apart, but only March 21 is missed', sql: `INSERT INTO bp_readings VALUES (18,11,'2025-03-20 06:00:00','133/84'),(19,11,'2025-03-22 23:00:00','136/86');` },
    { name: '160 patients and about 20,000 readings from December 2023 to April 2024 (through the leap day), up to 3 a day, with uploads out of id order', build: g => {
      const rows = [];
      for (let p = 0; p < 160; p++) {
        let d = g.date('2023-12-01', '2024-01-15');
        const skip = g.pick([0.03, 0.08, 0.15, 0.3]);
        while (d <= '2024-04-30') {
          for (let k = g.weighted([[1, 70], [2, 22], [3, 8]]); k > 0; k--) rows.push([0, 1000 + p, d + ' ' + g.time(6, 22), `${g.int(105, 175)}/${g.int(65, 105)}`]);
          d = g.addDays(d, g.chance(skip) ? g.weighted([[2, 40], [3, 30], [4, 15], [g.int(5, 20), 15]]) : 1);
        }
      }
      return g.insert('bp_readings', g.shuffle(rows).map((r, i) => (r[0] = 1000 + i, r)));
    } }
  ],
  muts: [['each patient is compared with their own previous reading', 'PARTITION BY patient_id ', ''],
    ['two missed days is a gap', 'DATEDIFF(reading_day, prev_day) >= 3', 'DATEDIFF(reading_day, prev_day) > 3'],
    ['one missed day is not a gap', 'DATEDIFF(reading_day, prev_day) >= 3', 'DATEDIFF(reading_day, prev_day) >= 2'],
    ['the previous reading in time order', 'ORDER BY reading_time)', 'ORDER BY reading_id)'],
    ['missed days excludes both reading days', 'DATEDIFF(reading_day, prev_day) - 1 AS', 'DATEDIFF(reading_day, prev_day) AS'],
    ['gap_start is the day after the last reading', 'DATE_ADD(prev_day, INTERVAL 1 DAY)', 'prev_day'],
    ['gap_end is the day before the next reading', 'DATE_SUB(reading_day, INTERVAL 1 DAY)', 'reading_day']],
  hints: [
    'Put each reading next to the patient\'s previous reading day with <code>LAG</code>, then keep the pairs that are far enough apart. Several readings on one day don\'t matter: the day difference between them is 0.',
    '<code>WITH ordered AS (SELECT patient_id, DATE(reading_time) AS reading_day, LAG(DATE(reading_time)) OVER (PARTITION BY ___ ORDER BY ___) AS prev_day FROM bp_readings) SELECT … FROM ordered WHERE DATEDIFF(reading_day, prev_day) ___</code>',
    'Two missed days means the reading days are 3 apart: <code>WHERE DATEDIFF(reading_day, prev_day) &gt;= 3</code>, with <code>missed_days = DATEDIFF(…) - 1</code>, <code>gap_start = DATE_ADD(prev_day, INTERVAL 1 DAY)</code> and <code>gap_end = DATE_SUB(reading_day, INTERVAL 1 DAY)</code>.'
  ],
  explain: 'A gap belongs to a pair of neighbors, so LAG finds it in one pass, with no grouping. The off-by-one is the whole problem: reading days N days apart have N − 1 missed days between them, from the day after the first to the day before the second. DATEDIFF counts calendar days, so month ends, New Year and leap days need no special care.'
},
{
  id: 'peak-days', title: 'Peak shipping days at each warehouse (write the run-size step)', level: 'Easy', type: 'Streaks with a threshold', scenario: 'E-commerce · Brightcart',
  prompt: `<p>Brightcart's fulfillment centers bring in temporary pickers during a <em>peak</em>: 3 or more consecutive calendar days on which a center shipped at least 500 orders. <code>daily_shipments</code> has one row per center per day the center was open. A day a center was closed has no row, so it ends any peak.</p><p>Return every day that belongs to a peak: <code>center</code>, <code>ship_date</code> and <code>orders_shipped</code>.</p><p>Order by <code>ship_date</code>, then <code>center</code>.</p><p>The other steps are written for you. <b>Write the <code>sized</code> step</b> so that <code>run_days</code> is the number of days in the run of peak-volume days that the row belongs to.</p>`,
  setup: `
CREATE TABLE daily_shipments (center TEXT, ship_date TEXT, orders_shipped INTEGER);
INSERT INTO daily_shipments VALUES
 ('Reno','2025-07-01',520),('Reno','2025-07-02',560),('Reno','2025-07-03',500),('Reno','2025-07-04',430),('Reno','2025-07-05',530),('Reno','2025-07-06',545),
 ('Reno','2025-07-07',360),('Reno','2025-07-08',610),('Reno','2025-07-09',640),('Reno','2025-07-10',505),('Reno','2025-07-11',515),('Reno','2025-07-12',380),
 ('Memphis','2025-07-01',540),('Memphis','2025-07-02',550),('Memphis','2025-07-03',470),('Memphis','2025-07-05',390),('Memphis','2025-07-06',420),
 ('Memphis','2025-07-07',450),('Memphis','2025-07-08',505),('Memphis','2025-07-09',525),('Memphis','2025-07-10',535),('Memphis','2025-07-11',340);`,
  starter: `WITH peak_volume AS (
  SELECT center, ship_date, orders_shipped
  FROM daily_shipments
  WHERE orders_shipped >= 500
),
keyed AS (
  SELECT center, ship_date, orders_shipped,
         DATE_SUB(ship_date, INTERVAL ROW_NUMBER() OVER (PARTITION BY center ORDER BY ship_date) DAY) AS run_key
  FROM peak_volume
),
sized AS (
  -- Your step: on every row, the number of days in that row's run.
  SELECT center, ship_date, orders_shipped, 1 AS run_days
  FROM keyed
)
SELECT center, ship_date, orders_shipped
FROM sized
WHERE run_days >= 3
ORDER BY ship_date, center;`,
  ref: `WITH peak_volume AS (
  SELECT center, ship_date, orders_shipped
  FROM daily_shipments
  WHERE orders_shipped >= 500
),
keyed AS (
  SELECT center, ship_date, orders_shipped,
         DATE_SUB(ship_date, INTERVAL ROW_NUMBER() OVER (PARTITION BY center ORDER BY ship_date) DAY) AS run_key
  FROM peak_volume
),
sized AS (
  SELECT center, ship_date, orders_shipped,
         COUNT(*) OVER (PARTITION BY center, run_key) AS run_days
  FROM keyed
)
SELECT center, ship_date, orders_shipped
FROM sized
WHERE run_days >= 3
ORDER BY ship_date, center;`,
  ordered: true,
  hidden: [
    { name: 'Ontario was closed on 2025-07-04 (no row), between 500-plus days on July 2, 3 and 5', sql: `INSERT INTO daily_shipments VALUES ('Ontario','2025-07-01',410),('Ontario','2025-07-02',530),('Ontario','2025-07-03',545),('Ontario','2025-07-05',590),('Ontario','2025-07-06',400);` },
    { name: 'Dallas ships exactly 500 orders on September 29, September 30 and October 1', sql: `INSERT INTO daily_shipments VALUES ('Dallas','2025-09-28',499),('Dallas','2025-09-29',500),('Dallas','2025-09-30',500),('Dallas','2025-10-01',500),('Dallas','2025-10-02',499);` },
    { name: 'Dallas peaks from 2025-12-30 to 2026-01-02, and its rows were loaded newest first', sql: `INSERT INTO daily_shipments VALUES ('Dallas','2026-01-03',420),('Dallas','2026-01-02',610),('Dallas','2026-01-01',580),('Dallas','2025-12-31',655),('Dallas','2025-12-30',540),('Dallas','2025-12-29',470);` },
    { name: '25 fulfillment centers over all of 2024 (a leap year), with closed days, quiet days and many days at exactly 500 orders', build: g => {
      const rows = [];
      for (const c of CENTERS) {
        const base = g.int(380, 520);
        for (let d = '2024-01-01'; d <= '2024-12-31'; d = g.addDays(d, 1)) {
          if (g.chance(0.04)) continue;
          rows.push([c, d, g.chance(0.08) ? 500 : Math.max(120, base + g.int(-140, 140))]);
        }
      }
      return g.insert('daily_shipments', g.shuffle(rows));
    } }
  ],
  muts: [['at least 500 orders (500 counts)', 'WHERE orders_shipped >= 500', 'WHERE orders_shipped > 500'],
    ['each center\'s peak days are numbered separately', 'ROW_NUMBER() OVER (PARTITION BY center ORDER BY ship_date)', 'ROW_NUMBER() OVER (ORDER BY ship_date)'],
    ['a run is counted within one center', 'PARTITION BY center, run_key', 'PARTITION BY run_key'],
    ['the whole run is counted on every row, not a running count', 'COUNT(*) OVER (PARTITION BY center, run_key)', 'COUNT(*) OVER (PARTITION BY center, run_key ORDER BY ship_date)'],
    ['3 or more days (3 counts)', 'WHERE run_days >= 3', 'WHERE run_days > 3'],
    ['3 or more days (2 does not)', 'WHERE run_days >= 3', 'WHERE run_days >= 2']],
  hints: [
    'The <code>keyed</code> step already gives every day of one run the same <code>run_key</code>. The question wants the days themselves, not one row per run, so you need each run\'s size on every one of its rows: a window, not a GROUP BY.',
    '<code>SELECT center, ship_date, orders_shipped, COUNT(*) OVER (PARTITION BY ___) AS run_days FROM keyed</code>',
    '<code>COUNT(*) OVER (PARTITION BY center, run_key) AS run_days</code>. Keep the window without ORDER BY: with <code>ORDER BY ship_date</code> it becomes a running count (1, 2, 3), and the first two days of every peak drop out. Partition by the center too: Reno and Memphis both have runs keyed 2025-06-30.'
  ],
  explain: 'This is LeetCode\'s Human Traffic of Stadium in a business setting. Keep the qualifying days first; date minus ROW_NUMBER then labels runs of consecutive calendar days, so a quiet day and a closed day both break a run. The answer is the days, not one row per run, so the run\'s size comes from COUNT(*) OVER the run key, not GROUP BY. Number by date, not row position: a closed day leaves no row.'
},
{
  id: 'current-streak', title: 'Current medication streak on the app\'s home screen', level: 'Medium', type: 'Current streak', scenario: 'Pharmacy · CareScript',
  prompt: `<p>CareScript's adherence app shows each patient their current streak: the number of consecutive days, up to today, on which they logged at least one dose. Some patients log twice a day.</p><p>Build the numbers for a snapshot taken at noon on 2025-03-31. Use only logs at or before <code>'2025-03-31 12:00:00'</code>. Today's dose may not be logged yet, so a streak is current if its last day is March 31 or March 30. A patient whose last logged day is earlier has a current streak of 0.</p><p>Return every enrolled patient's <code>patient_id</code>, <code>name</code> and <code>current_streak</code>.</p><p>Order by <code>current_streak</code> descending, then <code>patient_id</code>.</p>`,
  setup: `
CREATE TABLE patients (patient_id INTEGER PRIMARY KEY, name TEXT, program TEXT);
CREATE TABLE dose_logs (log_id INTEGER PRIMARY KEY, patient_id INTEGER, logged_at TEXT);
INSERT INTO patients VALUES (1,'Ana','Diabetes'),(2,'Ben','Hypertension'),(3,'Cai','Diabetes'),(4,'Dee','Hypertension'),(5,'Eli','Diabetes'),(6,'Fay','Asthma');
INSERT INTO dose_logs VALUES
 (1,1,'2025-03-27 08:00:00'),(2,1,'2025-03-28 08:10:00'),(3,1,'2025-03-28 20:05:00'),(4,1,'2025-03-29 07:55:00'),(5,1,'2025-03-30 08:20:00'),(6,1,'2025-03-31 07:45:00'),
 (7,2,'2025-03-20 21:00:00'),(8,2,'2025-03-21 21:10:00'),(9,2,'2025-03-22 20:50:00'),(10,2,'2025-03-23 21:05:00'),(11,2,'2025-03-29 21:00:00'),(12,2,'2025-03-30 22:15:00'),
 (13,3,'2025-03-25 09:00:00'),(14,3,'2025-03-26 09:10:00'),(15,3,'2025-03-27 08:45:00'),(16,3,'2025-03-28 09:05:00'),
 (17,4,'2025-03-30 18:00:00'),(18,4,'2025-03-31 13:15:00'),
 (19,5,'2025-03-26 08:30:00'),(20,5,'2025-03-27 08:25:00'),(21,5,'2025-03-29 08:40:00'),(22,5,'2025-03-30 08:35:00'),(23,5,'2025-03-31 08:30:00');`,
  ref: `WITH dose_days AS (
  SELECT DISTINCT patient_id, DATE(logged_at) AS dose_day
  FROM dose_logs
  WHERE logged_at <= '2025-03-31 12:00:00'
),
numbered AS (
  SELECT patient_id, dose_day,
         ROW_NUMBER() OVER (PARTITION BY patient_id ORDER BY dose_day) AS rn
  FROM dose_days
),
streaks AS (
  SELECT patient_id, MAX(dose_day) AS last_day, COUNT(*) AS days
  FROM numbered
  GROUP BY patient_id, DATE_SUB(dose_day, INTERVAL rn DAY)
)
SELECT p.patient_id,
       p.name,
       COALESCE(s.days, 0) AS current_streak
FROM patients p
LEFT JOIN streaks s ON s.patient_id = p.patient_id
                   AND s.last_day >= '2025-03-30'
ORDER BY current_streak DESC, p.patient_id;`,
  ordered: true,
  hidden: [
    { name: 'Gus (patient 7) logged every day from 2025-02-25 through 2025-03-30 but hasn\'t logged on March 31 yet', sql: `INSERT INTO patients VALUES (7,'Gus','Asthma'); INSERT INTO dose_logs VALUES (24,7,'2025-02-25 08:00:00'),(25,7,'2025-02-26 08:00:00'),(26,7,'2025-02-27 08:00:00'),(27,7,'2025-02-28 08:00:00')` + Array.from({ length: 30 }, (_, i) => `,(${28 + i},7,'2025-03-${String(i + 1).padStart(2, '0')} 08:30:00')`).join('') + ';' },
    { name: 'Hal (patient 8) logged March 25 to 29: his streak ended two days before the snapshot', sql: `INSERT INTO patients VALUES (8,'Hal','Diabetes'); INSERT INTO dose_logs VALUES (24,8,'2025-03-25 10:00:00'),(25,8,'2025-03-26 10:00:00'),(26,8,'2025-03-27 10:00:00'),(27,8,'2025-03-28 10:00:00'),(28,8,'2025-03-29 10:00:00');` },
    { name: 'Ivy (patient 9) logs on March 30 and at exactly 12:00:00 on March 31', sql: `INSERT INTO patients VALUES (9,'Ivy','Hypertension'); INSERT INTO dose_logs VALUES (24,9,'2025-03-30 12:00:00'),(25,9,'2025-03-31 12:00:00');` },
    { name: 'Ben (patient 2) logs his evening dose twice on March 30', sql: `INSERT INTO dose_logs VALUES (24,2,'2025-03-30 22:20:00');` },
    { name: 'Log 99 belongs to patient 99, who isn\'t enrolled', sql: `INSERT INTO dose_logs VALUES (99,99,'2025-03-31 08:00:00');` },
    { name: '300 patients and about 20,000 dose logs from January to the afternoon of March 31, 2025, often twice a day', build: g => {
      const patients = [], logs = [];
      for (let p = 0; p < 300; p++) {
        patients.push([1000 + p, g.pick(NAMES_PRACTICE), g.pick(['Diabetes', 'Hypertension', 'Asthma', 'Cholesterol'])]);
        if (g.chance(0.06)) continue;
        const skip = g.pick([0.02, 0.05, 0.1, 0.25, 0.5]);
        let d = g.date('2025-01-01', '2025-02-15');
        const end = g.chance(0.15) ? g.date('2025-03-01', '2025-03-29') : '2025-03-31';
        while (d <= end) {
          if (!g.chance(skip)) for (let k = g.weighted([[1, 65], [2, 35]]); k > 0; k--) logs.push([0, 1000 + p, d + ' ' + (d === '2025-03-31' ? g.pick(['07:30:00', '11:59:59', '12:00:00', '12:00:01', '18:45:00']) : g.time(6, 23))]);
          d = g.addDays(d, 1);
        }
      }
      return g.insert('patients', patients) + g.insert('dose_logs', g.shuffle(logs).map((r, i) => (r[0] = 1000 + i, r)));
    } }
  ],
  muts: [['a day with two logs counts once', 'SELECT DISTINCT patient_id, DATE(logged_at)', 'SELECT patient_id, DATE(logged_at)'],
    ['logs after the snapshot are ignored', "\n  WHERE logged_at <= '2025-03-31 12:00:00'", ''],
    ['a log at exactly noon counts', "logged_at <= '2025-03-31 12:00:00'", "logged_at < '2025-03-31 12:00:00'"],
    ['a streak ending yesterday is current', "s.last_day >= '2025-03-30'", "s.last_day >= '2025-03-31'"],
    ['a streak ending two days ago is not current', "s.last_day >= '2025-03-30'", "s.last_day >= '2025-03-29'"],
    ['each patient\'s own days are numbered', 'PARTITION BY patient_id ', ''],
    ['every enrolled patient is listed', 'LEFT JOIN streaks', 'JOIN streaks'],
    ['no current streak shows 0', 'COALESCE(s.days, 0)', 's.days']],
  hints: [
    'Find every streak with the date-minus-row-number trick, then keep only the one that is still alive at the snapshot: its last day is March 30 or 31. Patients without one get 0.',
    '<code>WITH dose_days AS (SELECT DISTINCT patient_id, DATE(logged_at) AS dose_day FROM dose_logs WHERE ___), numbered AS (… ROW_NUMBER() …), streaks AS (SELECT patient_id, MAX(dose_day) AS last_day, COUNT(*) AS days FROM numbered GROUP BY patient_id, DATE_SUB(dose_day, INTERVAL rn DAY)) SELECT … FROM patients p LEFT JOIN streaks s ON … AND ___</code>',
    'Put the "still alive" test in the ON clause: <code>LEFT JOIN streaks s ON s.patient_id = p.patient_id AND s.last_day &gt;= \'2025-03-30\'</code>, then <code>COALESCE(s.days, 0)</code>. In WHERE it would drop the patients whose streaks have all ended. At most one streak can end on March 30 or 31, so the join never duplicates a patient.'
  ],
  explain: 'A current streak is just the last streak, with a liveness test: it must end today or yesterday, or it has already been broken. Cut the data at the snapshot before numbering, because a log after the snapshot would extend a streak that the app couldn\'t have shown yet. Then treat the liveness test as a condition on the right side of a LEFT JOIN, so patients with no live streak still appear with 0.'
},
{
  id: 'no-show-strikes', title: 'Three no-shows in a row', level: 'Medium', type: 'Runs of the same value', scenario: 'Healthcare operations · ClinicFlow',
  prompt: `<p>ClinicFlow reviews a patient for discharge from the practice after three or more no-shows in a row. An appointment's <code>status</code> is <code>'completed'</code>, <code>'no_show'</code> or <code>'cancelled'</code>. A completed visit ends a run. A cancellation doesn't count either way: it neither adds to a run nor breaks it. A patient never has two appointments at the same time.</p><p>Return every run of three or more consecutive no-shows (in <code>appt_time</code> order): <code>patient_id</code>, <code>first_missed</code> and <code>last_missed</code> (the dates of the run's first and last no-show) and <code>no_shows</code>.</p><p>Order by <code>no_shows</code> descending, then <code>patient_id</code>, then <code>first_missed</code>.</p>`,
  setup: `
CREATE TABLE appointments (appt_id INTEGER PRIMARY KEY, patient_id INTEGER, appt_time TEXT, status TEXT);
INSERT INTO appointments VALUES
 (1,1,'2025-01-06 09:00:00','completed'),(2,1,'2025-01-20 09:00:00','no_show'),(3,1,'2025-02-03 09:00:00','no_show'),(4,1,'2025-02-17 09:00:00','cancelled'),
 (5,1,'2025-03-03 09:00:00','no_show'),(6,1,'2025-03-17 09:00:00','no_show'),(7,1,'2025-03-31 09:00:00','completed'),
 (8,2,'2025-01-07 14:30:00','no_show'),(9,2,'2025-01-21 14:30:00','no_show'),(10,2,'2025-02-04 14:30:00','completed'),(11,2,'2025-02-18 14:30:00','no_show'),
 (12,2,'2025-03-04 14:30:00','no_show'),(13,2,'2025-03-18 14:30:00','no_show'),
 (14,3,'2025-02-10 10:00:00','no_show'),(15,3,'2025-02-24 10:00:00','no_show'),(16,3,'2025-03-10 10:00:00','completed'),
 (17,4,'2025-01-02 11:15:00','no_show'),(18,4,'2025-01-09 11:15:00','no_show'),(19,4,'2025-01-16 11:15:00','no_show'),(20,4,'2025-01-23 11:15:00','completed'),
 (21,4,'2025-02-06 11:15:00','no_show'),(22,4,'2025-02-13 11:15:00','no_show'),(23,4,'2025-02-20 11:15:00','no_show'),
 (24,5,'2025-01-15 16:00:00','cancelled'),(25,5,'2025-01-29 16:00:00','cancelled'),(26,5,'2025-02-12 16:00:00','cancelled');`,
  ref: `WITH numbered AS (
  SELECT patient_id, appt_time, status,
         ROW_NUMBER() OVER (PARTITION BY patient_id ORDER BY appt_time) AS rn_all,
         ROW_NUMBER() OVER (PARTITION BY patient_id, status ORDER BY appt_time) AS rn_status
  FROM appointments
  WHERE status <> 'cancelled'
)
SELECT patient_id,
       DATE(MIN(appt_time)) AS first_missed,
       DATE(MAX(appt_time)) AS last_missed,
       COUNT(*) AS no_shows
FROM numbered
WHERE status = 'no_show'
GROUP BY patient_id, rn_all - rn_status
HAVING COUNT(*) >= 3
ORDER BY no_shows DESC, patient_id, first_missed;`,
  ordered: true,
  hidden: [
    { name: 'Patient 6 no-shows on April 1 and April 8, cancels April 15, then no-shows April 22', sql: `INSERT INTO appointments VALUES (27,6,'2025-04-01 08:30:00','no_show'),(28,6,'2025-04-08 08:30:00','no_show'),(29,6,'2025-04-15 08:30:00','cancelled'),(30,6,'2025-04-22 08:30:00','no_show');` },
    { name: 'Patient 7\'s appointment 40 was booked first but takes place on May 6, a completed visit between no-shows on May 1 and May 13', sql: `INSERT INTO appointments VALUES (40,7,'2025-05-06 13:00:00','completed'),(41,7,'2025-05-01 13:00:00','no_show'),(42,7,'2025-05-13 13:00:00','no_show'),(43,7,'2025-05-20 13:00:00','no_show');` },
    { name: 'Patient 8 has exactly two no-shows in a row, then a completed visit, then two more', sql: `INSERT INTO appointments VALUES (27,8,'2025-01-03 10:00:00','no_show'),(28,8,'2025-01-10 10:00:00','no_show'),(29,8,'2025-01-17 10:00:00','completed'),(30,8,'2025-01-24 10:00:00','no_show'),(31,8,'2025-01-31 10:00:00','no_show');` },
    { name: 'Patient 3 misses again on 2025-03-24 after her completed visit: a run of one, not three', sql: `INSERT INTO appointments VALUES (27,3,'2025-03-24 10:00:00','no_show');` },
    { name: '1,500 patients and about 9,000 appointments in 2025, about 1 in 4 a no-show, with ids out of visit order', build: g => {
      const rows = [];
      for (let p = 0; p < 1500; p++) {
        const rate = g.pick([0.05, 0.1, 0.2, 0.4, 0.7]);
        let t = g.date('2025-01-01', '2025-03-01');
        for (let k = g.int(1, 11); k > 0 && t <= '2025-12-31'; k--) {
          rows.push([0, 1000 + p, t + ' ' + g.pick(['08:00:00', '09:30:00', '11:00:00', '13:30:00', '15:00:00', '16:30:00']),
            g.chance(0.12) ? 'cancelled' : g.chance(rate) ? 'no_show' : 'completed']);
          t = g.addDays(t, g.int(1, 35));
        }
      }
      return g.insert('appointments', g.shuffle(rows).map((r, i) => (r[0] = 1000 + i, r)));
    } }
  ],
  muts: [['cancellations neither add to nor break a run', "\n  WHERE status <> 'cancelled'", ''],
    ['a run of exactly 3 counts', 'HAVING COUNT(*) >= 3', 'HAVING COUNT(*) > 3'],
    ['a run of 2 does not count', 'HAVING COUNT(*) >= 3', 'HAVING COUNT(*) >= 2'],
    ['the overall numbering is per patient', 'PARTITION BY patient_id ORDER BY appt_time) AS rn_all', 'ORDER BY appt_time) AS rn_all'],
    ['the per-status numbering is per patient', 'PARTITION BY patient_id, status', 'PARTITION BY status'],
    ['runs follow visit order, not booking order', 'ORDER BY appt_time)', 'ORDER BY appt_id)'],
    ['runs are per patient', 'GROUP BY patient_id, rn_all - rn_status', 'GROUP BY rn_all - rn_status']],
  hints: [
    'Two row numbers: one over all of a patient\'s appointments, one over their appointments with the same status. Inside a run of no-shows both go up by one, so their difference is constant. Drop the cancellations before numbering, so they can\'t break a run.',
    '<code>WITH numbered AS (SELECT …, ROW_NUMBER() OVER (PARTITION BY patient_id ORDER BY appt_time) AS rn_all, ROW_NUMBER() OVER (PARTITION BY patient_id, status ORDER BY appt_time) AS rn_status FROM appointments WHERE ___) SELECT … FROM numbered WHERE status = \'no_show\' GROUP BY patient_id, ___ HAVING ___</code>',
    '<code>GROUP BY patient_id, rn_all - rn_status HAVING COUNT(*) &gt;= 3</code>. Filter to no-shows <em>after</em> numbering: if you keep only no-shows first, every no-show looks consecutive and completed visits no longer break anything.'
  ],
  explain: 'With "same value in a row" there are no dates to subtract, so you subtract two row numbers: one over every row, one within the value. Where you filter decides the rule: removing cancellations before numbering makes them invisible, and filtering to no-shows after numbering keeps completed visits as breaks. Number by appt_time: ids follow booking order.'
},
{
  id: 'web-sessions', title: 'Sessions per shopper', level: 'Medium', type: 'Sessionization', scenario: 'E-commerce · Brightcart',
  prompt: `<p>Brightcart groups page views into sessions: a visitor's session ends when they go more than 30 minutes without a page view, and their next view starts a new session. A view exactly 30 minutes after the previous one is in the same session. The tracker sometimes records the same view twice with the same timestamp.</p><p>For each visitor, return <code>visitor_id</code>, <code>sessions</code> and <code>avg_session_minutes</code>: the average time from a session's first view to its last view, in minutes, rounded to 1 decimal. A session with a single view lasts 0 minutes.</p><p>Order by <code>sessions</code> descending, then <code>visitor_id</code>.</p>`,
  setup: `
CREATE TABLE page_views (view_id INTEGER PRIMARY KEY, visitor_id INTEGER, viewed_at TEXT, page TEXT);
INSERT INTO page_views VALUES
 (1,101,'2025-05-12 09:00:00','home'),(2,101,'2025-05-12 09:10:00','search'),(3,101,'2025-05-12 09:40:00','product'),(4,101,'2025-05-12 10:20:00','product'),
 (5,101,'2025-05-12 10:25:20','cart'),
 (6,102,'2025-05-12 23:50:00','home'),(7,102,'2025-05-13 00:05:00','product'),(8,102,'2025-05-13 12:00:00','home'),
 (9,103,'2025-05-14 08:15:00','home'),
 (10,104,'2025-05-14 19:00:00','deals'),(11,104,'2025-05-14 19:12:30','product'),(12,104,'2025-05-14 19:12:30','product'),(13,104,'2025-05-15 07:30:00','home'),
 (14,104,'2025-05-15 07:31:10','product'),(15,104,'2025-05-16 21:00:00','home');`,
  ref: `WITH flagged AS (
  SELECT visitor_id, view_id, viewed_at,
         CASE WHEN TIMESTAMPDIFF(SECOND,
                     LAG(viewed_at) OVER (PARTITION BY visitor_id ORDER BY viewed_at, view_id),
                     viewed_at) <= 1800
              THEN 0 ELSE 1 END AS new_session
  FROM page_views
),
numbered AS (
  SELECT visitor_id, viewed_at,
         SUM(new_session) OVER (PARTITION BY visitor_id ORDER BY viewed_at, view_id) AS session_no
  FROM flagged
),
sessions AS (
  SELECT visitor_id, session_no,
         TIMESTAMPDIFF(SECOND, MIN(viewed_at), MAX(viewed_at)) / 60.0 AS minutes
  FROM numbered
  GROUP BY visitor_id, session_no
)
SELECT visitor_id,
       COUNT(*) AS sessions,
       ROUND(AVG(minutes), 1) AS avg_session_minutes
FROM sessions
GROUP BY visitor_id
ORDER BY sessions DESC, visitor_id;`,
  ordered: true,
  hidden: [
    { name: 'Visitor 105 views a page at 14:00:00 and the next at 14:30:00, exactly 30 minutes later', sql: `INSERT INTO page_views VALUES (16,105,'2025-05-20 14:00:00','home'),(17,105,'2025-05-20 14:30:00','cart');` },
    { name: 'Visitor 106\'s next view comes 30 minutes and 1 second later', sql: `INSERT INTO page_views VALUES (16,106,'2025-05-20 14:00:00','home'),(17,106,'2025-05-20 14:30:01','cart');` },
    { name: 'Visitor 107\'s next view comes 30 minutes and 40 seconds later', sql: `INSERT INTO page_views VALUES (16,107,'2025-05-20 14:00:00','home'),(17,107,'2025-05-20 14:30:40','cart');` },
    { name: 'Visitor 108 browses from 23:45 on May 31 to 00:10 on June 1 without a break', sql: `INSERT INTO page_views VALUES (16,108,'2025-05-31 23:45:00','home'),(17,108,'2025-06-01 00:05:00','search'),(18,108,'2025-06-01 00:10:00','product');` },
    { name: 'Visitor 109\'s views were stored out of time order: view 30 is at 10:50, views 31 and 32 at 10:00 and 10:25', sql: `INSERT INTO page_views VALUES (30,109,'2025-05-21 10:50:00','cart'),(31,109,'2025-05-21 10:00:00','home'),(32,109,'2025-05-21 10:25:00','product');` },
    { name: 'Visitors 110 and 111 shop at the same time: 110 views at 10:00, 10:20 and 11:05, and 111 at 10:10 and 10:50', sql: `INSERT INTO page_views VALUES (16,110,'2025-05-22 10:00:00','home'),(17,111,'2025-05-22 10:10:00','home'),(18,110,'2025-05-22 10:20:00','search'),(19,111,'2025-05-22 10:50:00','cart'),(20,110,'2025-05-22 11:05:00','cart');` },
    { name: '700 visitors and about 11,000 page views in May and June 2025, with gaps of exactly 30:00 and 30:01, sessions across midnight, and double-tracked views', build: g => {
      const rows = [], ts = (d, s) => { const t = new Date(Date.parse(d + 'T00:00:00Z') + s * 1000).toISOString(); return t.slice(0, 10) + ' ' + t.slice(11, 19); };
      for (let v = 0; v < 700; v++) {
        // One clock per visitor, counted in seconds from the first day's midnight, so every gap below is the real gap between two views.
        const day = g.date('2025-05-01', '2025-06-15');
        let sec = 60 * g.int(0, 1439);
        for (let s = g.weighted([[1, 40], [2, 25], [3, 15], [g.int(4, 9), 20]]); s > 0; s--) {
          for (let k = g.weighted([[1, 25], [g.int(2, 6), 50], [g.int(7, 25), 25]]); k > 0; k--) {
            const at = ts(day, sec);
            rows.push([0, 2000 + v, at, g.pick(['home', 'search', 'product', 'cart', 'checkout', 'deals'])]);
            if (g.chance(0.04)) rows.push([0, 2000 + v, at, 'product']);
            if (k > 1) sec += g.chance(0.08) ? g.pick([1800, 1740, 1860]) : 60 * g.int(0, 15);
          }
          sec += g.chance(0.12) ? g.pick([1801, 1830, 1860]) : g.int(2000, 150000);
        }
      }
      return g.insert('page_views', g.shuffle(rows).map((r, i) => (r[0] = 1000 + i, r)));
    } }
  ],
  muts: [['exactly 30 minutes is the same session', '<= 1800', '< 1800'], ['30 minutes and 1 second is a new session', '<= 1800', '<= 1801'],
    ['each visitor\'s own previous view', 'LAG(viewed_at) OVER (PARTITION BY visitor_id ORDER BY viewed_at, view_id)', 'LAG(viewed_at) OVER (ORDER BY viewed_at, view_id)'],
    ['views in time order, not id order', 'ORDER BY viewed_at, view_id)', 'ORDER BY view_id)'],
    ['sessions are numbered per visitor', 'SUM(new_session) OVER (PARTITION BY visitor_id ORDER BY viewed_at', 'SUM(new_session) OVER (ORDER BY viewed_at'],
    ['a gap over 30 minutes starts a new session', 'THEN 0 ELSE 1 END', 'THEN 0 ELSE 0 END'],
    ['session length is first view to last view', 'MIN(viewed_at), MAX(viewed_at)', 'MIN(viewed_at), MIN(viewed_at)']],
  hints: [
    'Flag each view that starts a session (no previous view, or more than 30 minutes since it), then a running total of the flags numbers the sessions. Group by that number.',
    '<code>WITH flagged AS (SELECT …, CASE WHEN TIMESTAMPDIFF(SECOND, LAG(viewed_at) OVER (PARTITION BY visitor_id ORDER BY viewed_at, view_id), viewed_at) &lt;= 1800 THEN 0 ELSE 1 END AS new_session FROM page_views), numbered AS (SELECT …, SUM(new_session) OVER (PARTITION BY visitor_id ORDER BY viewed_at, view_id) AS session_no FROM flagged), sessions AS (…) SELECT …</code>',
    'Compare seconds, not minutes: <code>TIMESTAMPDIFF(MINUTE, …)</code> truncates 30:40 to 30, which would keep visitor 107 in one session. Partition both windows by visitor, and order both by <code>viewed_at, view_id</code>. Divide seconds by <code>60.0</code>, not 60: integer ÷ integer truncates here.'
  ],
  explain: 'Sessionization is gaps and islands where "consecutive" means "close enough": there\'s nothing constant to subtract, so flag each session\'s first view and number the sessions with a running SUM. The first view has no previous view, so the CASE falls to ELSE and starts session 1. A double-tracked view has a 0-second gap and joins its twin\'s session. Order every window by viewed_at, view_id so LAG and the running SUM see the twins in the same order.'
},
{
  id: 'paid-month-runs', title: 'Longest run of paid months', level: 'Medium', type: 'Consecutive months', scenario: 'SaaS · TaskPilot',
  prompt: `<p>TaskPilot workspaces pay monthly. A workspace that upgrades mid-month pays twice that month (a prorated charge), and a workspace that lapses can come back later.</p><p>For each workspace, find its longest run of consecutive calendar months with at least one payment. Return <code>workspace_id</code>, <code>run_start</code> and <code>run_end</code> (the run's first and last months, as <code>'YYYY-MM'</code>) and <code>months</code>. If a workspace has two runs of the same length, report the more recent one.</p><p>Order by <code>months</code> descending, then <code>workspace_id</code>.</p>`,
  setup: `
CREATE TABLE payments (payment_id INTEGER PRIMARY KEY, workspace_id INTEGER, paid_on TEXT, amount INTEGER);
INSERT INTO payments VALUES
 (1,1,'2024-10-03',49),(2,1,'2024-11-03',49),(3,1,'2024-11-18',25),(4,1,'2024-12-03',99),(5,1,'2025-01-03',99),(6,1,'2025-02-03',99),
 (7,1,'2025-04-03',99),(8,1,'2025-05-03',99),(9,1,'2025-06-03',99),
 (10,2,'2024-09-15',29),(11,2,'2024-10-15',29),(12,2,'2024-11-15',29),(13,2,'2025-01-15',29),(14,2,'2025-02-15',29),(15,2,'2025-03-15',29),
 (16,3,'2025-02-20',199),
 (17,4,'2024-11-28',49),(18,4,'2024-12-28',49),(19,4,'2025-01-28',49),(20,4,'2025-02-28',49),
 (21,5,'2025-01-09',29),(22,5,'2025-03-09',29),(23,5,'2025-05-09',29);`,
  ref: `WITH paid_months AS (
  SELECT DISTINCT workspace_id,
         DATE_FORMAT(paid_on, '%Y-%m') AS month,
         YEAR(paid_on) * 12 + MONTH(paid_on) AS month_no
  FROM payments
),
runs AS (
  SELECT workspace_id, MIN(month) AS run_start, MAX(month) AS run_end, COUNT(*) AS months
  FROM (
    SELECT workspace_id, month, month_no,
           month_no - ROW_NUMBER() OVER (PARTITION BY workspace_id ORDER BY month_no) AS grp
    FROM paid_months
  ) t
  GROUP BY workspace_id, grp
),
ranked AS (
  SELECT workspace_id, run_start, run_end, months,
         ROW_NUMBER() OVER (PARTITION BY workspace_id ORDER BY months DESC, run_start DESC) AS pos
  FROM runs
)
SELECT workspace_id, run_start, run_end, months
FROM ranked
WHERE pos = 1
ORDER BY months DESC, workspace_id;`,
  ordered: true,
  hidden: [
    { name: 'Workspace 6 pays on 2024-01-31, 2024-02-29 and 2024-03-31: three consecutive months, on different days of the month', sql: `INSERT INTO payments VALUES (24,6,'2024-01-31',49),(25,6,'2024-02-29',49),(26,6,'2024-03-31',49);` },
    { name: 'Workspace 7 pays in February 2025, twice in March 2025 (an upgrade) and in April 2025', sql: `INSERT INTO payments VALUES (24,7,'2025-02-10',29),(25,7,'2025-03-10',29),(26,7,'2025-03-22',40),(27,7,'2025-04-10',69);` },
    { name: 'Workspace 8 has two 2-month runs, July to August 2024 and October to November 2024', sql: `INSERT INTO payments VALUES (24,8,'2024-07-01',99),(25,8,'2024-08-01',99),(26,8,'2024-10-01',99),(27,8,'2024-11-01',99);` },
    { name: 'Workspace 9 pays in December 2023 and January 2024, then in December 2024 and January 2025', sql: `INSERT INTO payments VALUES (24,9,'2023-12-05',49),(25,9,'2024-01-05',49),(26,9,'2024-12-05',49),(27,9,'2025-01-05',49);` },
    { name: '400 workspaces and about 8,000 payments from 2023 to mid 2025, with lapses, comebacks, upgrades and month-end billing days', build: g => {
      const rows = [];
      for (let w = 0; w < 400; w++) {
        let y = 2023, m = g.int(1, 12);
        const day = g.pick([1, 5, 15, 28, 29, 30, 31]), plan = g.pick([29, 49, 99, 199]);
        while (y * 12 + m <= 2025 * 12 + 6) {
          const last = new Date(Date.UTC(y, m, 0)).getUTCDate(), d = `${y}-${g.pad(m)}-${g.pad(Math.min(day, last))}`;
          rows.push([0, 3000 + w, d, plan]);
          if (g.chance(0.05)) rows.push([0, 3000 + w, `${y}-${g.pad(m)}-${g.pad(g.int(1, last))}`, g.int(5, 80)]);
          const step = g.chance(0.1) ? g.int(2, 6) : 1;
          m += step; while (m > 12) { m -= 12; y++; }
        }
      }
      return g.insert('payments', g.shuffle(rows).map((r, i) => (r[0] = 1000 + i, r)));
    } }
  ],
  muts: [['a month with two payments counts once', 'SELECT DISTINCT workspace_id,', 'SELECT workspace_id,'],
    ['consecutive across a year end', 'YEAR(paid_on) * 12 + MONTH(paid_on)', 'MONTH(paid_on)'],
    ['each workspace\'s months are numbered separately', 'PARTITION BY workspace_id ORDER BY month_no) AS grp', 'ORDER BY month_no) AS grp'],
    ['the longest run', 'ORDER BY months DESC, run_start DESC', 'ORDER BY run_start DESC'],
    ['on a tie, the more recent run', 'run_start DESC) AS pos', 'run_start) AS pos'],
    ['one row per workspace', 'WHERE pos = 1', 'WHERE pos >= 1']],
  hints: [
    'Turn each payment into a month number that goes up by exactly 1 from one month to the next, including from December to January. Then it\'s the usual trick: month number minus row number labels each run.',
    '<code>WITH paid_months AS (SELECT DISTINCT workspace_id, DATE_FORMAT(paid_on, \'%Y-%m\') AS month, YEAR(paid_on) * 12 + MONTH(paid_on) AS month_no FROM payments), runs AS (… GROUP BY workspace_id, month_no - ROW_NUMBER() …), ranked AS (SELECT …, ROW_NUMBER() OVER (PARTITION BY workspace_id ORDER BY ___) AS pos FROM runs) SELECT … WHERE pos = 1</code>',
    '<code>ROW_NUMBER() OVER (PARTITION BY workspace_id ORDER BY months DESC, run_start DESC)</code>. <code>MONTH(paid_on) - rn</code> drops from 12 to 1 at every New Year, and <code>DATE_SUB(paid_on, INTERVAL rn MONTH)</code> breaks when the billing day moves (January 31, February 29). Truncate to the month first.'
  ],
  explain: 'The trick needs a number that rises by exactly one per step. For days that\'s the date; for months, YEAR * 12 + MONTH (or the month\'s first day, shifted with INTERVAL rn MONTH). Drop the day of the month, and duplicate months with DISTINCT, before you subtract. Picking one run per workspace is then a ranking problem, with the tie-break pointing at the more recent run.'
},
{
  id: 'coverage-episodes', title: 'Continuous coverage episodes', level: 'Hard', type: 'Merging date ranges', scenario: 'Health insurance · Meridian Health Plan',
  prompt: `<p>Meridian Health Plan stores each member's enrollments as date ranges (<code>start_date</code> to <code>end_date</code>, both inclusive). Plan changes, retroactive enrollments and duplicate records mean ranges can overlap, sit inside each other, or follow on the next day.</p><p>Merge each member's enrollments into continuous coverage episodes. Ranges that overlap or are adjacent (one ends the day before the next starts) belong to the same episode. A single uncovered day starts a new episode.</p><p>Return <code>member_id</code>, <code>episode_start</code>, <code>episode_end</code> and <code>covered_days</code> (days in the episode, counting both ends).</p><p>Order by <code>member_id</code>, then <code>episode_start</code> descending (most recent first).</p>`,
  setup: `
CREATE TABLE enrollments (enrollment_id INTEGER PRIMARY KEY, member_id INTEGER, start_date TEXT, end_date TEXT);
INSERT INTO enrollments VALUES
 (1,1,'2024-01-01','2024-03-31'),(2,1,'2024-04-01','2024-12-31'),(3,1,'2025-02-01','2025-06-30'),
 (4,2,'2024-01-01','2024-12-31'),(5,2,'2024-03-01','2024-03-31'),(6,2,'2024-06-01','2025-03-31'),
 (7,3,'2024-05-01','2024-05-31'),(8,3,'2024-06-02','2024-06-30'),
 (9,4,'2024-09-15','2025-09-14');`,
  ref: `WITH prior AS (
  SELECT member_id, enrollment_id, start_date, end_date,
         MAX(end_date) OVER (PARTITION BY member_id ORDER BY start_date, end_date, enrollment_id
                             ROWS BETWEEN UNBOUNDED PRECEDING AND 1 PRECEDING) AS covered_through
  FROM enrollments
),
flagged AS (
  SELECT member_id, enrollment_id, start_date, end_date,
         CASE WHEN start_date <= DATE_ADD(covered_through, INTERVAL 1 DAY) THEN 0 ELSE 1 END AS new_episode
  FROM prior
),
numbered AS (
  SELECT member_id, start_date, end_date,
         SUM(new_episode) OVER (PARTITION BY member_id ORDER BY start_date, end_date, enrollment_id) AS episode_no
  FROM flagged
)
SELECT member_id,
       MIN(start_date) AS episode_start,
       MAX(end_date) AS episode_end,
       DATEDIFF(MAX(end_date), MIN(start_date)) + 1 AS covered_days
FROM numbered
GROUP BY member_id, episode_no
ORDER BY member_id, episode_start DESC;`,
  ordered: true,
  hidden: [
    { name: 'Member 5\'s coverage ends 2024-02-28 and restarts 2024-03-01, leaving February 29 (a leap day) uncovered', sql: `INSERT INTO enrollments VALUES (10,5,'2023-09-01','2024-02-28'),(11,5,'2024-03-01','2024-08-31');` },
    { name: 'Member 6 is covered December 1 to 31, 2024 and January 1 to March 31, 2025', sql: `INSERT INTO enrollments VALUES (10,6,'2024-12-01','2024-12-31'),(11,6,'2025-01-01','2025-03-31');` },
    { name: 'Member 7\'s enrollment is recorded twice (enrollments 10 and 11, same dates)', sql: `INSERT INTO enrollments VALUES (10,7,'2024-02-01','2024-07-31'),(11,7,'2024-02-01','2024-07-31'),(12,7,'2024-09-01','2024-10-31');` },
    { name: 'Member 8\'s retroactive enrollment 30 (January to June 2025) was entered after enrollment 20 (July to December 2025)', sql: `INSERT INTO enrollments VALUES (30,8,'2025-01-01','2025-06-30'),(20,8,'2025-07-01','2025-12-31'),(25,8,'2024-06-01','2024-11-30');` },
    { name: 'Member 9 has a long enrollment for 2024 that contains a short one, and a third that starts in June 2024 and ends in 2025', sql: `INSERT INTO enrollments VALUES (10,9,'2024-01-01','2024-12-31'),(11,9,'2024-02-01','2024-02-29'),(12,9,'2024-06-01','2025-04-30');` },
    { name: '1,200 members and about 3,500 enrollments from 2022 to 2025: plan changes, overlaps, nested ranges, duplicates and gaps of exactly one day', build: g => {
      const rows = [];
      for (let m = 0; m < 1200; m++) {
        let start = g.date('2022-01-01', '2023-06-30');
        for (let k = g.weighted([[1, 25], [2, 30], [3, 25], [g.int(4, 7), 20]]); k > 0 && start <= '2025-12-31'; k--) {
          const end = g.addDays(start, g.int(28, 400));
          rows.push([0, 4000 + m, start, end]);
          if (g.chance(0.05)) rows.push([0, 4000 + m, start, end]);
          if (g.chance(0.1)) rows.push([0, 4000 + m, g.addDays(start, g.int(0, 20)), g.addDays(start, g.int(21, 27))]);
          start = g.addDays(end, g.weighted([[1, 35], [2, 12], [g.int(-60, 0), 25], [g.int(3, 200), 28]]));
        }
      }
      return g.insert('enrollments', g.shuffle(rows).map((r, i) => (r[0] = 1000 + i, r)));
    } }
  ],
  muts: [['adjacent ranges are one episode', 'start_date <= DATE_ADD(covered_through, INTERVAL 1 DAY)', 'start_date <= covered_through'],
    ['one uncovered day starts a new episode', 'INTERVAL 1 DAY', 'INTERVAL 2 DAY'],
    ['compare with the furthest end so far, not just the previous range', 'MAX(end_date) OVER (PARTITION BY member_id ORDER BY start_date, end_date, enrollment_id\n                             ROWS BETWEEN UNBOUNDED PRECEDING AND 1 PRECEDING)', 'LAG(end_date) OVER (PARTITION BY member_id ORDER BY start_date, end_date, enrollment_id)'],
    ['ranges in date order, not id order', 'ORDER BY start_date, end_date, enrollment_id', 'ORDER BY enrollment_id'],
    ['each member\'s own coverage', 'MAX(end_date) OVER (PARTITION BY member_id ORDER BY', 'MAX(end_date) OVER (ORDER BY'],
    ['episodes are numbered per member', 'SUM(new_episode) OVER (PARTITION BY member_id ORDER BY', 'SUM(new_episode) OVER (ORDER BY'],
    ['covered days count both ends', 'MIN(start_date)) + 1', 'MIN(start_date))']],
  hints: [
    'Sort each member\'s ranges by start date. A range starts a new episode only if it starts more than one day after <em>everything before it</em> has ended. Flag those starts, then number the episodes with a running total.',
    '<code>WITH prior AS (SELECT …, MAX(end_date) OVER (PARTITION BY member_id ORDER BY start_date, end_date, enrollment_id ROWS BETWEEN UNBOUNDED PRECEDING AND 1 PRECEDING) AS covered_through FROM enrollments), flagged AS (… CASE WHEN ___ THEN 0 ELSE 1 END AS new_episode …), numbered AS (… SUM(new_episode) OVER (…) AS episode_no …) SELECT … GROUP BY member_id, episode_no</code>',
    '<code>CASE WHEN start_date &lt;= DATE_ADD(covered_through, INTERVAL 1 DAY) THEN 0 ELSE 1 END</code>. Don\'t use <code>LAG(end_date)</code>: member 2\'s March enrollment ends before June, but the full-year 2024 enrollment still covers June, so LAG would split one episode in two.'
  ],
  explain: 'Merging ranges is sessionization with a twist: compare each range with the furthest end of all earlier ranges, not just the previous one, because a long range can swallow several short ones. A running MAX over the rows before the current one gives that. Adjacent ranges merge; one uncovered day splits. Order both windows by start_date, end_date, enrollment_id, so duplicate records always get the same order.'
},
{
  id: 'therapy-persistence', title: '180-day persistence on new prescriptions', level: 'Hard', type: 'Persistence', scenario: 'Pharmacy · CareScript',
  prompt: `<p>CareScript measures persistence: do patients who start a medication stay on it? Each fill covers <code>days_supply</code> days starting on <code>fill_date</code> (a 30-day fill on March 1 covers March 1 to March 30). An early refill doesn't push the supply forward: coverage simply runs through the latest supply end so far. A patient never fills the same drug twice on one day.</p><p>A patient <em>starts</em> a drug on their first fill of it. They stay on therapy as long as there are never more than 30 days in a row without supply before their next fill; a longer break ends their first course of therapy. They are <em>persistent</em> if that first course has supply through at least day 180 (the start date plus 179 days).</p><p>For patients who started a drug between 2025-01-01 and 2025-03-31 (inclusive), return, per <code>drug</code>: <code>new_starts</code>, <code>persistent</code> and <code>persistence_pct</code>, the share of new starts who were persistent, as a percentage rounded to 1 decimal.</p><p>Order by <code>persistence_pct</code> descending, then <code>drug</code>.</p>`,
  setup: `
CREATE TABLE fills (patient_id INTEGER, drug TEXT, fill_date TEXT, days_supply INTEGER);
INSERT INTO fills VALUES
 (1,'Metformin','2025-01-10',90),(1,'Metformin','2025-04-20',90),
 (2,'Metformin','2025-02-01',30),(2,'Metformin','2025-04-15',30),(2,'Metformin','2025-05-15',30),(2,'Metformin','2025-06-14',90),
 (3,'Metformin','2024-11-15',90),(3,'Metformin','2025-02-20',90),
 (4,'Atorvastatin','2025-03-31',90),(4,'Atorvastatin','2025-07-28',90),
 (5,'Atorvastatin','2025-01-01',60),(5,'Atorvastatin','2025-02-15',60),(5,'Atorvastatin','2025-05-20',120),
 (6,'Lisinopril','2025-04-01',90),
 (1,'Lisinopril','2025-01-05',30),(1,'Lisinopril','2025-02-04',30),(1,'Lisinopril','2025-03-06',30),(1,'Lisinopril','2025-04-05',30),
 (1,'Lisinopril','2025-05-05',30),(1,'Lisinopril','2025-06-04',30),
 (7,'Lisinopril','2025-02-10',30),
 (8,'Lisinopril','2025-03-01',90),(8,'Lisinopril','2025-06-10',90);`,
  ref: `WITH supply AS (
  SELECT patient_id, drug, fill_date,
         DATE_ADD(fill_date, INTERVAL days_supply - 1 DAY) AS supply_end
  FROM fills
),
prior AS (
  SELECT patient_id, drug, fill_date, supply_end,
         MAX(supply_end) OVER (PARTITION BY patient_id, drug ORDER BY fill_date
                               ROWS BETWEEN UNBOUNDED PRECEDING AND 1 PRECEDING) AS covered_through
  FROM supply
),
courses AS (
  SELECT patient_id, drug, fill_date, supply_end,
         SUM(CASE WHEN fill_date <= DATE_ADD(covered_through, INTERVAL 31 DAY) THEN 0 ELSE 1 END)
           OVER (PARTITION BY patient_id, drug ORDER BY fill_date ROWS UNBOUNDED PRECEDING) AS course_no
  FROM prior
),
first_course AS (
  SELECT patient_id, drug,
         MIN(fill_date) AS start_date,
         MAX(supply_end) AS covered_until
  FROM courses
  WHERE course_no = 1
  GROUP BY patient_id, drug
),
flagged AS (
  SELECT drug,
         CASE WHEN covered_until >= DATE_ADD(start_date, INTERVAL 179 DAY) THEN 1 ELSE 0 END AS is_persistent
  FROM first_course
  WHERE start_date >= '2025-01-01' AND start_date < '2025-04-01'
)
SELECT drug,
       COUNT(*) AS new_starts,
       SUM(is_persistent) AS persistent,
       ROUND(100.0 * SUM(is_persistent) / COUNT(*), 1) AS persistence_pct
FROM flagged
GROUP BY drug
ORDER BY persistence_pct DESC, drug;`,
  ordered: true,
  hidden: [
    { name: 'Patient 10 starts Metformin on 2025-01-01, the first day of the window, with a 365-day fill', sql: `INSERT INTO fills VALUES (10,'Metformin','2025-01-01',365);` },
    { name: 'Levothyroxine: patient 11 starts on 2025-04-01 and patient 12 on 2024-12-31, just outside the window; patient 13 starts on 2025-02-01', sql: `INSERT INTO fills VALUES (11,'Levothyroxine','2025-04-01',90),(11,'Levothyroxine','2025-06-30',90),(12,'Levothyroxine','2024-12-31',90),(12,'Levothyroxine','2025-03-31',90),(13,'Levothyroxine','2025-02-01',30);` },
    { name: 'Patient 14\'s next Amlodipine fill comes after exactly 30 days without supply; patient 15\'s after 31', sql: `INSERT INTO fills VALUES (14,'Amlodipine','2025-01-15',90),(14,'Amlodipine','2025-05-15',90),(15,'Amlodipine','2025-01-15',90),(15,'Amlodipine','2025-05-16',90);` },
    { name: 'Sertraline: patient 16\'s supply runs through day 179 (fills of 90 and 89 days), patient 17\'s through day 180', sql: `INSERT INTO fills VALUES (16,'Sertraline','2025-02-01',90),(16,'Sertraline','2025-05-02',89),(17,'Sertraline','2025-02-01',90),(17,'Sertraline','2025-05-02',90);` },
    { name: 'Patient 18 refills Atorvastatin early: 90 days on January 10, 30 days on February 1, then the next fill on May 1', sql: `INSERT INTO fills VALUES (18,'Atorvastatin','2025-01-10',90),(18,'Atorvastatin','2025-02-01',30),(18,'Atorvastatin','2025-05-01',90),(18,'Atorvastatin','2025-07-30',90);` },
    { name: '1,500 patients and about 10,000 fills of 6 drugs from July 2024 to December 2025, with early refills, late refills around the 30-day grace period, and restarts', build: g => {
      const rows = [];
      for (let p = 0; p < 1500; p++) {
        for (const drug of g.shuffle(DRUGS).slice(0, g.weighted([[1, 60], [2, 30], [3, 10]]))) {
          let d = g.chance(0.04) ? g.pick(['2024-12-31', '2025-01-01', '2025-03-31', '2025-04-01']) : g.date('2024-07-01', '2025-06-30');
          const lapse = g.pick([0.05, 0.15, 0.3]);
          for (let k = g.int(1, 10); k > 0 && d <= '2025-12-31'; k--) {
            const s = g.weighted([[30, 55], [90, 40], [g.int(14, 120), 5]]);
            rows.push([5000 + p, drug, d, s]);
            const gap = g.chance(lapse) ? g.weighted([[g.int(31, 120), 60], [g.pick([30, 31, 32]), 40]]) : g.chance(0.15) ? -g.int(1, 15) : g.chance(0.1) ? g.pick([29, 30, 31]) : g.int(0, 12);
            d = g.addDays(d, Math.max(1, s + gap));
          }
        }
      }
      return g.insert('fills', g.shuffle(rows));
    } }
  ],
  muts: [['new starts from January 1', "start_date >= '2025-01-01' AND ", ''], ['new starts through March 31', " AND start_date < '2025-04-01'", ''],
    ['a start is the first fill ever, not the first in the window', 'WHERE course_no = 1', 'WHERE fill_date >= \'2025-01-01\''],
    ['only the first course counts', '\n  WHERE course_no = 1', ''],
    ['30 days without supply is allowed', 'INTERVAL 31 DAY', 'INTERVAL 30 DAY'], ['31 days without supply ends the course', 'INTERVAL 31 DAY', 'INTERVAL 32 DAY'],
    ['supply through day 180 is enough', 'INTERVAL 179 DAY', 'INTERVAL 180 DAY'], ['supply through day 179 is not enough', 'INTERVAL 179 DAY', 'INTERVAL 178 DAY'],
    ['a fill covers its own first day', 'INTERVAL days_supply - 1 DAY', 'INTERVAL days_supply DAY'],
    ['an early refill doesn\'t shorten coverage', 'MAX(supply_end) OVER (PARTITION BY patient_id, drug ORDER BY fill_date\n                               ROWS BETWEEN UNBOUNDED PRECEDING AND 1 PRECEDING)', 'LAG(supply_end) OVER (PARTITION BY patient_id, drug ORDER BY fill_date)'],
    ['each drug is tracked separately', 'PARTITION BY patient_id, drug', 'PARTITION BY patient_id']],
  hints: [
    'This is range merging with a grace period, followed by a cohort rate. Give each fill its supply end, compare each fill with the furthest supply end before it, and start a new course when the break is longer than 30 days. Then keep each patient-drug\'s first course, filter on its start date, and compute the rate.',
    '<code>supply</code> (DATE_ADD(fill_date, INTERVAL days_supply - 1 DAY)) → <code>prior</code> (running MAX of supply_end over earlier fills, per patient and drug) → <code>courses</code> (running SUM of a new-course flag) → <code>first_course</code> (course_no = 1: start date and covered-until) → <code>flagged</code> (filter the start window, persistent flag) → final GROUP BY drug.',
    'Supply through March 1 and a fill on March 31 leaves March 2 to March 30 uncovered, which is 29 days. So the course continues when <code>fill_date &lt;= DATE_ADD(covered_through, INTERVAL 31 DAY)</code>. Persistent when <code>covered_until &gt;= DATE_ADD(start_date, INTERVAL 179 DAY)</code>.'
  ],
  explain: 'Persistence is a retention metric built on merged ranges: courses come from the same running-MAX pattern as coverage episodes, with a 30-day grace period instead of "adjacent". The window must see every fill, so filter on the first course\'s start only after building it. Most mistakes are off-by-one: a 30-day fill ends on day 30; N days without supply means the next fill is N + 1 days after the supply end; day 180 is the start plus 179.'
}
  ]
},
{
  id: 'window-details',
  title: 'Window details',
  blurb: 'Default frames and tied rows, ROWS vs RANGE, LAG and LEAD defaults: running totals, first and last values, records, calendar-day windows and percentiles with ties. Business questions at a pharmacy, a hospital, an online store, a SaaS app, an insurer and a clinic.',
  lesson: {
    intro: `<p>Every window function answers one question per row: <em>which rows do I look at?</em> Three clauses settle it, in this order.</p>
<ol>
  <li><b>PARTITION BY: whose rows.</b> The window never leaves the current row's partition. Leave it out and the whole result is one partition.</li>
  <li><b>ORDER BY: in what sequence.</b> It gives "before" and "after" a meaning. Rows that tie on every ORDER BY key are <em>peers</em>. <code>LAG(x, n, d)</code> and <code>LEAD(x, n, d)</code> step n rows back or ahead in this order and return d (NULL if you leave it out) when there is no such row: rows, not days or months.</li>
  <li><b>The frame: which part of the partition.</b> <code>ROWS</code> counts physical rows. <code>RANGE</code> measures distance in the ORDER BY value, so peers always enter together: over a date, <code>RANGE BETWEEN INTERVAL 6 DAY PRECEDING AND CURRENT ROW</code> means "the last 7 calendar days" (over a day number such as <code>TO_DAYS(d)</code>, it is <code>RANGE BETWEEN 6 PRECEDING AND CURRENT ROW</code>).</li>
</ol>
<p><b>The default frame is where answers go wrong.</b> With ORDER BY and no frame, it is <code>RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW</code>: everything up to the current row <em>and its peers</em>. Without ORDER BY, it is the whole partition. Only aggregates (<code>SUM</code>, <code>AVG</code>, <code>COUNT</code>, <code>MAX</code>…) and <code>FIRST_VALUE</code>, <code>LAST_VALUE</code> and <code>NTH_VALUE</code> use the frame. <code>ROW_NUMBER</code>, <code>RANK</code>, <code>NTILE</code>, <code>CUME_DIST</code>, <code>LAG</code> and <code>LEAD</code> ignore it.</p>
<p>Two habits fix most window bugs. Make the ORDER BY unique with a tie-break id, so there are no peers. Write the frame out whenever the function reads it.</p>`,
    setup: `
CREATE TABLE patient_ledger (entry_id INTEGER PRIMARY KEY, patient_id INTEGER, posted_on TEXT, amount INTEGER);
INSERT INTO patient_ledger VALUES
 (1,1,'2025-03-03',120),(2,1,'2025-03-03',-20),(3,1,'2025-03-10',80),(4,1,'2025-03-14',-100),
 (5,2,'2025-03-05',200),(6,2,'2025-03-12',-150),(7,2,'2025-03-12',-50);`,
    question: 'ClinicFlow posts charges (positive) and payments (negative) to patient ledgers, sometimes several a day. For each entry, show the balance after it, the net posted in the 7 calendar days ending that day, and the patient\'s current balance.',
    sql: `WITH default_frame AS (
  SELECT entry_id, patient_id, posted_on, amount,
         SUM(amount) OVER (PARTITION BY patient_id ORDER BY posted_on) AS balance_default
  FROM patient_ledger
),
row_frame AS (
  SELECT entry_id, patient_id, posted_on, amount, balance_default,
         SUM(amount) OVER (PARTITION BY patient_id ORDER BY posted_on, entry_id
                           ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS balance
  FROM default_frame
),
calendar_week AS (
  SELECT entry_id, patient_id, posted_on, amount, balance,
         SUM(amount) OVER (PARTITION BY patient_id ORDER BY posted_on
                           RANGE BETWEEN INTERVAL 6 DAY PRECEDING AND CURRENT ROW) AS net_7d
  FROM row_frame
),
latest AS (
  SELECT entry_id, patient_id, posted_on, amount, balance, net_7d,
         LAST_VALUE(balance) OVER (PARTITION BY patient_id ORDER BY posted_on, entry_id) AS last_default,
         LAST_VALUE(balance) OVER (PARTITION BY patient_id ORDER BY posted_on, entry_id
                                   ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING) AS current_balance
  FROM calendar_week
)
SELECT entry_id, patient_id, posted_on, amount, balance, net_7d, current_balance
FROM latest
ORDER BY patient_id, posted_on, entry_id;`,
    stepNotes: {
      default_frame: 'Step 1, the default frame: ORDER BY posted_on with no frame is RANGE up to the current row and its peers. Entries 1 and 2 share March 3, so both show 100, the balance after the whole day. Patient 2\'s two payments on March 12 both show 0.',
      row_frame: 'Step 2, make the order unique: ORDER BY posted_on, entry_id leaves no peers, and ROWS says "row by row" out loud. Entry 1 now shows 120, entry 2 shows 100. With a unique order, the default frame would give the same numbers; writing ROWS makes the intent plain.',
      calendar_week: 'Step 3, a calendar window: RANGE over a date measures days, not rows. On March 14, patient 1\'s window is March 8 to 14, so net_7d is 80 − 100 = −20; ROWS BETWEEN 6 PRECEDING would reach back to March 3 and give 80. Both March 3 rows show 100: a RANGE frame always takes the whole day.',
      latest: 'Step 4, LAST_VALUE reads the frame. Under the default frame the frame ends at the current row, so last_default just repeats each row\'s own balance. Extending the frame to UNBOUNDED FOLLOWING gives every row the partition\'s true last value: 80 for patient 1, 0 for patient 2.',
      '': 'Step 5, keep the columns the question asked for. Every row is still there: windows add columns, they never remove rows.'
    },
    outro: `<h3>Traps to check every time</h3>
<ul>
  <li><b>Ties in a running total.</b> <code>SUM(x) OVER (ORDER BY day)</code> gives every row of a day the whole day's total. Add a unique tie-break (<code>ORDER BY day, id</code>) or aggregate to one row per day first.</li>
  <li><b>LAST_VALUE and NTH_VALUE need a full frame.</b> Write <code>ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING</code>, or use <code>FIRST_VALUE</code> with the order reversed. Under the default frame, <code>NTH_VALUE(x, 2)</code> is NULL on the first row.</li>
  <li><b>"Before this row" excludes it.</b> A record must beat <code>MAX(x) OVER (… ROWS BETWEEN UNBOUNDED PRECEDING AND 1 PRECEDING)</code>. The default frame includes the current row.</li>
  <li><b>LAG means the previous row, not the previous period.</b> If a month can be missing, check that the previous row really is the month before, or join on month − 1. <code>LAG(x, 1, 0)</code> only covers the first row, not a gap.</li>
  <li><b>ROWS counts rows; days need RANGE.</b> "The last 7 days" over data with missing days is <code>RANGE BETWEEN INTERVAL 6 DAY PRECEDING AND CURRENT ROW</code>, or fill in the missing days first. An average over 7 calendar days divides by 7, not by the rows present.</li>
  <li><b>Windows run after WHERE.</b> Filter first and the window can't see the rows you removed. To show one week but look back further, compute the window in a CTE and filter outside it.</li>
  <li><b>Ties in percentiles.</b> <code>NTILE</code> splits tied rows across buckets. <code>CUME_DIST</code> and <code>PERCENT_RANK</code> keep them together, and they differ: CUME_DIST counts the row and its peers, PERCENT_RANK counts only the rows strictly below.</li>
  <li><b>Integer division.</b> <code>SUM(x) / 7</code> and <code>100 * a / b</code> can truncate. Write <code>7.0</code> and <code>100.0</code>.</li>
</ul>`
  },
  checks: [
    { id: 'wd-c1', q: 'A stay\'s unit moves, in time order: ED, ICU, Step-down. What does `LAST_VALUE(unit) OVER (PARTITION BY stay_id ORDER BY moved_at)` give on the ICU row?',
      choices: ['`\'Step-down\'`', '`\'ED\'`', '`\'ICU\'`', 'NULL'], answer: 2,
      why: 'With ORDER BY and no frame, the frame ends at the current row (and its peers). On the ICU row the last row of the frame is the ICU row itself. Add `ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING` to get \'Step-down\' on every row.' },
    { id: 'wd-c2', q: 'A store has daily rows for Jan 1, 2, 3, 8, 9, 10, 11, 12 and 13 (closed Jan 4–7). On the Jan 13 row, how many rows does `ROWS BETWEEN 6 PRECEDING AND CURRENT ROW` include, and how many does `RANGE BETWEEN INTERVAL 6 DAY PRECEDING AND CURRENT ROW` (Jan 7–13) include?',
      choices: ['7 and 6', '7 and 7', '6 and 6', '6 and 7'], answer: 0,
      why: 'ROWS counts 7 physical rows: Jan 3 and Jan 8–13, which reaches back 11 calendar days. RANGE measures the date, so the window Jan 7–13 holds only the 6 open days. Use RANGE (or fill in the closed days first) for calendar windows.' },
    { id: 'wd-c3', q: 'A customer\'s orders, by date: Jan 4, Jan 19 and Feb 2. What does `NTH_VALUE(order_date, 2) OVER (PARTITION BY customer_id ORDER BY order_date)` give on the Jan 4 row and on the Feb 2 row?',
      choices: ['Jan 19 and Jan 19', 'NULL and NULL', 'Jan 19 and NULL', 'NULL and Jan 19'], answer: 3,
      why: 'NTH_VALUE reads the frame, and the default frame ends at the current row. On Jan 4 the frame holds one row, so there is no second value yet: NULL. On Feb 2 it holds all three, so the second is Jan 19. Add `ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING` to get Jan 19 on every row, or use `LEAD(order_date)` on the first row.' },
    { id: 'wd-c4', q: 'Monthly revenue is in a CTE `m` with a row for every month of 2025. What does `SELECT month, LAG(revenue) OVER (ORDER BY month) AS prev_revenue FROM m WHERE month = \'2025-04\'` show for prev_revenue?',
      choices: ['March\'s revenue', 'NULL', 'April\'s revenue', 'An error'], answer: 1,
      why: 'WHERE runs before the window, so the window sees only the April row and there is no previous row. Compute the LAG in a CTE over all months, then filter to April outside it.' }
  ],
  followups: [
    { n: 1321, title: 'Restaurant Growth', slug: 'restaurant-growth' },
    { n: 579, title: 'Find Cumulative Salary of an Employee', slug: 'find-cumulative-salary-of-an-employee' },
    { n: 1204, title: 'Last Person to Fit in the Bus', slug: 'last-person-to-fit-in-the-bus' },
    { n: 2004, title: 'The Number of Seniors and Juniors to Join the Company', slug: 'the-number-of-seniors-and-juniors-to-join-the-company' }
  ],
  problems: [
{
  id: 'controlled-count', title: 'Running count of controlled substances', level: 'Easy', type: 'Running totals', scenario: 'Pharmacy · CareScript',
  prompt: `<p>Each CareScript pharmacy keeps a perpetual inventory of controlled substances: every dispense is logged, and at each shift change the pharmacist checks the shelf count against the quantity dispensed so far. The system logs <code>dispensed_at</code> to the minute, so two dispenses of the same drug can share a timestamp. Dispense ids are assigned when a row is entered, which isn't always in time order.</p><p>For every dispense, return <code>dispense_id</code>, <code>drug</code>, <code>dispensed_at</code>, <code>qty</code> and <code>running_qty</code>: the total quantity of that drug dispensed up to and including this dispense. When two dispenses of a drug share a timestamp, count the one with the lower <code>dispense_id</code> first.</p><p>Order by <code>drug</code>, then <code>dispensed_at</code>, then <code>dispense_id</code>.</p>`,
  setup: `
CREATE TABLE dispenses (dispense_id INTEGER, drug TEXT, dispensed_at TEXT, qty INTEGER);
INSERT INTO dispenses VALUES
 (1,'Oxycodone','2025-06-02 09:15',30),(2,'Morphine','2025-06-02 09:40',20),(3,'Oxycodone','2025-06-02 11:05',60),
 (4,'Oxycodone','2025-06-02 11:05',10),(5,'Morphine','2025-06-02 16:30',15),(6,'Oxycodone','2025-06-03 08:50',20),
 (7,'Morphine','2025-06-03 08:50',30),(8,'Oxycodone','2025-06-03 13:20',5);`,
  ref: `SELECT dispense_id,
       drug,
       dispensed_at,
       qty,
       SUM(qty) OVER (PARTITION BY drug ORDER BY dispensed_at, dispense_id) AS running_qty
FROM dispenses
ORDER BY drug, dispensed_at, dispense_id;`,
  ordered: true,
  hidden: [
    { name: 'Dispense 12 (Morphine at 08:10 on 2025-06-02) was entered late, after dispenses 2 and 5', sql: `INSERT INTO dispenses VALUES (12,'Morphine','2025-06-02 08:10',10);` },
    { name: 'Three Oxycodone dispenses share 2025-06-03 17:45 and were entered as ids 11, 9 and 10', sql: `INSERT INTO dispenses VALUES (11,'Oxycodone','2025-06-03 17:45',15),(9,'Oxycodone','2025-06-03 17:45',40),(10,'Oxycodone','2025-06-03 17:45',25);` },
    { name: 'About 3,400 dispenses of 6 controlled drugs from June to August 2025, logged to the minute; about 1 in 5 shares its minute with another dispense of the same drug, and ids are out of time order', build: g => {
      const rows = [];
      for (let i = 0; i < 3000; i++) {
        const drug = g.pick(CDRUGS);
        const at = g.date('2025-06-01', '2025-08-31') + ' ' + g.pad(g.int(8, 21)) + ':' + g.pad(g.int(0, 59));
        rows.push([0, drug, at, g.weighted([[g.int(1, 12) * 5, 80], [g.int(1, 4) * 30, 20]])]);
        if (g.chance(0.12)) rows.push([0, drug, at, g.int(1, 12) * 5]);
      }
      return g.insert('dispenses', g.shuffle(g.shuffle(rows).map((r, i) => (r[0] = 1000 + i, r))));
    } }
  ],
  muts: [['each drug has its own running total', 'PARTITION BY drug ', ''],
    ['tied timestamps are counted one at a time', 'ORDER BY dispensed_at, dispense_id)', 'ORDER BY dispensed_at)'],
    ['the lower dispense_id counts first', 'dispense_id) AS', 'dispense_id DESC) AS'],
    ['time order, not id order', 'ORDER BY dispensed_at, dispense_id)', 'ORDER BY dispense_id)']],
  hints: [
    'A running total is <code>SUM(qty) OVER (…)</code> with an ORDER BY. Look at dispenses 3 and 4: they share 11:05. What does the default frame do with them?',
    '<code>SUM(qty) OVER (PARTITION BY drug ORDER BY dispensed_at, ___) AS running_qty</code>',
    '<code>SUM(qty) OVER (PARTITION BY drug ORDER BY dispensed_at, dispense_id)</code>. With <code>ORDER BY dispensed_at</code> alone, dispenses 3 and 4 are peers, the default RANGE frame includes both, and each shows 100. The tie-break makes every row its own step.'
  ],
  explain: 'With ORDER BY and no frame, a window sums up to the current row and every row tied with it, so tied timestamps jump together. A unique ORDER BY (time, then id) removes the ties, and then the default frame behaves row by row; writing ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW says the same thing out loud. Order by time, not by id: ids follow data entry.'
},
{
  id: 'admit-discharge-unit', title: 'Admitting and discharge unit on every move (write the framed step)', level: 'Easy', type: 'First and last value', scenario: 'Hospital operations · Wardwise',
  prompt: `<p>Wardwise tracks bed flow: <code>unit_moves</code> has one row each time an inpatient stay moves into a unit, starting with the unit the patient was admitted to. The last move is the unit the patient was discharged from. No stay has two moves at the same <code>moved_at</code>, but move ids don't always follow time order.</p><p>Capacity planners want the moves of every stay that was discharged from a different unit than it was admitted to. For each of those moves, return <code>stay_id</code>, <code>unit</code>, <code>admit_unit</code> and <code>discharge_unit</code>.</p><p>Order by <code>stay_id</code>, then <code>moved_at</code> (it doesn't need to be in the output).</p><p>The last step is written for you. <b>Write the <code>framed</code> step</b>: run the starter first and look at <code>discharge_unit</code>.</p>`,
  setup: `
CREATE TABLE unit_moves (move_id INTEGER PRIMARY KEY, stay_id INTEGER, moved_at TEXT, unit TEXT);
INSERT INTO unit_moves VALUES
 (1,101,'2025-02-03 14:20','ED'),(2,101,'2025-02-03 19:05','ICU'),(3,101,'2025-02-06 10:30','Step-down'),
 (4,102,'2025-02-04 08:15','ED'),(5,102,'2025-02-04 12:40','Med-Surg'),
 (6,103,'2025-02-04 22:50','Med-Surg'),(7,103,'2025-02-05 09:10','Tele'),(8,103,'2025-02-07 15:00','Med-Surg'),
 (9,104,'2025-02-05 07:00','Med-Surg');`,
  starter: `WITH framed AS (
  -- Your step: on every move, the stay's first unit and its last unit.
  SELECT stay_id, moved_at, unit,
         FIRST_VALUE(unit) OVER (PARTITION BY stay_id ORDER BY moved_at) AS admit_unit,
         LAST_VALUE(unit) OVER (PARTITION BY stay_id ORDER BY moved_at) AS discharge_unit
  FROM unit_moves
)
SELECT stay_id, unit, admit_unit, discharge_unit
FROM framed
WHERE admit_unit <> discharge_unit
ORDER BY stay_id, moved_at;`,
  ref: `WITH framed AS (
  SELECT stay_id, moved_at, unit,
         FIRST_VALUE(unit) OVER (PARTITION BY stay_id ORDER BY moved_at) AS admit_unit,
         LAST_VALUE(unit) OVER (PARTITION BY stay_id ORDER BY moved_at
                                ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING) AS discharge_unit
  FROM unit_moves
)
SELECT stay_id, unit, admit_unit, discharge_unit
FROM framed
WHERE admit_unit <> discharge_unit
ORDER BY stay_id, moved_at;`,
  ordered: true,
  hidden: [
    { name: 'Stay 105\'s moves were entered out of order: ICU (move 21, 2025-02-08 03:00) has a lower id than ED (move 22, 2025-02-07 23:40)', sql: `INSERT INTO unit_moves VALUES (21,105,'2025-02-08 03:00','ICU'),(22,105,'2025-02-07 23:40','ED'),(23,105,'2025-02-10 11:00','Step-down');` },
    { name: 'Stay 106 is admitted to Med-Surg, goes to ICU on 2025-02-09 and is discharged from ICU', sql: `INSERT INTO unit_moves VALUES (24,106,'2025-02-08 16:00','Med-Surg'),(25,106,'2025-02-09 02:30','ICU');` },
    { name: '1,500 stays from January to March 2025 with 1 to 6 moves each; about 1 in 5 never moves and some return to their admitting unit; ids out of time order', build: g => {
      const units = ['ED', 'ICU', 'Step-down', 'Med-Surg', 'Tele', 'Ortho', 'Oncology', 'L&D'], rows = [];
      for (let s = 0; s < 1500; s++) {
        let t = Date.UTC(2025, 0, 1) + g.int(0, 89 * 24 * 60) * 60000, prev = null;
        const n = g.weighted([[1, 20], [2, 30], [3, 25], [4, 15], [g.int(5, 6), 10]]);
        const first = g.weighted([['ED', 60], ['Med-Surg', 15], ['L&D', 10], ['Ortho', 15]]);
        for (let k = 0; k < n; k++) {
          let unit = k === 0 ? first : k === n - 1 && g.chance(0.15) ? first : g.pick(units);
          if (unit === prev) unit = units[(units.indexOf(unit) + 1) % units.length];
          const d = new Date(t).toISOString();
          rows.push([0, 5000 + s, d.slice(0, 10) + ' ' + d.slice(11, 16), unit]);
          prev = unit;
          t += g.int(30, 6 * 24 * 60) * 60000;
        }
      }
      return g.insert('unit_moves', g.shuffle(rows).map((r, i) => (r[0] = 1000 + i, r)));
    } }
  ],
  muts: [['the stay\'s last unit, not the current row\'s', '\n                                ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING', ''],
    ['each stay separately', 'PARTITION BY stay_id ', ''],
    ['moves in time order, not id order', 'PARTITION BY stay_id ORDER BY moved_at', 'PARTITION BY stay_id ORDER BY move_id'],
    ['only stays that changed unit', 'WHERE admit_unit <> discharge_unit', 'WHERE 1 = 1']],
  hints: [
    'Run the step and compare <code>discharge_unit</code> with <code>unit</code>: they are always the same. LAST_VALUE reads the frame, and the default frame stops at the current row.',
    '<code>LAST_VALUE(unit) OVER (PARTITION BY stay_id ORDER BY moved_at ROWS BETWEEN ___ AND ___) AS discharge_unit</code>',
    '<code>ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING</code>. Or turn the order around: <code>FIRST_VALUE(unit) OVER (PARTITION BY stay_id ORDER BY moved_at DESC)</code>. FIRST_VALUE already works, because the first row is always in the frame.'
  ],
  explain: 'FIRST_VALUE, LAST_VALUE and NTH_VALUE return a row from the frame, and the default frame runs from the start of the partition to the current row. So FIRST_VALUE works by luck and LAST_VALUE quietly returns the current row. Extend the frame to UNBOUNDED FOLLOWING, or use FIRST_VALUE with the order reversed. Order by time, not by id: move ids follow data entry.'
},
{
  id: 'record-days', title: 'Record order days by region', level: 'Medium', type: 'Running max', scenario: 'E-commerce · Brightcart',
  prompt: `<p>Brightcart's growth team posts in its sales channel whenever a region has a record day: more orders than on any earlier day in that region. Matching the record isn't a new record, and a region's first day can't be one. <code>daily_orders</code> has one row per region per day with at least one order.</p><p>Return the records set in 2025 (days before 2025 still count as history): <code>region</code>, <code>order_date</code>, <code>order_count</code>, <code>previous_record</code> (the most orders on any earlier day in the region) and <code>pct_above</code>: how far the new record beats the previous one, as a percentage of the previous record, rounded to 1 decimal.</p><p>Order by <code>order_date</code>, then <code>region</code>.</p>`,
  setup: `
CREATE TABLE daily_orders (region TEXT, order_date TEXT, order_count INTEGER);
INSERT INTO daily_orders VALUES
 ('East','2024-12-29',12),('East','2024-12-31',15),('East','2025-01-02',14),('East','2025-01-03',18),('East','2025-01-06',18),('East','2025-01-07',21),('East','2025-01-08',9),
 ('West','2024-12-30',20),('West','2025-01-02',19),('West','2025-01-03',25),('West','2025-01-05',22),('West','2025-01-07',31),
 ('South','2025-01-04',7),('South','2025-01-05',11),('South','2025-01-07',10);`,
  ref: `WITH best_before AS (
  SELECT region, order_date, order_count,
         MAX(order_count) OVER (PARTITION BY region ORDER BY order_date
                                ROWS BETWEEN UNBOUNDED PRECEDING AND 1 PRECEDING) AS previous_record
  FROM daily_orders
)
SELECT region,
       order_date,
       order_count,
       previous_record,
       ROUND(100.0 * (order_count - previous_record) / previous_record, 1) AS pct_above
FROM best_before
WHERE order_count > previous_record
  AND order_date >= '2025-01-01'
ORDER BY order_date, region;`,
  ordered: true,
  hidden: [
    { name: 'North\'s best day was 40 orders on 2024-11-20; its best day of 2025 so far is 33 on 2025-01-05', sql: `INSERT INTO daily_orders VALUES ('North','2024-11-20',40),('North','2024-12-02',25),('North','2025-01-02',30),('North','2025-01-05',33);` },
    { name: 'Central launched on 2025-01-03 with 50 orders, then had 12 and 13', sql: `INSERT INTO daily_orders VALUES ('Central','2025-01-03',50),('Central','2025-01-04',12),('Central','2025-01-06',13);` },
    { name: 'Mountain sets records on 2024-12-31 (9 orders) and on 2025-01-01 (10)', sql: `INSERT INTO daily_orders VALUES ('Mountain','2024-12-20',6),('Mountain','2024-12-31',9),('Mountain','2025-01-01',10);` },
    { name: 'Pacific has had one day so far: 2025-01-08, with 17 orders', sql: `INSERT INTO daily_orders VALUES ('Pacific','2025-01-08',17);` },
    { name: '30 regions from September 2024 to June 2025: over 5,000 region-days, with ties on the record, missing days and rows loaded out of order', build: g => {
      const rows = [];
      MARKETS.forEach(r => {
        let base = g.int(5, 60), d = g.date('2024-09-01', '2024-12-31');
        while (d <= '2025-06-30') {
          base = Math.max(3, base + g.int(-2, 3));
          rows.push([r, d, g.chance(0.1) ? Math.round(base * 1.3) : Math.max(1, base + g.int(-12, 12))]);
          d = g.addDays(d, g.weighted([[1, 80], [2, 15], [g.int(3, 6), 5]]));
        }
      });
      return g.insert('daily_orders', g.shuffle(rows));
    } }
  ],
  muts: [['matching the record is not a new record', 'WHERE order_count > previous_record', 'WHERE order_count >= previous_record'],
    ['a region\'s first day is not a record', 'WHERE order_count > previous_record', 'WHERE order_count > COALESCE(previous_record, 0)'],
    ['earlier days only: the frame stops before the current row', 'ROWS BETWEEN UNBOUNDED PRECEDING AND 1 PRECEDING', 'ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW'],
    ['every earlier day, not just the day before', 'MAX(order_count) OVER (PARTITION BY region ORDER BY order_date\n                                ROWS BETWEEN UNBOUNDED PRECEDING AND 1 PRECEDING)', 'LAG(order_count) OVER (PARTITION BY region ORDER BY order_date)'],
    ['each region\'s own history', 'PARTITION BY region ', ''],
    ['records in 2025 only', "\n  AND order_date >= '2025-01-01'", ''],
    ['days before 2025 still count as history', 'FROM daily_orders\n)', "FROM daily_orders\n  WHERE order_date >= '2025-01-01'\n)"]],
  hints: [
    'For each day you need the best earlier day in the same region: a running MAX whose frame stops <em>before</em> the current row. Compute it over the whole history, then keep the 2025 days that beat it.',
    '<code>WITH best_before AS (SELECT region, order_date, order_count, MAX(order_count) OVER (PARTITION BY region ORDER BY order_date ROWS BETWEEN ___ AND ___) AS previous_record FROM daily_orders) SELECT … FROM best_before WHERE ___ ORDER BY order_date, region</code>',
    '<code>ROWS BETWEEN UNBOUNDED PRECEDING AND 1 PRECEDING</code>, then <code>WHERE order_count &gt; previous_record AND order_date &gt;= \'2025-01-01\'</code>. On a region\'s first day the frame is empty, MAX is NULL and the comparison is unknown, so the first day drops out by itself. With the default frame the max includes today, so no day can ever beat it.'
  ],
  explain: 'A high-water mark is a running MAX. To ask "did today beat every earlier day?", the frame must end one row before the current one; the default frame includes today, so nothing can beat it. The empty frame on a region\'s first day gives NULL, which no comparison passes. Compute the window over all history, then filter to 2025, or older records are forgotten.'
},
{
  id: 'frequent-ed', title: 'Three ED visits within 30 days', level: 'Medium', type: 'LAG with an offset', scenario: 'Hospital operations · Wardwise',
  prompt: `<p>Wardwise's care-management team calls patients who use the emergency department heavily. A visit triggers an alert when it is at least the patient's third ED visit within 30 days: the same patient's visit <em>two visits earlier</em> was at most 29 calendar days before it (so January 1 and January 30 are within 30 days; January 1 and January 31 are not). Compare calendar dates, not hours. A patient can return the same day, and each visit counts. No patient has two visits with the same <code>arrived_at</code>, but visit ids don't always follow time order.</p><p>For every visit that triggers an alert, return <code>patient_id</code>, <code>visit_id</code>, <code>arrived_at</code> and <code>days_span</code>: the calendar days from the visit two earlier to this one.</p><p>Order by <code>patient_id</code>, then <code>arrived_at</code>.</p>`,
  setup: `
CREATE TABLE ed_visits (visit_id INTEGER PRIMARY KEY, patient_id INTEGER, arrived_at TEXT);
INSERT INTO ed_visits VALUES
 (1,1,'2025-01-03 10:15'),(2,1,'2025-01-17 22:40'),(3,1,'2025-01-30 06:05'),(4,1,'2025-02-20 14:00'),
 (5,2,'2025-01-05 09:00'),(6,2,'2025-01-05 21:30'),(7,2,'2025-01-20 11:00'),(8,2,'2025-02-15 16:45'),
 (9,3,'2025-01-10 13:30'),(10,3,'2025-02-02 08:20'),
 (11,4,'2025-02-01 19:10'),(12,4,'2025-02-12 07:45'),(13,4,'2025-02-25 23:55'),(14,4,'2025-03-03 12:30');`,
  ref: `WITH lagged AS (
  SELECT patient_id, visit_id, arrived_at,
         LAG(arrived_at, 2) OVER (PARTITION BY patient_id ORDER BY arrived_at) AS two_back
  FROM ed_visits
)
SELECT patient_id,
       visit_id,
       arrived_at,
       DATEDIFF(arrived_at, two_back) AS days_span
FROM lagged
WHERE DATEDIFF(arrived_at, two_back) <= 29
ORDER BY patient_id, arrived_at;`,
  ordered: true,
  hidden: [
    { name: 'Patient 5 visits on 2025-03-01, 2025-03-14 and 2025-03-30: 29 days from the first to the third', sql: `INSERT INTO ed_visits VALUES (20,5,'2025-03-01 08:00'),(21,5,'2025-03-14 12:00'),(22,5,'2025-03-30 18:00');` },
    { name: 'Patient 6 visits on 2025-03-01, 2025-03-14 and 2025-03-31: 30 days from the first to the third', sql: `INSERT INTO ed_visits VALUES (20,6,'2025-03-01 08:00'),(21,6,'2025-03-14 12:00'),(22,6,'2025-03-31 07:00');` },
    { name: 'Patient 7 arrives at 22:00 on 2025-04-01 and at 08:00 on 2025-05-01, with a visit between: under 30 full days, but 30 calendar days', sql: `INSERT INTO ed_visits VALUES (20,7,'2025-04-01 22:00'),(21,7,'2025-04-15 10:00'),(22,7,'2025-05-01 08:00');` },
    { name: 'Patient 8\'s visits were entered out of order: visit 40 (2025-04-20) has a lower id than visits 41 (2025-04-02) and 42 (2025-04-10)', sql: `INSERT INTO ed_visits VALUES (40,8,'2025-04-20 15:00'),(41,8,'2025-04-02 09:30'),(42,8,'2025-04-10 20:15');` },
    { name: '900 patients and nearly 3,000 ED visits from November 2024 to April 2025: frequent users with clusters of visits, same-day returns, and ids out of time order', build: g => {
      const rows = [];
      for (let p = 0; p < 900; p++) {
        const heavy = g.chance(0.2), used = new Set();
        let d = g.date('2024-11-01', '2025-02-28');
        for (let k = heavy ? g.int(3, 14) : g.int(1, 4); k > 0 && d <= '2025-04-30'; k--) {
          let at;
          do at = d + ' ' + g.pad(g.int(0, 23)) + ':' + g.pad(g.int(0, 59)); while (used.has(at));
          used.add(at);
          rows.push([0, 1000 + p, at]);
          d = g.addDays(d, g.chance(0.08) ? 0 : heavy ? g.weighted([[g.int(1, 14), 60], [g.pick([28, 29, 30, 31]) - g.int(0, 15), 25], [g.int(15, 60), 15]]) : g.int(10, 90));
        }
      }
      return g.insert('ed_visits', g.shuffle(rows).map((r, i) => (r[0] = 1000 + i, r)));
    } }
  ],
  muts: [['the visit two before, not the one before', 'LAG(arrived_at, 2)', 'LAG(arrived_at, 1)'],
    ['the visit two before, not two after', 'LAG(arrived_at, 2)', 'LEAD(arrived_at, 2)'],
    ['29 days apart is within 30 days', '<= 29', '< 29'], ['30 days apart is not', '<= 29', '<= 30'],
    ['calendar days, not 24-hour periods', 'WHERE DATEDIFF(arrived_at, two_back) <= 29', 'WHERE TIMESTAMPDIFF(DAY, two_back, arrived_at) <= 29'],
    ['each patient\'s own visits', 'PARTITION BY patient_id ', ''],
    ['visits in time order, not id order', 'ORDER BY arrived_at) AS', 'ORDER BY visit_id) AS']],
  hints: [
    'Three visits within 30 days means: this visit and the one <em>two</em> before it are at most 29 days apart (the one in between is automatically inside). LAG takes an offset as its second argument.',
    '<code>WITH lagged AS (SELECT patient_id, visit_id, arrived_at, LAG(arrived_at, ___) OVER (PARTITION BY ___ ORDER BY ___) AS two_back FROM ed_visits) SELECT … FROM lagged WHERE DATEDIFF(___) &lt;= 29</code>',
    '<code>LAG(arrived_at, 2) OVER (PARTITION BY patient_id ORDER BY arrived_at)</code>, then <code>WHERE DATEDIFF(arrived_at, two_back) &lt;= 29</code>. DATEDIFF compares calendar dates; <code>TIMESTAMPDIFF(DAY, …)</code> counts full 24-hour periods and lets 10 p.m. on April 1 to 8 a.m. on May 1 through. A first or second visit has no visit two back, so two_back is NULL and the filter drops it.'
  ],
  explain: '"N events within D days" is a LAG with offset N − 1: compare each event with the one N − 1 rows earlier, and every event in between is inside the window automatically. LAG ignores frames, so ties and frames don\'t matter here, but the order does: time, not id. Count calendar days with DATEDIFF; the off-by-one is that 30 days from January 1 ends on January 30.'
},
{
  id: 'mrr-prev-month', title: 'Revenue change from the previous calendar month', level: 'Medium', type: 'Month over month', scenario: 'SaaS · TaskPilot',
  prompt: `<p>TaskPilot bills each workspace monthly, plus mid-month invoices when it adds seats. Workspaces can pause and skip months, and a paused month has no invoices.</p><p>For each workspace and each month it was invoiced, return <code>workspace_id</code>, <code>month</code> (<code>'YYYY-MM'</code>), <code>revenue</code> (the month's invoice total), <code>prev_revenue</code> (the workspace's revenue in the calendar month just before; 0 if it had no invoices that month) and <code>revenue_change</code> (<code>revenue</code> minus <code>prev_revenue</code>).</p><p>Order by <code>month</code>, then <code>workspace_id</code>.</p>`,
  setup: `
CREATE TABLE invoices (invoice_id INTEGER PRIMARY KEY, workspace_id INTEGER, invoice_date TEXT, amount INTEGER);
INSERT INTO invoices VALUES
 (1,1,'2025-01-05',400),(2,1,'2025-02-05',400),(3,1,'2025-02-18',100),(4,1,'2025-03-05',500),
 (5,2,'2025-01-12',250),(6,2,'2025-03-12',250),(7,2,'2025-04-12',300),
 (8,3,'2025-02-20',900),(9,3,'2025-03-20',600);`,
  ref: `WITH monthly AS (
  SELECT workspace_id,
         DATE_FORMAT(invoice_date, '%Y-%m') AS month,
         YEAR(invoice_date) * 12 + MONTH(invoice_date) AS month_no,
         SUM(amount) AS revenue
  FROM invoices
  GROUP BY workspace_id, DATE_FORMAT(invoice_date, '%Y-%m'), YEAR(invoice_date) * 12 + MONTH(invoice_date)
),
lagged AS (
  SELECT workspace_id, month, month_no, revenue,
         LAG(month_no) OVER (PARTITION BY workspace_id ORDER BY month_no) AS prev_month_no,
         LAG(revenue) OVER (PARTITION BY workspace_id ORDER BY month_no) AS prev_row_revenue
  FROM monthly
),
compared AS (
  SELECT workspace_id, month, revenue,
         CASE WHEN prev_month_no = month_no - 1 THEN prev_row_revenue ELSE 0 END AS prev_revenue
  FROM lagged
)
SELECT workspace_id, month, revenue, prev_revenue,
       revenue - prev_revenue AS revenue_change
FROM compared
ORDER BY month, workspace_id;`,
  ordered: true,
  hidden: [
    { name: 'Workspace 4 is invoiced in December 2024 and January 2025, across New Year', sql: `INSERT INTO invoices VALUES (10,4,'2024-12-09',700),(11,4,'2025-01-09',750);` },
    { name: 'Workspace 5 is invoiced in March 2024 and next in April 2025, more than a year later', sql: `INSERT INTO invoices VALUES (10,5,'2024-03-15',300),(11,5,'2025-04-15',350);` },
    { name: 'Workspace 6 has a single invoice, in May 2025', sql: `INSERT INTO invoices VALUES (10,6,'2025-05-28',120);` },
    { name: '300 workspaces and nearly 3,600 invoices from July 2024 to December 2025, with seat add-ons, paused months, churn and returns', build: g => {
      const rows = [];
      for (let w = 0; w < 300; w++) {
        let price = g.int(2, 40) * 25, m = g.int(0, 8), day = g.int(1, 28);
        for (; m < 18; m++) {
          if (g.chance(0.12)) { m += g.weighted([[0, 50], [1, 30], [g.int(2, 6), 20]]); continue; }
          if (m >= 18) break;
          const y = 2024 + Math.floor((m + 6) / 12), mo = (m + 6) % 12 + 1, ym = y + '-' + g.pad(mo);
          rows.push([0, 1000 + w, ym + '-' + g.pad(day), price]);
          if (g.chance(0.2)) { const add = g.int(1, 5) * 25; rows.push([0, 1000 + w, ym + '-' + g.pad(g.int(1, 28)), add]); price += add; }
          if (g.chance(0.05)) price = Math.max(25, price - g.int(1, 4) * 25);
          if (g.chance(0.02)) break;
        }
      }
      return g.insert('invoices', g.shuffle(rows).map((r, i) => (r[0] = 1000 + i, r)));
    } }
  ],
  muts: [['the previous calendar month, not the previous invoiced month', 'CASE WHEN prev_month_no = month_no - 1 THEN prev_row_revenue ELSE 0 END', 'COALESCE(prev_row_revenue, 0)'],
    ['no invoices in the previous month means 0', 'ELSE 0 END', 'END'],
    ['month numbers run across New Year', 'YEAR(invoice_date) * 12 + MONTH(invoice_date)', 'MONTH(invoice_date)'],
    ['each workspace separately', 'PARTITION BY workspace_id ', ''],
    ['one row per workspace and month', 'GROUP BY workspace_id, DATE_FORMAT', 'GROUP BY invoice_id, workspace_id, DATE_FORMAT']],
  hints: [
    'Total each workspace\'s invoices per month first. Then LAG gives the previous <em>row</em>, which is the previous month only when no month is missing. Workspace 2 skipped February.',
    '<code>monthly</code> (GROUP BY workspace and month, with <code>month_no = YEAR(d) * 12 + MONTH(d)</code>) → <code>lagged</code> (<code>LAG(month_no)</code> and <code>LAG(revenue)</code>) → <code>CASE WHEN prev_month_no = ___ THEN ___ ELSE 0 END</code>',
    '<code>CASE WHEN prev_month_no = month_no - 1 THEN prev_row_revenue ELSE 0 END AS prev_revenue</code>. Or LEFT JOIN <code>monthly</code> to itself <code>ON p.workspace_id = m.workspace_id AND p.month_no = m.month_no - 1</code>. Use YEAR * 12 + MONTH, so December 2024 and January 2025 are one apart.'
  ],
  explain: 'LAG looks one row back, whatever that row is. When periods can be missing, "previous month" is a calendar question: check that the previous row is exactly one month earlier, or join on month − 1. A month number of YEAR * 12 + MONTH makes that one subtraction, across New Year too. The LAG default (LAG(x, 1, 0)) only covers the first row, not a gap.'
},
{
  id: 'rolling-fills', title: '7-day rolling prescriptions when some days are missing', level: 'Medium', type: 'Rolling windows', scenario: 'Pharmacy · CareScript',
  prompt: `<p>CareScript staffs its pharmacies from a 7-day rolling volume. <code>daily_fills</code> has one row per store per day the store filled at least one prescription. A day with no row had no fills (closed, or a holiday) and counts as 0.</p><p>For every row, return <code>store</code>, <code>fill_date</code>, <code>fills</code>, <code>fills_7d</code> (the store's fills over the 7 calendar days ending on <code>fill_date</code>, including it) and <code>avg_7d</code> (<code>fills_7d</code> spread over all 7 days, rounded to 2 decimals).</p><p>Order by <code>store</code>, then <code>fill_date</code>.</p>`,
  setup: `
CREATE TABLE daily_fills (store TEXT, fill_date TEXT, fills INTEGER);
INSERT INTO daily_fills VALUES
 ('Elm','2025-03-01',40),('Elm','2025-03-02',35),('Elm','2025-03-04',50),('Elm','2025-03-05',45),
 ('Elm','2025-03-08',60),('Elm','2025-03-09',30),('Elm','2025-03-10',55),
 ('Bay','2025-03-03',20),('Bay','2025-03-09',25);`,
  ref: `SELECT store,
       fill_date,
       fills,
       SUM(fills) OVER w AS fills_7d,
       ROUND(SUM(fills) OVER w / 7.0, 2) AS avg_7d
FROM daily_fills
WINDOW w AS (PARTITION BY store ORDER BY fill_date
             RANGE BETWEEN INTERVAL 6 DAY PRECEDING AND CURRENT ROW)
ORDER BY store, fill_date;`,
  ordered: true,
  hidden: [
    { name: 'Oak fills on 2024-02-26 and next on 2024-03-04: exactly 7 days apart, across the leap day', sql: `INSERT INTO daily_fills VALUES ('Oak','2024-02-26',70),('Oak','2024-03-04',65);` },
    { name: 'Ash fills on 2024-12-26, 2024-12-29 and 2025-01-01, across New Year', sql: `INSERT INTO daily_fills VALUES ('Ash','2024-12-26',33),('Ash','2024-12-29',41),('Ash','2025-01-01',12);` },
    { name: 'Pine is open on one day only, 2025-03-06', sql: `INSERT INTO daily_fills VALUES ('Pine','2025-03-06',18);` },
    { name: '12 stores through 2024 (a leap year) and into January 2025, closed most Sundays and on holidays, with random closures', build: g => {
      const rows = [], stores = ['Cedar', 'Maple', 'Birch', 'Willow', 'Aspen', 'Spruce', 'Juniper', 'Laurel', 'Hazel', 'Alder', 'Linden', 'Rowan'];
      const holidays = ['2024-01-01', '2024-05-27', '2024-07-04', '2024-09-02', '2024-11-28', '2024-12-25', '2025-01-01'];
      for (const s of stores) {
        const base = g.int(30, 160), sundays = g.chance(0.7);
        for (let d = '2024-01-01', k = 1; d <= '2025-01-31'; d = g.addDays(d, 1), k++) {
          if (holidays.includes(d) || (sundays && k % 7 === 0) || g.chance(0.05)) continue;
          rows.push([s, d, Math.max(1, base + g.int(-25, 25))]);
        }
      }
      return g.insert('daily_fills', g.shuffle(rows));
    } }
  ],
  muts: [['7 calendar days, not 7 rows', 'RANGE BETWEEN INTERVAL 6 DAY PRECEDING', 'ROWS BETWEEN 6 PRECEDING'],
    ['the day and the 6 before it (a day 7 earlier is out)', 'INTERVAL 6 DAY PRECEDING', 'INTERVAL 7 DAY PRECEDING'],
    ['the day and the 6 before it (a day 6 earlier is in)', 'INTERVAL 6 DAY PRECEDING', 'INTERVAL 5 DAY PRECEDING'],
    ['days with no fills count as 0 in the average', 'SUM(fills) OVER w / 7.0', 'AVG(fills) OVER w'],
    ['each store separately', 'PARTITION BY store ', '']],
  hints: [
    'Elm has no rows for March 3, 6 and 7. A frame of 7 <em>rows</em> reaches back past the 7 days. A RANGE frame measures distance in the ORDER BY value instead, and over a date that distance can be written in days.',
    '<code>SUM(fills) OVER (PARTITION BY store ORDER BY fill_date RANGE BETWEEN INTERVAL ___ DAY PRECEDING AND CURRENT ROW)</code>. Name the window once with <code>WINDOW w AS (…)</code> and use <code>OVER w</code> twice.',
    '<code>RANGE BETWEEN INTERVAL 6 DAY PRECEDING AND CURRENT ROW</code> (6 days back plus today is 7). Over a day number it is <code>ORDER BY TO_DAYS(fill_date) RANGE BETWEEN 6 PRECEDING AND CURRENT ROW</code>. Divide by <code>7.0</code>, not <code>AVG</code>: AVG divides by the rows present and ignores the zero days.'
  ],
  explain: 'ROWS counts rows; RANGE counts distance in the ORDER BY value. RANGE BETWEEN INTERVAL 6 DAY PRECEDING AND CURRENT ROW over a date (or 6 PRECEDING over a day number such as TO_DAYS) is exactly the last 7 calendar days, wherever rows are missing. Missing days count as zero, so the average divides by 7, not by the number of rows in the frame.'
},
{
  id: 'high-cost-members', title: 'Top 10% of members by cost, ties included', level: 'Medium', type: 'Percentiles', scenario: 'Health insurance · Meridian Health Plan',
  prompt: `<p>Meridian Health Plan refers its highest-cost members to case management. A member is in their plan's top 10% when at least 90% of the plan's members, counting the member themselves, have an <code>allowed_cost</code> at or below theirs. Members with the same cost are always in or out together.</p><p>Return <code>plan</code>, <code>member_id</code>, <code>allowed_cost</code> and <code>cost_pctile</code> (that share, as a percentage rounded to 1 decimal) for every member in their plan's top 10%.</p><p>Order by <code>plan</code>, then <code>allowed_cost</code> descending, then <code>member_id</code>.</p>`,
  setup: `
CREATE TABLE member_costs (member_id INTEGER PRIMARY KEY, plan TEXT, allowed_cost INTEGER);
INSERT INTO member_costs VALUES
 (1,'Gold',1200),(2,'Gold',300),(3,'Gold',4500),(4,'Gold',800),(5,'Gold',15000),(6,'Gold',2200),(7,'Gold',950),(8,'Gold',15000),(9,'Gold',600),(10,'Gold',7000),
 (11,'Silver',400),(12,'Silver',650),(13,'Silver',900),(14,'Silver',900),(15,'Silver',1500),(16,'Silver',1800),(17,'Silver',2600),(18,'Silver',3100),
 (19,'Silver',5200),(20,'Silver',9800),(21,'Silver',12000);`,
  ref: `WITH ranked AS (
  SELECT plan, member_id, allowed_cost,
         CUME_DIST() OVER (PARTITION BY plan ORDER BY allowed_cost) AS share_at_or_below
  FROM member_costs
)
SELECT plan, member_id, allowed_cost,
       ROUND(100 * share_at_or_below, 1) AS cost_pctile
FROM ranked
WHERE share_at_or_below >= 0.9
ORDER BY plan, allowed_cost DESC, member_id;`,
  ordered: true,
  hidden: [
    { name: 'In Platinum, members 52 and 57 tie at $9,000, with exactly 90% of the plan at or below them', sql: `INSERT INTO member_costs VALUES (50,'Platinum',100),(51,'Platinum',250),(52,'Platinum',9000),(53,'Platinum',400),(54,'Platinum',20000),(55,'Platinum',700),(56,'Platinum',820),(57,'Platinum',9000),(58,'Platinum',1300),(59,'Platinum',2900);` },
    { name: 'Bronze has a single member, member 40', sql: `INSERT INTO member_costs VALUES (40,'Bronze',2500);` },
    { name: 'About 4,000 members in 5 plans, with costs rounded to $50 so that ties are common, including a tie that straddles the 90% line', build: g => {
      // Plan sizes have no factor 2 or 5, so no percentage of members lands exactly on a .x5 (MySQL and SQLite round those differently).
      const plans = [['HMO Basic', 1021], ['HMO Plus', 853], ['PPO Select', 787], ['PPO Premier', 677], ['EPO Value', 659]], rows = [];
      for (const [plan, n] of plans) for (let i = 0; i < n; i++) {
        rows.push([0, plan, g.weighted([[g.int(0, 20), 45], [g.int(20, 100), 35], [g.int(100, 600), 15], [g.int(600, 4000), 5]]) * 50]);
      }
      return g.insert('member_costs', g.shuffle(rows).map((r, i) => (r[0] = 1000 + i, r)));
    } }
  ],
  muts: [['each plan separately', 'PARTITION BY plan ', ''],
    ['exactly 90% at or below is enough', 'share_at_or_below >= 0.9', 'share_at_or_below > 0.9'],
    ['tied costs are in or out together', 'CUME_DIST() OVER (PARTITION BY plan ORDER BY allowed_cost)', '1.0 * ROW_NUMBER() OVER (PARTITION BY plan ORDER BY allowed_cost, member_id) / COUNT(*) OVER (PARTITION BY plan)'],
    ['counting the member themselves', 'CUME_DIST() OVER (PARTITION BY plan ORDER BY allowed_cost)', 'PERCENT_RANK() OVER (PARTITION BY plan ORDER BY allowed_cost)']],
  hints: [
    '"The share of members at or below this cost, counting ties" is exactly what one window function returns. Compute it per plan in a CTE, then filter outside.',
    '<code>WITH ranked AS (SELECT plan, member_id, allowed_cost, ___() OVER (PARTITION BY plan ORDER BY allowed_cost) AS share_at_or_below FROM member_costs) SELECT … WHERE share_at_or_below &gt;= 0.9</code>',
    '<code>CUME_DIST()</code>: tied rows get the same value, the share at or below them. <code>PERCENT_RANK()</code> counts only the rows strictly below, and <code>NTILE(10)</code> splits tied members across buckets. <code>1.0 * COUNT(*) OVER (PARTITION BY plan ORDER BY allowed_cost) / COUNT(*) OVER (PARTITION BY plan)</code> is the same as CUME_DIST: here the default frame\'s peers are exactly what you want.'
  ],
  explain: 'Percentile cutoffs live or die on ties. CUME_DIST is (rows at or below) / (rows), so peers share a value and enter together. PERCENT_RANK is (rank − 1) / (rows − 1): a different question, and 0 for a plan of one. NTILE deals rows out by position, so tied members can land in different buckets. A running COUNT(*) under the default RANGE frame includes peers too: a hand-written CUME_DIST.'
},
{
  id: 'clinic-week-trend', title: '7-day visit trend with zero days filled in', level: 'Hard', type: 'Rolling windows with gaps', scenario: 'Healthcare operations · ClinicFlow',
  prompt: `<p>ClinicFlow's weekly operations review tracks each clinic's completed visits over a rolling 7 days. Each visit's <code>status</code> is <code>'completed'</code>, <code>'no_show'</code> or <code>'cancelled'</code>. A clinic can have days with no completed visits at all (closed, or fully booked with no-shows).</p><p>For every clinic and every day from 2024-02-26 to 2024-03-03 (inclusive), return <code>clinic_id</code>, <code>visit_day</code>, <code>visits</code> (completed visits that day, 0 if none), <code>visits_7d</code> (completed visits in the 7 days ending on <code>visit_day</code>), <code>prior_7d</code> (completed visits in the 7 days before those) and <code>wow_pct</code>: the percentage change from <code>prior_7d</code> to <code>visits_7d</code>, rounded to 1 decimal, or NULL when <code>prior_7d</code> is 0.</p><p>Order by <code>visit_day</code>, then <code>clinic_id</code>.</p>`,
  setup: `
CREATE TABLE clinics (clinic_id INTEGER PRIMARY KEY, name TEXT);
CREATE TABLE visits (visit_id INTEGER PRIMARY KEY, clinic_id INTEGER, visit_time TEXT, status TEXT);
INSERT INTO clinics VALUES (1,'Irvine'),(2,'Tustin');
INSERT INTO visits VALUES
 (1,1,'2024-02-12 16:00','completed'),(2,1,'2024-02-13 09:00','completed'),(3,1,'2024-02-14 10:30','completed'),
 (4,1,'2024-02-15 11:00','no_show'),(5,1,'2024-02-19 09:30','completed'),(6,1,'2024-02-20 14:00','completed'),
 (7,1,'2024-02-21 08:45','completed'),(8,1,'2024-02-22 15:15','cancelled'),(9,1,'2024-02-26 09:00','completed'),
 (10,1,'2024-02-27 10:00','completed'),(11,1,'2024-02-28 13:30','completed'),(12,1,'2024-02-29 09:15','completed'),
 (13,1,'2024-03-01 16:45','completed'),(14,1,'2024-03-03 11:00','no_show'),(15,1,'2024-03-04 08:30','completed'),
 (16,2,'2024-02-16 10:00','completed'),(17,2,'2024-02-23 12:00','completed'),(18,2,'2024-02-23 15:30','completed'),
 (19,2,'2024-02-27 09:45','no_show'),(20,2,'2024-02-29 14:20','completed'),(21,2,'2024-03-02 10:10','completed');`,
  ref: `WITH RECURSIVE days AS (
  SELECT DATE('2024-02-13') AS visit_day
  UNION ALL
  SELECT DATE_ADD(visit_day, INTERVAL 1 DAY) FROM days WHERE visit_day < '2024-03-03'
),
daily AS (
  SELECT c.clinic_id, d.visit_day, COUNT(v.visit_id) AS visits
  FROM clinics c
  CROSS JOIN days d
  LEFT JOIN visits v ON v.clinic_id = c.clinic_id
                    AND v.status = 'completed'
                    AND DATE(v.visit_time) = d.visit_day
  GROUP BY c.clinic_id, d.visit_day
),
rolling AS (
  SELECT clinic_id, visit_day, visits,
         SUM(visits) OVER (PARTITION BY clinic_id ORDER BY visit_day
                           ROWS BETWEEN 6 PRECEDING AND CURRENT ROW) AS visits_7d
  FROM daily
),
compared AS (
  SELECT clinic_id, visit_day, visits, visits_7d,
         LAG(visits_7d, 7) OVER (PARTITION BY clinic_id ORDER BY visit_day) AS prior_7d
  FROM rolling
)
SELECT clinic_id, visit_day, visits, visits_7d, prior_7d,
       ROUND(100.0 * (visits_7d - prior_7d) / NULLIF(prior_7d, 0), 1) AS wow_pct
FROM compared
WHERE visit_day >= '2024-02-26'
ORDER BY visit_day, clinic_id;`,
  ordered: true,
  hidden: [
    { name: 'Orange (clinic 3) opens with no completed visits: one no-show on 2024-02-28', sql: `INSERT INTO clinics VALUES (3,'Orange'); INSERT INTO visits VALUES (22,3,'2024-02-28 09:00','no_show');` },
    { name: 'Tustin has a completed visit at 23:30 on 2024-03-03, the last day, and one on 2024-03-04, the day after', sql: `INSERT INTO visits VALUES (22,2,'2024-03-03 23:30','completed'),(23,2,'2024-03-04 08:00','completed');` },
    { name: 'Tustin has 3 completed visits on 2024-02-19 and 2 on 2024-02-25, the first and last of the 7 days before Sunday 2024-03-03\'s window', sql: `INSERT INTO visits VALUES (22,2,'2024-02-19 09:00','completed'),(23,2,'2024-02-19 11:00','completed'),(24,2,'2024-02-19 15:00','completed'),(25,2,'2024-02-25 10:00','completed'),(26,2,'2024-02-25 13:00','completed');` },
    { name: '20 clinics and 6,000 visits from January to March 2024; most clinics close on Sundays and some on Saturdays, about 1 in 4 visits is a no-show or cancellation', build: g => {
      const towns = ['Anaheim', 'Brea', 'Costa Mesa', 'Cypress', 'Dana Point', 'Fullerton', 'Garden Grove', 'Laguna', 'La Habra', 'Lake Forest',
        'Mission Viejo', 'Newport', 'Placentia', 'San Clemente', 'Santa Ana', 'Seal Beach', 'Stanton', 'Villa Park', 'Westminster', 'Yorba Linda'];
      const clinics = towns.map((t, i) => [1000 + i, t]), visits = [];
      const closed = clinics.map(() => [g.chance(0.8) ? 0 : -1, g.chance(0.3) ? 6 : -1]);
      for (let i = 0; i < 6000; i++) {
        const k = g.int(0, clinics.length - 1);
        let d; do d = g.date('2024-01-01', '2024-03-31'); while (closed[k].includes(new Date(d + 'T00:00:00Z').getUTCDay()));
        visits.push([1000 + i, clinics[k][0], d + ' ' + g.pad(g.int(7, 19)) + ':' + g.pad(g.int(0, 59)), g.weighted([['completed', 75], ['no_show', 12], ['cancelled', 13]])]);
      }
      return g.insert('clinics', clinics) + g.insert('visits', g.shuffle(visits));
    } }
  ],
  muts: [['clinic-days with no completed visits are rows with 0', 'LEFT JOIN visits', 'JOIN visits'],
    ['only completed visits count', "\n                    AND v.status = 'completed'", ''],
    ['the 7 days ending on that day', 'ROWS BETWEEN 6 PRECEDING', 'ROWS BETWEEN 7 PRECEDING'],
    ['the 7 days before those', 'LAG(visits_7d, 7)', 'LAG(visits_7d, 6)'],
    ['the windows see the days before the report starts', "SELECT DATE('2024-02-13') AS visit_day", "SELECT DATE('2024-02-26') AS visit_day"],
    ['the report starts on 2024-02-26', "WHERE visit_day >= '2024-02-26'", "WHERE visit_day >= '2024-02-25'"],
    ['the report ends on 2024-03-03', "visit_day < '2024-03-03'", "visit_day < '2024-03-04'"],
    ['each clinic separately', 'PARTITION BY clinic_id ', '']],
  hints: [
    'A 7-row frame only means 7 days when every day has a row. So build every clinic-day first (a calendar of days, crossed with clinics, LEFT JOINed to completed visits), then use ROWS frames and LAG freely. Start the calendar 13 days early, so the first report day can see two full weeks, and filter to the report week at the end.',
    '<code>WITH RECURSIVE days AS (SELECT DATE(\'2024-02-13\') AS visit_day UNION ALL SELECT DATE_ADD(visit_day, INTERVAL 1 DAY) FROM days WHERE visit_day &lt; \'2024-03-03\'), daily AS (… clinics CROSS JOIN days LEFT JOIN visits ON … GROUP BY …), rolling AS (… SUM(visits) OVER (… ROWS BETWEEN ___) …), compared AS (… LAG(visits_7d, ___) …) SELECT … WHERE visit_day &gt;= \'2024-02-26\'</code>',
    '<code>SUM(visits) OVER (PARTITION BY clinic_id ORDER BY visit_day ROWS BETWEEN 6 PRECEDING AND CURRENT ROW)</code>, then <code>LAG(visits_7d, 7)</code>: 7 rows back is exactly 7 days back once every day is a row. Put the status test in the LEFT JOIN\'s ON, and filter the report week only after both windows.'
  ],
  explain: 'Fill the gaps first and the windows get simple: once every clinic-day is a row (calendar × clinics, LEFT JOIN, COUNT of the joined id), ROWS BETWEEN 6 PRECEDING is 7 calendar days and LAG(x, 7) is the same day last week. Two classic slips: filtering to the report week before the windows (the first days lose their history), and starting the calendar at the report start (prior_7d comes out short).'
}
  ]
}
];

/* ---------- Large generated tests ----------
   One per problem, added to its hidden tests (see makeGen in core.js). Ids start at 1000, and the regions, stores and
   categories are new names, so generated rows never mix with the sample rows unless a test means them to. Where a
   prompt promises there are no ties, the generator nudges values until that holds; the harness checks it. */
const WORDS = ['Atlas', 'Beacon', 'Birch', 'Cedar', 'Comet', 'Coral', 'Crest', 'Delta', 'Ember', 'Fable', 'Fjord', 'Flint', 'Gale', 'Glade', 'Harbor', 'Haven', 'Hollow', 'Iris', 'Juniper', 'Kestrel', 'Lark', 'Lumen', 'Maple', 'Meadow', 'Mesa', 'Nova', 'Oak', 'Onyx', 'Orchid', 'Pine', 'Prism', 'Quartz', 'Raven', 'Reef', 'Ridge', 'Sable', 'Sage', 'Spruce', 'Summit', 'Thistle', 'Tide', 'Vale', 'Willow', 'Zephyr'];
const REGIONS = ['Central', 'Coast', 'Desert', 'Inland', 'Metro', 'Mountain', 'Valley', 'Bayside', 'Lakeside', 'Northgate', 'Southgate', 'Uptown'];
// Totals per key, then nudge one row per collision until no two members of a group share the same totals.
function untie(rows, groupOf, memberOf, totalsOf, nudge, base = {}) {
  for (let pass = 0; pass < 50; pass++) {
    const tot = new Map(Object.entries(base).map(([k, v]) => [k, v.slice()]));
    rows.forEach(r => { const k = groupOf(r) + '|' + memberOf(r), t = tot.get(k) || totalsOf(null); tot.set(k, totalsOf(r, t)); });
    const seen = new Map(); let clash = null;
    for (const [k, t] of tot) { const sig = k.split('|')[0] + '|' + t.join(','); if (seen.has(sig)) { clash = k; break; } seen.set(sig, k); }
    if (!clash) return rows;
    const r = rows.find(x => groupOf(x) + '|' + memberOf(x) === clash);
    nudge(r);
  }
  throw new Error('untie: could not separate the totals');
}
const LARGE = {
  'top-priced': { name: '600 products in 15 categories, with many prices tied at the top', build: g => {
    const cats = REGIONS.concat(['Pets', 'Tech', 'Toys']), rows = [];
    for (let i = 0; i < 600; i++) rows.push([1000 + i, g.pick(WORDS), g.pick(cats), g.int(1, 40) * 5]);
    return g.insert('products', rows);
  } },
  'rank-the-totals': { name: '2,000 sales across 8 regions, with totals that often tie and are settled by the number of sales', build: g => {
    const rows = []; let id = 1000;
    REGIONS.slice(0, 8).forEach(region => { const reps = g.names(g.int(4, 12)); for (let k = g.int(150, 350); k > 0; k--) rows.push([id++, region, g.pick(reps), g.int(1, 20) * 25]); });
    untie(rows, r => r[1], r => r[2], (r, t) => (r ? [t[0] + r[3], t[1] + 1] : [0, 0]), r => { r[3] += 5; });
    return g.insert('sales', g.shuffle(rows));
  } },
  'best-seller': { name: '300 products in 10 categories and 4,000 order lines; names repeat across categories, and some products never sell', build: g => {
    const cats = ['Beauty', 'Books', 'Garden', 'Kitchen', 'Office', 'Outdoor', 'Pets', 'Sports', 'Tech', 'Toys'], products = [], items = [];
    let pid = 1000; cats.forEach(c => g.shuffle(WORDS).slice(0, 30).forEach(w => products.push([pid++, w, c])));
    const selling = products.filter(() => g.chance(0.85));
    for (let i = 0; i < 4000; i++) items.push([1000 + i, g.pick(selling)[0], g.int(1, 4)]);
    return g.insert('products', products) + g.insert('order_items', items);
  } },
  'top-two-spenders': { name: '600 customers in 12 cities and 4,000 orders; many share names, many tie on spend, and some never order', build: g => {
    const customers = [], orders = [];
    for (let i = 0; i < 600; i++) customers.push([1000 + i, g.pick(NAMES_PRACTICE), g.pick(REGIONS)]);
    const buyers = customers.filter(() => g.chance(0.9));
    for (let i = 0; i < 4000; i++) orders.push([1000 + i, g.pick(buyers)[0], g.int(1, 30) * 10]);
    return g.insert('customers', customers) + g.insert('orders', orders);
  } },
  'genre-by-age': { name: '800 users aged 18 to 75 (including 24, 25, 34 and 35) and 6,000 views across 10 genres', build: g => {
    const genres = ['Action', 'Comedy', 'Docs', 'Drama', 'Horror', 'Kids', 'Music', 'Reality', 'Romance', 'Sci-Fi'], users = [], views = [];
    for (let i = 0; i < 800; i++) users.push([1000 + i, i < 40 ? [24, 25, 34, 35][i % 4] : g.int(18, 75)]);
    const ageOf = new Map(users.map(u => [u[0], u[1]])), group = a => (a <= 24 ? '18-24' : a <= 34 ? '25-34' : '35+');
    for (let i = 0; i < 6000; i++) views.push([1000 + i, g.pick(users)[0], g.pick(genres), g.int(1, 24) * 5]);
    // The sample rows' totals per age group and genre, so the no-ties promise holds for the whole table.
    const base = { '18-24|Comedy': [60, 1], '18-24|Drama': [60, 2], '18-24|Sci-Fi': [50, 1], '25-34|Action': [60, 2], '25-34|Drama': [55, 1], '35+|Docs': [55, 2], '35+|Action': [50, 1] };
    untie(views, v => group(ageOf.get(v[1])), v => v[2], (v, t) => (v ? [t[0] + v[3], t[1] + 1] : [0, 0]), v => { v[3] += 1; }, base);
    return g.insert('users', users) + g.insert('views', views);
  } },
  'peak-station': { name: '30 stations and 5,000 rides, including rides at exactly 05:00, 11:59, 12:00, 16:59, 17:00, 21:59 and 22:00', build: g => {
    const stations = g.shuffle(WORDS).slice(0, 30).map((w, i) => [1000 + i, w]), rides = [];
    const edges = ['05:00:00', '11:59:00', '12:00:00', '16:59:00', '17:00:00', '21:59:00', '22:00:00', '04:59:00'];
    for (let i = 0; i < 5000; i++) rides.push([1000 + i, g.pick(stations)[0], `${g.date('2025-05-01', '2025-09-30')} ${g.chance(0.05) ? g.pick(edges) : g.time()}`, g.int(3, 90)]);
    return g.insert('stations', stations) + g.insert('rides', rides);
  } },
  'best-month': { name: '40 reps and 2,500 deals from June 2024 to March 2026, with tied months', build: g => {
    const reps = g.shuffle(NAMES_PRACTICE.filter(n => !['Ana', 'Bo', 'Cy', 'Di', 'Eve'].includes(n))).slice(0, 40), rows = [];
    for (let i = 0; i < 2500; i++) rows.push([1000 + i, g.pick(reps), g.date('2024-06-01', '2026-03-31'), g.int(1, 12) * 50]);
    return g.insert('deals', rows);
  } },
  'leader-runner-up': { name: '12 regions with 1 to 10 stores each and 3,000 sales', build: g => {
    const rows = []; let id = 1000;
    REGIONS.forEach((region, k) => { const stores = g.shuffle(WORDS).slice(0, k === 0 ? 1 : g.int(2, 10)); for (let n = g.int(120, 380); n > 0; n--) rows.push([id++, region, g.pick(stores), g.int(1, 40) * 10]); });
    untie(rows, r => r[1], r => r[2], (r, t) => (r ? [t[0] + r[3]] : [0]), r => { r[3] += 1; });
    return g.insert('store_sales', g.shuffle(rows));
  } }
};
const NAMES_PRACTICE = ['Aaron', 'Abby', 'Adam', 'Aisha', 'Alan', 'Alex', 'Amir', 'Amy', 'Ana', 'Anna', 'Ari', 'Ava', 'Ben', 'Bea', 'Bo', 'Cai', 'Cam', 'Cara', 'Chen', 'Cleo', 'Cy', 'Dale', 'Dev', 'Di', 'Drew', 'Eli', 'Emma', 'Eva', 'Eve', 'Ezra', 'Finn', 'Gia', 'Hugo', 'Ian', 'Isla', 'Jade', 'Jay', 'Jude', 'Kai', 'Kate', 'Leo', 'Lily', 'Luca', 'Maya', 'Mia', 'Nia', 'Omar', 'Raj', 'Rosa', 'Sam', 'Tess', 'Theo', 'Uma', 'Zoe'];
const DRUGS = ['Metformin', 'Atorvastatin', 'Lisinopril', 'Levothyroxine', 'Amlodipine', 'Sertraline'];
const CDRUGS = ['Oxycodone', 'Hydrocodone', 'Morphine', 'Fentanyl', 'Methadone', 'Tramadol'];
const MARKETS = ['Atlanta', 'Austin', 'Baltimore', 'Boston', 'Charlotte', 'Chicago', 'Cincinnati', 'Cleveland', 'Columbus', 'Dallas', 'Denver', 'Detroit', 'Houston', 'Indianapolis', 'Kansas City',
  'Las Vegas', 'Los Angeles', 'Miami', 'Minneapolis', 'Nashville', 'New York', 'Orlando', 'Philadelphia', 'Phoenix', 'Pittsburgh', 'Portland', 'Sacramento', 'San Diego', 'Seattle', 'Tampa'];
const CENTERS = ['Allentown', 'Atlanta', 'Austin', 'Baltimore', 'Charlotte', 'Chicago', 'Columbus', 'Denver', 'Detroit', 'Fresno', 'Hazleton', 'Houston',
  'Indianapolis', 'Jacksonville', 'Joliet', 'Kent', 'Lakeland', 'Louisville', 'Miami', 'Newark', 'Phoenix', 'Sacramento', 'Stockton', 'Tampa', 'Tracy'];
TOPICS.forEach(tp => tp.problems.forEach(p => { if (LARGE[p.id]) p.hidden.push(LARGE[p.id]); }));

// Planned topics, in order. Shown on the practice page so the path is visible.
const UPCOMING = [];

const bank = { TOPICS, UPCOMING };
if (typeof module !== 'undefined' && module.exports) module.exports = bank; else root.PRACTICE_BANK = bank;
})(typeof window !== 'undefined' ? window : globalThis);
