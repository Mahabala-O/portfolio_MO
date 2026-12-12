# Pandas Notes: groupby, lambda and apply

## How to use these notes

For any read-the-code question, answer these four questions in order. Most wrong answers come from skipping step 1 or step 3.

1. **What does the function receive?** Look at what comes right before `.apply` / `.agg` / `.transform` / `.filter`. See the Lambda patterns table.
2. **What shape comes back?** One value per row, one row per group, or the original rows filtered? See the groupby section.
3. **Walk the NaN row by hand.** NaN fails every comparison (`NaN >= 3` is False), so it falls into the else branch.
4. **Check the traps.** Is it sorted? Was the result saved (`df = ...`)? Is `axis=1` there?

**The shop table.** Every example below runs on this 7-row `df`, and every output shown was produced by running the code in pandas. Row 4 has a missing Description and row 5 has a missing Price and revenue.

| row | Invoice | CustomerID | Country | Description | Quantity | Price | revenue | InvoiceDate |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 0 | A1 | 101 | UK | WHITE HANGING HEART | 6 | 2.5 | 15.0 | 2011-01-04 |
| 1 | A1 | 101 | UK | RED MUG | 2 | 4.0 | 8.0 | 2011-01-04 |
| 2 | A2 | 101 | UK | party bunting | 1 | 5.0 | 5.0 | 2011-02-10 |
| 3 | A3 | 102 | France | JUMBO BAG RED | 10 | 2.0 | 20.0 | 2011-01-07 |
| 4 | A4 | 103 | France | NaN | 4 | 1.5 | 6.0 | 2011-03-02 |
| 5 | A5 | 103 | Germany | PAPER CHAIN KIT | 3 | NaN | NaN | 2011-03-15 |
| 6 | A6 | 104 | Germany | RED RETROSPOT CAKE STAND | 1 | 120.0 | 120.0 | 2011-03-20 |

Useful totals: revenue by country is France 26, Germany 120, UK 28. Customer 101 has 3 lines, 103 has 2, and 102 and 104 have 1 each.

## Lambda patterns

A lambda is a one-line function: `lambda input: expression`. There's no `return`; the expression's value is what comes back. The letter you pick doesn't matter to Python, but the patterns below use the usual letters so you can tell at a glance what each function receives.

| Pattern | What the input is, and what to return |
| --- | --- |
| `lambda x: x * 2` | input : expression. No return; the expression is the result. |
| `lambda x: "A" if x >= 100 else "B"` | An if needs an else. |
| `lambda x: "A" if x >= 100 else ("B" if x >= 20 else "C")` | Three-way: strictest test first. |
| `lambda x: "missing" if pd.isna(x) else ...` | Handle NaN first. For text: `isinstance(t, str)`. |
| `s.apply(lambda x: ...)` | x = one value |
| `df.apply(lambda r: r["a"] * r["b"], axis=1)` | r = one row; use plain `and` / `or` |
| `df.assign(new=lambda d: d["a"] * 2)` | d = the whole DataFrame so far (same for `.loc[lambda d: ...]`) |
| `g["col"].agg(lambda s: s.max() - s.min())` | s = one group's column, return one value |
| `g["col"].transform(lambda s: s - s.mean())` | s = one group's column, return the same length |
| `g.filter(lambda g: len(g) >= 2)` | g = one group's rows, return True / False |
| `g[["a", "b"]].apply(lambda g: ...)` | g = one group's rows, return anything |
| `sorted(items, key=lambda t: t[1])` | t = one item, return what to sort by |

In this table, `g` means `df.groupby(key)`.

### Turning a def into a lambda

Keep the input, drop `def`, the name and `return`, and put the expression after the colon.

```python
def double(x):
    return x * 2

double = lambda x: x * 2          # same thing
```

Two inputs work the same way. Put a comma between the inputs.

```python
def line_total(q, p):
    return q * p

line_total = lambda q, p: q * p   # line_total(6, 2.5) -> 15.0
```

An if/else becomes `value_if_true if condition else value_if_false`. The value comes first, then the test.

```python
def size(q):
    if q >= 5:
        return "bulk"
    else:
        return "single"

size = lambda q: "bulk" if q >= 5 else "single"
```

An if/elif/else becomes a nested ternary in brackets. Test the strictest condition first, in the same order as the def.

```python
def band(p):
    if p >= 100:
        return "high"
    elif p >= 3:
        return "mid"
    else:
        return "low"

band = lambda p: "high" if p >= 100 else ("mid" if p >= 3 else "low")
```

On the shop table, `df["Price"].apply(band)` gives:

```
0     low      # 2.5
1     mid      # 4.0
2     mid      # 5.0
3     low      # 2.0
4     low      # 1.5
5     low      # NaN fails both tests, so it lands in the final else
6    high      # 120.0
```

### Return, don't print

A function that prints gives back `None`. The values show up on screen, but the new column is all `None`.

```python
df["Quantity"].apply(lambda q: print(q))
# prints 6, 2, 1, 10, 4, 3, 1, then returns:
0    None
1    None
...
6    None
```

A lambda never contains the word `return`. If a question shows a def that prints but has no `return`, its result is `None`.

## apply: what your function receives

The same word `apply` hands your function different things depending on what it's called on. Find the call in this table first, then read the lambda.

| Call | Your function gets | Must return | Output |
| --- | --- | --- | --- |
| `s.apply(f)` / `s.map(f)` | one value | one value | same length as s |
| `s.map(dict)` | (a lookup, not a function) |  | unlisted values become NaN |
| `df.apply(f)` | one column (Series) | one value or a Series | one result per column |
| `df.apply(f, axis=1)` | one row (Series, labels = column names) | one value | one result per row |
| `df.assign(new=lambda d: ...)` | the whole DataFrame | a column | a copy of df + the column |
| `groupby(k)[col].agg(f)` | one group's column (Series) | one number | one row per group |
| `groupby(k)[col].transform(f)` | one group's column (Series) | same-length Series (or one number) | same length as df |
| `groupby(k).filter(f)` | one whole group (DataFrame) | True / False | original rows of passing groups |
| `groupby(k).apply(f)` | one whole group (DataFrame) | anything | depends on what you return |

### Series.apply: one value at a time

```python
df["Quantity"].apply(lambda q: "bulk" if q >= 5 else "single")
```

```
0      bulk    # 6
1    single    # 2
2    single    # 1
3      bulk    # 10
4    single    # 4
5    single    # 3
6    single    # 1
```

Inside, `q` is a plain Python number or string. So `.str` and `.dt` don't work there: `df["Quantity"].apply(lambda q: q.str.len())` raises `AttributeError: 'int' object has no attribute 'str'`.

### DataFrame.apply with axis=1: one row at a time

Use this when the rule needs two or more columns. `r` is one row, and you index it by column name.

```python
df.apply(lambda r: r["Quantity"] * r["Price"], axis=1)
# 15.0, 8.0, 5.0, 20.0, 6.0, NaN, 120.0

df.apply(lambda r: r["Country"] + ": " + str(r["Quantity"]), axis=1)
# "UK: 6", "UK: 2", "UK: 1", "France: 10", "France: 4", "Germany: 3", "Germany: 1"
```

Note the `str(...)`: you can't add a string and a number.

### DataFrame.apply without axis: one column at a time

The default is `axis=0`, which means each call gets a whole column.

```python
df[["Quantity", "Price"]].apply(lambda c: c.max())
# Quantity     10.0
# Price       120.0
```

That's why forgetting `axis=1` on a row rule fails. The function receives the Invoice column, which has no "Quantity" label:

```python
df.apply(lambda r: r["Quantity"] * r["Price"])   # KeyError: 'Quantity'
```

### Which tool to try first

1. Built-ins and column arithmetic: `df["Quantity"] * df["Price"]`, `.sum()`, `.str`, `.dt`, `.clip()`.
2. `np.where`, `np.select` (strictest first), `map` with a dict, `pd.cut`.
3. `Series.apply`, or a lambda inside `agg` / `transform` / `filter`.
4. `apply(axis=1)` or `groupby.apply`: use these last, and only on small tables. They're slow because they run Python once per row or group.

A faster version isn't automatically the same answer. Check with `(a == b).all()`, and remember NaN never equals NaN.

## Missing values (NaN)

NaN fails every comparison, so in an if/else or `np.where` it silently takes the else branch. Check for it first, before any other test.

### The silent else

Row 5's Price is NaN. Without a NaN check it gets labelled "low", as if it were a known low price.

```python
df["Price"].apply(lambda p: "high" if p >= 3 else "low")
# low, high, high, low, low, low, high      <- row 5 (NaN) says "low"

np.where(df["Price"] >= 3, "high", "low")
# same: row 5 is "low"
```

### The fix: test for NaN first

With apply, put `pd.isna` as the outer test:

```python
df["Price"].apply(lambda p: "unknown" if pd.isna(p) else ("high" if p >= 3 else "low"))
# low, high, high, low, low, unknown, high
```

With `np.where`, nest a second `np.where` in the "otherwise" slot. Read it as: if missing, "unknown"; otherwise, if 3 or more, "high"; otherwise "low".

```python
np.where(df["Price"].isna(), "unknown",
         np.where(df["Price"] >= 3, "high", "low"))
# ['low' 'high' 'high' 'low' 'low' 'unknown' 'high']
```

`np.where(condition, value_if_true, value_if_false)` always takes exactly three arguments. It returns a NumPy array, not a Series. Assign it to a column to keep it: `df["band"] = np.where(...)`.

### Text columns: NaN is a float, not a string

Row 4's Description is NaN. A text rule like `len` crashes on it.

```python
df["Description"].apply(len)
# TypeError: object of type 'float' has no len()

df["Description"].apply(lambda t: len(t) if isinstance(t, str) else 0)
# 19, 7, 13, 13, 0, 15, 24          <- row 4 becomes 0

df["Description"].str.len()
# 19.0, 7.0, 13.0, 13.0, NaN, 15.0, 24.0   <- .str keeps NaN as NaN
```

The same goes for `.str.contains`: `df["Description"].str.lower().str.contains("red")` gives NaN for row 4, not False.

### How each tool treats NaN

| Tool | What happens to NaN |
| --- | --- |
| `if/else` in a lambda, `np.where`, `np.select` | NaN fails the test, so it gets the else / default value |
| `.str` methods | NaN stays NaN |
| `s.map(dict)` | NaN isn't a key, so it stays NaN |
| `len(x)`, `x.lower()` inside apply | crashes (`TypeError` / `AttributeError`) |
| `sum()` | skips NaN; a group of only NaN sums to 0 |
| `mean()` | skips NaN; a group of only NaN gives NaN |
| `count()` | counts non-missing values |
| `size()` | counts rows, NaN included |
| arithmetic (`a * b`) | NaN in, NaN out |

Count vs size on Price by country: Germany has 2 rows but only 1 known price.

```python
df.groupby("Country")["Price"].count()   # France 2, Germany 1, UK 3
df.groupby("Country")["Price"].size()    # France 2, Germany 2, UK 3
```

## assign

`df.assign(new=...)` returns a **new copy** of df with the column added. The original df doesn't change unless you save the result.

### The copy trap

```python
df.assign(unit=lambda d: d["revenue"] / d["Quantity"])
"unit" in df.columns      # False: the result was never saved

df = df.assign(unit=lambda d: d["revenue"] / d["Quantity"])
"unit" in df.columns      # True
```

Compare: `df["unit"] = df["revenue"] / df["Quantity"]` changes df in place, with no copy.

### What d is

In `assign(new=lambda d: ...)`, `d` is the whole DataFrame at that point in the chain. So `d["revenue"]` is the full revenue column, and `d["revenue"].sum()` is the grand total.

```python
df.assign(share=lambda d: (d["revenue"] / d["revenue"].sum()).round(3))
```

| Invoice | revenue | share |
| --- | --- | --- |
| A1 | 15.0 | 0.086 |
| A1 | 8.0 | 0.046 |
| A2 | 5.0 | 0.029 |
| A3 | 20.0 | 0.115 |
| A4 | 6.0 | 0.034 |
| A5 | NaN | NaN |
| A6 | 120.0 | 0.690 |

The total is 174 because `sum()` skips the NaN.

### Later columns can use earlier ones

Inside one `assign`, columns are made left to right, so a later lambda can use a column made earlier in the same call.

```python
df.assign(big=lambda d: d["revenue"] >= 15,
          label=lambda d: np.where(d["big"], "big", "small"))
# big:   True, False, False, True, False, False, True
# label: big, small, small, big, small, small, big     <- NaN row: False, "small"
```

That's why `lambda d:` is used instead of `df`: `df` doesn't have the `big` column yet, but `d` does.

### Chaining assign, loc and column selection

`.loc[lambda d: ...]` works the same way: `d` is the DataFrame coming out of the step before.

```python
(df
   .assign(unit=lambda d: d["revenue"] / d["Quantity"])
   .loc[lambda d: d["unit"] >= 3, ["Invoice", "Country", "unit"]])
```

| row | Invoice | Country | unit |
| --- | --- | --- | --- |
| 1 | A1 | UK | 4.0 |
| 2 | A2 | UK | 5.0 |
| 6 | A6 | Germany | 120.0 |

Row 5's unit is NaN, and `NaN >= 3` is False, so it's dropped. The original row numbers are kept in the index.

## groupby: agg, transform, filter, apply

The verb after groupby decides the shape. **agg shrinks** to one row per group, **transform keeps every row**, and **filter keeps or drops whole groups**.

| Verb | Output shape | Shop table, grouped by Country |
| --- | --- | --- |
| `.sum()` / `.agg(...)` | one row per group, keys as the sorted index | 3 rows: France, Germany, UK |
| `.transform(...)` | one value per original row, same index as df | 7 rows |
| `.filter(...)` | the original rows, only from groups that pass | some of the 7 rows, all columns |
| `.apply(...)` | depends on what the function returns | one number per group gives 3 rows |

### agg: one row per group

```python
df.groupby("Country")["revenue"].sum()
# France      26.0
# Germany    120.0
# UK          28.0

df.groupby("Country")["revenue"].agg(lambda s: s.max() - s.min())
# France 14.0, Germany 0.0, UK 10.0       <- Germany: only 120 is known, so 120 - 120
```

Named aggregation gives several columns at once. The pattern is `new_name=(column, function)`.

```python
df.groupby("Country").agg(total=("revenue", "sum"),
                          lines=("Invoice", "size"),
                          orders=("Invoice", "nunique"))
```

| Country | total | lines | orders |
| --- | --- | --- | --- |
| France | 26.0 | 2 | 2 |
| Germany | 120.0 | 2 | 2 |
| UK | 28.0 | 3 | 2 |

### transform: the group's answer, pasted onto every row

`transform("sum")` puts each country's total on each of its rows. That makes row-level math against the group easy, such as percent of the group.

```python
df.groupby("Country")["revenue"].transform("sum")
# 28.0, 28.0, 28.0, 26.0, 26.0, 120.0, 120.0

(df["revenue"] / df.groupby("Country")["revenue"].transform("sum")).round(3)
# 0.536, 0.286, 0.179, 0.769, 0.231, NaN, 1.000

df.groupby("Country")["revenue"].transform(lambda s: s - s.mean())
# 5.67, -1.33, -4.33, 7.0, -7.0, NaN, 0.0   <- distance from the country's average
```

Other useful transforms: `transform("size")` for the group's row count on every row, `transform("min")` on a date for each customer's first purchase date.

### A group of only NaN sums to 0

Invoice A5 has a single line, and its revenue is NaN. Its sum is **0.0, not NaN**, so "unknown" looks like "zero". That's true for both agg and transform.

```python
df.groupby("Invoice")["revenue"].sum()
# A1 23.0, A2 5.0, A3 20.0, A4 6.0, A5 0.0, A6 120.0

df.groupby("Invoice")["revenue"].transform("sum")
# 23.0, 23.0, 5.0, 20.0, 6.0, 0.0, 120.0     <- row 5 is 0.0

df.groupby("Invoice")["revenue"].sum(min_count=1)
# A5 is NaN                                   <- needs at least 1 real value
```

`mean()` behaves differently: the mean of only NaN is NaN.

### filter: keep or drop whole groups

The function gets one group's rows and must return a single True or False. The result is the original rows, not a summary.

```python
df.groupby("CustomerID").filter(lambda g: len(g) >= 2)
# rows 0, 1, 2 (customer 101) and rows 4, 5 (customer 103)

df.groupby("Country").filter(lambda g: g["revenue"].sum() >= 27)
# UK (28) and Germany (120) rows; France (26) is dropped
```

Returning a number instead of True/False raises `TypeError: filter function returned a float64, but expected a scalar bool`.

### groupby apply: the last resort

Use `apply` only when the answer needs **two or more columns of the same group**, like a ratio of two sums. If one column is enough, use `agg` or `transform`, which are faster and give a predictable shape.

```python
df.groupby("Country").apply(lambda g: g["revenue"].sum() / g["Quantity"].sum())
# France 1.857, Germany 30.0, UK 3.111

# one column is enough here, so agg does the same job:
df.groupby("Country")["Quantity"].agg(lambda s: (s >= 5).mean())
# France 0.5, Germany 0.0, UK 0.333          <- share of lines with 5 or more
```

### Grain: count the right thing

Read what the question counts: lines (rows), orders (invoices) or customers.

| Question | Code | UK answer |
| --- | --- | --- |
| How many lines? | `.size()` | 3 |
| How many orders? | `["Invoice"].nunique()` | 2 (A1, A2) |
| How many customers? | `["CustomerID"].nunique()` | 1 (101) |
| How many known prices? | `["Price"].count()` | 3 |

Average order value needs two steps: first sum revenue per invoice, then average those sums: `df.groupby("Invoice")["revenue"].sum().mean()`.

### Small details that show up

- Group keys come out **sorted** as the index (France, Germany, UK). Add `.reset_index()` to turn them back into a column.
- Grouping by two keys gives a two-level index: `df.groupby(["Country", "CustomerID"])["revenue"].sum()`.
- Rows with NaN in the **group key** are dropped unless you pass `dropna=False`.
- `first()` / `last()` follow table order, so sort first if "first" means earliest.

## Ordered group operations: diff, shift, cumcount, cumsum

These work like transform: one value per original row, computed within each group in **table order**. If "previous" means "earlier in time", sort by date first.

| Method | What each row gets | First row of each group |
| --- | --- | --- |
| `.diff()` | this value minus the previous one in the group | NaN (NaT for dates) |
| `.shift(1)` | the previous row's value in the group | NaN |
| `.cumcount()` | 0, 1, 2, ... position within the group | 0 |
| `.cumsum()` | running total within the group | its own value |

The three examples below sort by InvoiceDate and group by CustomerID. The rows come back in date order, with their original row numbers.

```python
d = df.sort_values("InvoiceDate")

d.groupby("CustomerID")["InvoiceDate"].diff()
d.groupby("CustomerID")["revenue"].shift(1)
d.groupby("CustomerID").cumcount()
```

| row | CustomerID | InvoiceDate | diff | shift(1) of revenue | cumcount |
| --- | --- | --- | --- | --- | --- |
| 0 | 101 | 2011-01-04 | NaT | NaN | 0 |
| 1 | 101 | 2011-01-04 | 0 days | 15.0 | 1 |
| 3 | 102 | 2011-01-07 | NaT | NaN | 0 |
| 2 | 101 | 2011-02-10 | 37 days | 8.0 | 2 |
| 4 | 103 | 2011-03-02 | NaT | NaN | 0 |
| 5 | 103 | 2011-03-15 | 13 days | 6.0 | 1 |
| 6 | 104 | 2011-03-20 | NaT | NaN | 0 |

Read row 2: customer 101's previous line was on 2011-01-04, so the gap is 37 days. The previous line's revenue was 8.0, and this is the customer's third line (cumcount 2, because it starts at 0).

The running total per customer, in table order:

```python
df.groupby("CustomerID")["revenue"].cumsum()
# 15.0, 23.0, 28.0, 20.0, 6.0, NaN, 120.0
```

Row 5 is NaN because its own revenue is NaN. The running total skips it, but the row itself still shows NaN.

To turn a day gap into a number, use `.dt.days`: `d.groupby("CustomerID")["InvoiceDate"].diff().dt.days` gives 37.0 for row 2.

## map, cut and np.select

### map with a dict: a lookup

Each value is looked up in the dict. **A value that isn't in the dict becomes NaN**, not left as it was.

```python
df["Country"].map({"UK": "GB", "France": "FR"})
# GB, GB, GB, FR, FR, NaN, NaN          <- Germany isn't in the dict

df["Country"].map({"UK": "GB", "France": "FR"}).fillna("other")
# GB, GB, GB, FR, FR, other, other
```

`map` with a function works like `apply` on a Series: `df["Country"].map(lambda c: c[:2].upper())` gives UK, UK, UK, FR, FR, GE, GE.

### pd.cut: numbers into labelled bins

`bins` lists the edges, so 4 edges make 3 bins and need 3 labels. By default each bin includes its **right** edge and excludes its left.

```python
pd.cut(df["Quantity"], bins=[0, 2, 5, 100], labels=["small", "medium", "large"])
```

| Bin | Includes | Label |
| --- | --- | --- |
| (0, 2\] | more than 0, up to and including 2 | small |
| (2, 5\] | more than 2, up to and including 5 | medium |
| (5, 100\] | more than 5, up to and including 100 | large |

Quantities 6, 2, 1, 10, 4, 3, 1 become: large, small, small, large, medium, medium, small.

- A value on the left edge or outside all bins becomes **NaN**: with these bins, 0 and 101 are both NaN.
- `right=False` flips the edges to \[0, 2), \[2, 5), \[5, 100). Then 2 becomes "medium" instead of "small".
- The result is a categorical column with ordered labels: small < medium < large.

### np.select: several conditions, first True wins

```python
np.select([df["Price"] >= 100, df["Price"] >= 3],
          ["high", "mid"],
          default="low")
# ['low' 'mid' 'mid' 'low' 'low' 'low' 'high']
```

Conditions are checked in order, and each row gets the value of the **first** one that's True. Put the strictest first: if `>= 3` came first, 120 would be labelled "mid". NaN fails every condition, so it gets the default.

### Ways to write the same "three bands" rule

For price bands of "high" at 100 or more, "mid" at 3 or more and "low" otherwise, all of these give the same seven labels on the shop table. Each one puts the NaN row in "low".

```python
df["Price"].apply(lambda p: "high" if p >= 100 else ("mid" if p >= 3 else "low"))
np.where(df["Price"] >= 100, "high", np.where(df["Price"] >= 3, "mid", "low"))
np.select([df["Price"] >= 100, df["Price"] >= 3], ["high", "mid"], default="low")
```

`pd.cut` is close, but it isn't the same: it leaves NaN as NaN, and its edges include the right end by default.

## Errors and traps

### Error → cause

When a question asks "what happens?", check this table before predicting a normal output.

| You see | Usual cause | Example that triggers it |
| --- | --- | --- |
| `SyntaxError: expected 'else' after 'if' expression` | an if without an else in a lambda | `lambda q: "bulk" if q >= 5` |
| `KeyError: 'Quantity'` | a row rule without `axis=1`, or a misspelled column | `df.apply(lambda r: r["Quantity"] * r["Price"])` |
| `AttributeError: 'int' object has no attribute 'str'` | `.str` or `.dt` used inside apply, where you hold one value | `df["Quantity"].apply(lambda q: q.str.len())` |
| `TypeError: object of type 'float' has no len()` | a NaN reached a text rule | `df["Description"].apply(len)` |
| `ValueError: The truth value of a Series is ambiguous` | `if` / `and` / `or` on a whole column | `df.loc[df["Quantity"] >= 5 and df["Price"] > 2]` |
| `TypeError: filter function returned a float64...` | filter's function returned a number, not True/False | `.filter(lambda g: g["revenue"].sum())` |
| A column of `None` | the function prints instead of returning | `.apply(lambda q: print(q))` |

For the ValueError, use `&` and `|` with brackets around each condition: `df.loc[(df["Quantity"] >= 5) & (df["Price"] > 2)]` returns row 0 only.

### Traps that give a wrong answer with no error

- **assign returns a copy.** Without `df = df.assign(...)`, df doesn't change.
- **NaN takes the else branch** in if/else, `np.where` and `np.select`.
- **map with a dict turns unlisted values into NaN.**
- **A group of only NaN sums to 0**, so unknown looks like zero. `mean()` gives NaN instead.
- **count() counts non-missing values; size() counts rows.**
- **np.select and nested ternaries take the first True test**, so put the strictest first.
- **diff, shift, cumcount, first and last follow table order.** Sort first.
- **agg shrinks; transform keeps every row; filter returns original rows**, not a summary.
- **Wrong grain:** counting lines when the question asks about orders or customers.
- **Rows with NaN in the group key vanish** unless `dropna=False`.
- **df.apply defaults to columns.** Row rules need `axis=1`.

### Apply version → faster version

The quiz may show both and ask whether they match. They match on these, including the NaN row, unless noted.

| Row-by-row (slow) | Vectorized (fast) |
| --- | --- |
| `df.apply(lambda r: r["Quantity"] * r["Price"], axis=1)` | `df["Quantity"] * df["Price"]` |
| `df["Quantity"].apply(lambda q: "bulk" if q >= 5 else "single")` | `np.where(df["Quantity"] >= 5, "bulk", "single")` |
| `df["Description"].apply(lambda t: t.upper())` (crashes on NaN) | `df["Description"].str.upper()` (keeps NaN) |
| `df.groupby("Country")["revenue"].apply(lambda s: s.sum())` | `df.groupby("Country")["revenue"].sum()` |
| `df.groupby("Country").apply(lambda g: (g["Quantity"] >= 5).mean())` | `df.groupby("Country")["Quantity"].agg(lambda s: (s >= 5).mean())` |

## Templates for write-a-few-lines questions

Find the line that matches the question, then swap in its column names, thresholds and labels. Every line was run on the shop table, and the comment shows what it gives.

### New column from one column

```python
# two labels: "bulk" at 5 or more, "single" otherwise
df["size"] = df["Quantity"].apply(lambda q: "bulk" if q >= 5 else "single")
# bulk, single, single, bulk, single, single, single

# three labels plus missing: "unknown" for NaN, "high" at 100+, "mid" at 3+, "low" otherwise
df["band"] = df["Price"].apply(
    lambda p: "unknown" if pd.isna(p) else ("high" if p >= 100 else ("mid" if p >= 3 else "low")))
# low, mid, mid, low, low, unknown, high

# lookup with a fallback: "other" for anything not in the dict
df["code"] = df["Country"].map({"UK": "GB", "France": "FR"}).fillna("other")
# GB, GB, GB, FR, FR, other, other

# numeric bins: (0, 2] small, (2, 5] medium, (5, 100] large
df["qty_band"] = pd.cut(df["Quantity"], bins=[0, 2, 5, 100], labels=["small", "medium", "large"])
# large, small, small, large, medium, medium, small
```

### New column from two or more columns

```python
df["line_total"] = df.apply(lambda r: r["Quantity"] * r["Price"], axis=1)
# 15.0, 8.0, 5.0, 20.0, 6.0, NaN, 120.0

# same result, faster:
df["line_total"] = df["Quantity"] * df["Price"]
```

### Group total or share on every row

```python
df["cust_total"] = df.groupby("CustomerID")["revenue"].transform("sum")
# 28.0, 28.0, 28.0, 20.0, 6.0, 6.0, 120.0

df["pct_of_country"] = df["revenue"] / df.groupby("Country")["revenue"].transform("sum")
# 0.536, 0.286, 0.179, 0.769, 0.231, NaN, 1.0
```

### Summary table, one row per group

```python
summary = (df.groupby("Country")
             .agg(total=("revenue", "sum"),
                  orders=("Invoice", "nunique"),
                  customers=("CustomerID", "nunique"))
             .sort_values("total", ascending=False))
# Germany 120.0 / 2 / 2,  UK 28.0 / 2 / 1,  France 26.0 / 2 / 2
```

### Keep only groups that pass a rule

```python
# customers with 2 or more orders (invoices), keeping all their rows
repeat = df.groupby("CustomerID").filter(lambda g: g["Invoice"].nunique() >= 2)
# rows 0, 1, 2 (customer 101: A1, A2) and 4, 5 (customer 103: A4, A5)
```

### Ratio that needs two columns per group

```python
ratio = df.groupby("Country").apply(lambda g: g["revenue"].sum() / g["Quantity"].sum())
# France 1.857, Germany 30.0, UK 3.111
```

### Days since the customer's previous line

```python
d = df.sort_values("InvoiceDate")
df["days_since_prev"] = d.groupby("CustomerID")["InvoiceDate"].diff().dt.days
# NaN, 0.0, 37.0, NaN, NaN, 13.0, NaN     (in original row order)
```

Assigning back to `df` lines the values up by row number, so the sorting doesn't scramble the column.

### Add a column, filter on it, pick columns

```python
big = (df
         .assign(unit=lambda d: d["revenue"] / d["Quantity"])
         .loc[lambda d: d["unit"] >= 3, ["Invoice", "Country", "unit"]])
# rows 1 (A1, UK, 4.0), 2 (A2, UK, 5.0), 6 (A6, Germany, 120.0)
```

### Before you hand it in

- [ ] Every if in a lambda has an else.
- [ ] Row rules have `axis=1`.
- [ ] NaN is handled if the column has any (`pd.isna` first, or `isinstance(t, str)` for text).
- [ ] The result is saved (`df["new"] = ...` or `df = df.assign(...)`).
- [ ] It counts the right grain: lines, orders or customers.
- [ ] It's sorted first if the rule says first, last, previous or running.
