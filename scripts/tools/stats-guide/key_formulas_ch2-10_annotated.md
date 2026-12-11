# Key Formulas — Chapters 2–10 (annotated + Excel)
*Textbook formula numbers preserved. Each chapter opens with what it's for and any new symbols. Excel functions are listed wherever one exists, so you can work by hand or by spreadsheet.*

Table of contents
- [Chapter 2 — Frequency & Classes](#chapter-2--frequency--classes)
- [Chapter 3 — Descriptive Measures & Relationships](#chapter-3--descriptive-measures--relationships)
- [Chapter 4 — Counting & Basic Probability](#chapter-4--counting--basic-probability)
- [Chapter 5 — Discrete Random Variables](#chapter-5--discrete-random-variables)
- [Chapter 6 — Continuous Distributions](#chapter-6--continuous-distributions)
- [Chapter 7 — Sampling Distributions](#chapter-7--sampling-distributions)
- [Chapter 8 — Confidence Intervals & Sample Size](#chapter-8--confidence-intervals--sample-size)
- [Chapter 9 — Hypothesis Tests (single-sample)](#chapter-9--hypothesis-tests-single-sample)
- [Chapter 10 — Two-Sample Procedures](#chapter-10--two-sample-procedures)
- [Symbol Collisions to Watch](#symbol-collisions-to-watch)
- [Excel Cheat Sheet](#excel-cheat-sheet)
- [Notes & Quick Reminders](#notes--quick-reminders)

---

## Chapter 2 — Frequency & Classes
**For:** organizing raw data into tables/histograms before analyzing it.

**New symbols**
- `n` — sample size (number of observations)
- *class* — one bin/interval in a frequency table

- Relative frequency (2.1) — *proportion of data falling in a class*
  `relative frequency = (frequency of class) / n`
  → EXCEL: `=COUNTIF(data,">="&low)-COUNTIF(data,">="&high)` then divide by `=COUNT(data)`; or `=FREQUENCY(data, bins)` for all classes at once

- Approximate class width (2.2) — *how wide to make each bin, given a chosen number of bins*
  `class width ≈ (largest data value − smallest data value) / (number of classes)`
  → EXCEL: `=(MAX(data)-MIN(data))/k`

---

## Chapter 3 — Descriptive Measures & Relationships
**For:** summarizing one variable (center, spread, position) or the relationship between two.

**New symbols**
- `xᵢ` — the i-th observation; `Σ` — "sum of"
- `x̄` — sample mean · `μ` — population mean
- `N` — population size (vs. `n` = sample size)
- `s²`, `s` — sample variance, sample standard deviation
- `σ²`, `σ` — population variance, population standard deviation
- `Q1`, `Q3` — 1st and 3rd quartiles (25th, 75th percentiles)
- `sₓᵧ`, `σₓᵧ` — sample / population covariance
- `rₓᵧ`, `ρₓᵧ` — sample / population correlation coefficient
- `wᵢ` — weight assigned to observation i

> Rule of thumb: **Latin letters (x̄, s, r) = sample. Greek letters (μ, σ, ρ) = population.** Dividing by `n − 1` is always a sample formula.
> In Excel, `.S` = sample, `.P` = population. Same distinction, different notation.

**Measures of center**
- Sample mean (3.1) — `x̄ = (Σ xi) / n` → EXCEL: `=AVERAGE(data)`
- Population mean (3.2) — `μ = (Σ xi) / N` → EXCEL: `=AVERAGE(data)` *(same function; the difference is what data you feed it)*
- Weighted mean (3.3) — *when observations count unequally (GPA, cost per unit)*
  `x̄ = (Σ wi·xi) / (Σ wi)` → EXCEL: `=SUMPRODUCT(weights,values)/SUM(weights)`
- Geometric mean (3.4) — *for average growth/return rates over time*
  `x̄_g = (x1·x2·…·xn)^(1/n)` → EXCEL: `=GEOMEAN(data)` *(feed it growth factors like 1.05, not 5%)*

**Measures of position**
- Location of the pth percentile (3.5) — *gives the position in the sorted list, not the value*
  `L_p = (p / 100) · (n + 1)`
  → EXCEL: `=PERCENTILE.EXC(data, p)` returns the value directly — `.EXC` uses this same (n+1) rule, so it matches the textbook. `.INC` uses a different rule and can disagree.
- Interquartile range (3.6) — *spread of the middle 50%, resistant to outliers*
  `IQR = Q3 − Q1` → EXCEL: `=QUARTILE.EXC(data,3)-QUARTILE.EXC(data,1)`
- z-score (3.12) — *how many standard deviations an observation sits from the mean*
  `z_i = (xi − x̄) / s` → EXCEL: `=STANDARDIZE(x, mean, s)`

**Measures of spread**
- Population variance (3.7) — `σ² = Σ (xi − μ)² / N` → EXCEL: `=VAR.P(data)`
- Sample variance (3.8) — `s² = Σ (xi − x̄)² / (n − 1)` → EXCEL: `=VAR.S(data)`
- Sample standard deviation (3.9) — `s = √(s²)` → EXCEL: `=STDEV.S(data)`
- Population standard deviation (3.10) — `σ = √(σ²)` → EXCEL: `=STDEV.P(data)`
- Coefficient of variation (3.11) — *spread as a % of the mean; compares variability across different units/scales*
  `CV = (standard deviation / mean) × 100%` → EXCEL: `=STDEV.S(data)/AVERAGE(data)*100`

**Two variables together**
- Sample covariance (3.13) — `s_xy = Σ (xi − x̄)(yi − ȳ) / (n − 1)` → EXCEL: `=COVARIANCE.S(x,y)`
- Population covariance (3.14) — `σ_xy = Σ (xi − μx)(yi − μy) / N` → EXCEL: `=COVARIANCE.P(x,y)`
- Pearson correlation, sample (3.15) — `r_xy = s_xy / (s_x · s_y)` → EXCEL: `=CORREL(x,y)`
- Pearson correlation, population (3.16) — `ρ_xy = σ_xy / (σ_x · σ_y)` → EXCEL: `=CORREL(x,y)` *(same function)*

> Covariance gives direction only (its size depends on units). Correlation rescales it to **−1 to +1**, so it gives direction *and* strength.
> Fast route to most of this section: **Data → Data Analysis → Descriptive Statistics** (check "Summary statistics").

---

## Chapter 4 — Counting & Basic Probability
**For:** probability of events, before any random variable is defined.

**New symbols**
- `P(A)` — probability of event A
- `Aᶜ` — complement of A ("not A")
- `A ∪ B` — union ("A **or** B, or both") · `A ∩ B` — intersection ("A **and** B")
- `P(A | B)` — conditional probability: probability of A **given that** B already happened
- `n!` — factorial: n × (n−1) × … × 1 → EXCEL: `=FACT(n)`
- `Aᵢ` — one of several mutually exclusive prior events (Bayes')

**Counting**
- Combinations (4.1) — *order does NOT matter (committees, samples, hands of cards)*
  `C(n, x) = n! / [x! (n − x)!]` → EXCEL: `=COMBIN(n, x)`
- Permutations (4.2) — *order DOES matter (rankings, arrangements, assigning distinct roles)*
  `P(n, x) = n! / (n − x)!` → EXCEL: `=PERMUT(n, x)`

**Probability laws** — *no Excel functions for these; they're arithmetic on probabilities you already have*
- Complement rule (4.5) — *"at least one" problems are usually easier via the complement*
  `P(A) = 1 − P(Aᶜ)`
- Addition law (4.6) — *for "or"; subtract the overlap so it isn't double-counted*
  `P(A ∪ B) = P(A) + P(B) − P(A ∩ B)`
  - Mutually exclusive (can't both happen): `P(A ∩ B) = 0`, so it reduces to `P(A) + P(B)`
- Conditional probability (4.7 / 4.8)
  `P(A | B) = P(A ∩ B) / P(B)` · `P(B | A) = P(A ∩ B) / P(A)`
- Multiplication law (4.11 / 4.12) — *for "and"*
  `P(A ∩ B) = P(B) · P(A | B) = P(A) · P(B | A)`
- Independent events (4.13) — *knowing B tells you nothing about A*
  `P(A ∩ B) = P(A) · P(B)`, equivalently `P(A | B) = P(A)`
- Bayes' theorem (4.19) — *you know P(B | A) but the question asks for P(A | B) — flips the conditioning after new evidence arrives*
  `P(Ai | B) = P(Ai)·P(B | Ai) / Σ_j [P(Aj)·P(B | Aj)]`
  → in Excel, build a table of columns: prior `P(Aj)`, likelihood `P(B|Aj)`, joint = product, then posterior = joint / `SUM(joint column)`

---

## Chapter 5 — Discrete Random Variables
**For:** countable outcomes (0, 1, 2, … successes/arrivals/defectives).

**New symbols**
- `X` — a random variable; `x` — a specific value it can take
- `f(x)` — probability mass function: P(X = x)
- `E(X)` — expected value = long-run mean of X (same thing as μ here)
- `Var(X)` — variance of X (same thing as σ²)
- `p` — probability of success on one trial
- `r` — number of successes **in the population** (hypergeometric only)
- `a`, `b` — constants in a linear combination

> Every distribution function below takes a final **cumulative** argument: `FALSE` = exactly x, `TRUE` = x or fewer. For "at least x", use `1 − (cumulative up to x−1)`.

**General discrete**
- Discrete uniform pmf (5.3) — *all n outcomes equally likely (fair die)* — `f(x) = 1 / n`
- Expected value (5.4) — `E(X) = μ = Σ x · f(x)` → EXCEL: `=SUMPRODUCT(x_range, f_range)`
- Variance (5.5) — `Var(X) = σ² = Σ (x − μ)² · f(x)` → EXCEL: `=SUMPRODUCT((x_range-mu)^2, f_range)`

**Combining random variables** *(portfolio / total-of-two-things problems)*
- Covariance (5.6) — `σ_xy = [Var(X + Y) − Var(X) − Var(Y)] / 2`
- Correlation (5.7) — `ρ_xy = σ_xy / (σ_x · σ_y)`
- Expectation is linear (5.8) — `E(aX + bY) = a·E(X) + b·E(Y)`
- Variance of a linear combination (5.9) — *variance is NOT linear; the covariance term is what matters*
  `Var(aX + bY) = a² Var(X) + b² Var(Y) + 2ab·σ_xy`
  - If X and Y are independent, `σ_xy = 0` and the last term drops out
  - For a **difference** (a = 1, b = −1): `Var(X − Y) = Var(X) + Var(Y) − 2σ_xy` — variances still **add** when independent

**Binomial** — *fixed n trials, two outcomes, constant p, independent trials. "How many out of n?"*
- Binomial coefficient (5.10) — `C(n, x) = n! / [x!(n − x)!]` → EXCEL: `=COMBIN(n,x)`
- Binomial pmf (5.12) — `f(x) = C(n, x) p^x (1 − p)^(n − x)`
  → EXCEL: exactly x = `=BINOM.DIST(x, n, p, FALSE)` · x or fewer = `=BINOM.DIST(x, n, p, TRUE)`
  → smallest x meeting a cumulative target: `=BINOM.INV(n, p, target)`
- Expectation (5.13) — `E(X) = μ = n p`
- Variance (5.14) — `Var(X) = σ² = n p (1 − p)`

**Poisson** — *counts of events per interval of time/space, no fixed n. "How many arrivals per hour?"*
- Poisson pmf (5.15) — `f(x) = μ^x e^{−μ} / x!`
  → EXCEL: `=POISSON.DIST(x, mean, FALSE)` for exactly x, `TRUE` for x or fewer
  - `μ` = mean occurrences **in the interval given**; rescale it if the interval changes
  - Mean and variance are both μ

**Hypergeometric** — *like binomial but sampling WITHOUT replacement, so p changes each draw*
- pmf (5.16) — `f(x) = [C(r, x) · C(N − r, n − x)] / C(N, n)`
  → EXCEL: `=HYPGEOM.DIST(x, n, r, N, FALSE)` — argument order is *successes in sample, sample size, successes in population, population size*
- Expectation (5.17) — `E(X) = μ = n · (r / N)`
- Variance (5.18) — `Var(X) = n·(r/N)·(1 − r/N)·[(N − n) / (N − 1)]`

---

## Chapter 6 — Continuous Distributions
**For:** variables measured on a scale (time, weight, dollars). Probability = **area** under the curve, so P(X = any exact value) = 0.

**New symbols**
- `f(x)` — now a probability **density** function (height, not probability)
- `a`, `b` — lower and upper limits of a uniform distribution
- `e` ≈ 2.71828 · `π` ≈ 3.14159
- `x₀` — a specific cutoff value being asked about

- Uniform pdf (6.1) — *every interval of equal length is equally likely*
  `f(x) = 1/(b − a) for a ≤ x ≤ b ; 0 otherwise`
  - Probabilities are just rectangles: `P(c ≤ X ≤ d) = (d − c)/(b − a)` → EXCEL: `=(d-c)/(b-a)`
- Normal pdf (6.2) — *the bell curve; you rarely use this formula directly*
  `f(x) = (1 / (σ √(2π))) · exp[ −½ ((x − μ)/σ)² ]` → EXCEL: `=NORM.DIST(x, μ, σ, FALSE)` gives this height
- Standardization (6.3) — *converts any normal into the standard normal so one table works for all*
  `z = (x − μ) / σ` → EXCEL: `=STANDARDIZE(x, μ, σ)`
- **Normal probabilities** (the workhorse)
  → area to the left: `=NORM.DIST(x, μ, σ, TRUE)` · standard normal: `=NORM.S.DIST(z, TRUE)`
  → area to the right: `=1-NORM.DIST(x, μ, σ, TRUE)`
  → between two values: `=NORM.DIST(hi,μ,σ,TRUE)-NORM.DIST(lo,μ,σ,TRUE)`
  → **backwards** (given a probability, find the x): `=NORM.INV(p, μ, σ)` · standard normal: `=NORM.S.INV(p)`
- Exponential pdf (6.4) — *time BETWEEN Poisson events (waiting time, time until failure)*
  `f(x) = (1/μ) e^{−x/μ}, for x ≥ 0`
- Exponential CDF (6.5) — *this is the one you actually compute with*
  `P(X ≤ x₀) = 1 − e^{−x₀ / μ}`
  → EXCEL: `=EXPON.DIST(x₀, 1/μ, TRUE)` — note Excel wants the **rate** (1/μ), not the mean

> Poisson and exponential are the same process from two angles: Poisson counts events per interval, exponential measures the gap between them. If Poisson mean is λ per hour, exponential mean is μ = 1/λ hours.

---

## Chapter 7 — Sampling Distributions
**For:** how a statistic (x̄ or p̂) varies from sample to sample. The bridge from descriptive stats to inference.

**New symbols**
- `p̂` — sample proportion (the statistic) · `p` — population proportion (the parameter)
- `σ_x̄` — **standard error** of the mean: the SD of x̄ across all possible samples (not the SD of the data)
- `σ_p̂` — standard error of the proportion
- CLT — Central Limit Theorem

- Expected value of x̄ (7.1) — `E(x̄) = μ`  *(x̄ is unbiased — centered on the truth)*
- Standard error of x̄ (7.2)
  - Infinite/large population: `σ_x̄ = σ / √n` → EXCEL: `=σ/SQRT(n)`
  - Finite population: `σ_x̄ = (σ / √n) · √((N − n) / (N − 1))` → EXCEL: `=σ/SQRT(n)*SQRT((N-n)/(N-1))`
- Expected value of p̂ (7.4) — `E(p̂) = p`
- Standard error of p̂ (7.5)
  - Infinite population: `σ_p̂ = √[p(1 − p) / n]` → EXCEL: `=SQRT(p*(1-p)/n)`
  - Finite population: `σ_p̂ = √[p(1 − p) / n] · √((N − n) / (N − 1))` → EXCEL: `=SQRT(p*(1-p)/n)*SQRT((N-n)/(N-1))`

> Once you have a standard error, probability questions about x̄ are just normal-distribution questions:
> `P(x̄ < value)` → EXCEL: `=NORM.DIST(value, μ, σ/SQRT(n), TRUE)`
>
> **CLT:** for large n, the sampling distribution of x̄ (or p̂) is approximately normal regardless of the population's shape. Rules of thumb: n ≥ 30 for means; np and n(1−p) both ≥ 5 for proportions.
> Note the √n in the denominator — quadrupling the sample size only halves the standard error.

---

## Chapter 8 — Confidence Intervals & Sample Size
**For:** estimating an unknown parameter with a range instead of a single number.

**New symbols**
- `α` — significance level; confidence level = `1 − α` (95% CI → α = 0.05)
- `z_{α/2}`, `t_{α/2}` — **critical value**: cuts off α/2 in each tail (for 95%, z = 1.96)
- `df` — degrees of freedom; `df = n − 1` for a single sample
- `E` — **margin of error** (the ± part). *Careful: unrelated to `E(X)` in Ch. 5.*
- `p*` — planning value for p used before data is collected

**Form of every CI in this course: `point estimate ± (critical value × standard error)`**

**Getting critical values**
- `z_{α/2}` → EXCEL: `=NORM.S.INV(1-α/2)`
- `t_{α/2}` → EXCEL: `=T.INV(1-α/2, df)` or, more directly, `=T.INV.2T(α, df)`

**The intervals**
- CI for a mean, σ known (8.1) — `x̄ ± z_{α/2} · (σ / √n)`
  → EXCEL margin: `=NORM.S.INV(1-α/2)*σ/SQRT(n)` or the shortcut `=CONFIDENCE.NORM(α, σ, n)`
- CI for a mean, σ unknown (8.2) — *the usual real-world case; s replaces σ, so t replaces z*
  `x̄ ± t_{α/2, df} · (s / √n)`
  → EXCEL margin: `=T.INV.2T(α, n-1)*s/SQRT(n)` or the shortcut `=CONFIDENCE.T(α, s, n)`
  → then the interval is `=x̄-margin` and `=x̄+margin`
- CI for a proportion (8.6) — `p̂ ± z_{α/2} · √[ p̂(1 − p̂) / n ]`
  → EXCEL margin: `=NORM.S.INV(1-α/2)*SQRT(p̂*(1-p̂)/n)` *(no built-in shortcut for this one)*

**Planning sample size**
- For a mean (8.3) — `n = (z_{α/2}² · σ²) / E²` → EXCEL: `=ROUNDUP(NORM.S.INV(1-α/2)^2*σ^2/E^2, 0)`
- For a proportion (8.7) — `n = (z_{α/2}² · p*(1 − p*)) / E²` → EXCEL: `=ROUNDUP(NORM.S.INV(1-α/2)^2*p*(1-p)/E^2, 0)`
  - use `p* = 0.5` when p is unknown — it maximizes required n, so it's the safe choice
  - always **round n up** (hence `ROUNDUP`)

> t vs. z: use t whenever σ is unknown and you estimated it with s. t is wider (fatter tails) to pay for that extra uncertainty, and approaches z as n grows.
> ToolPak shortcut: **Data → Data Analysis → Descriptive Statistics** with "Confidence Level for Mean" checked returns the t-based margin of error.

---

## Chapter 9 — Hypothesis Tests (single-sample)
**For:** testing a *claim* about one parameter, rather than estimating it.

**New symbols**
- `H₀` — null hypothesis (status quo; assumed true unless the data contradicts it)
- `Hₐ` — alternative hypothesis (what you're trying to show)
- `μ₀`, `p₀` — the claimed/hypothesized value being tested
- `p-value` — probability of a sample result this extreme **if H₀ were true**
- `Φ(z)` — cumulative area up to z on the standard normal (what a z-table gives); same as `NORM.S.DIST(z,TRUE)`
- `β` — probability of a Type II error (failing to reject a false H₀); `z_β` is its critical value
- `μₐ` — a specific alternative value of μ you want to be able to detect

**Decision rule: reject H₀ if p-value < α.**

**Test statistics**
- Mean, σ known (9.1) — `z = (x̄ − μ0) / (σ / √n)` → EXCEL: `=(x̄-μ0)/(σ/SQRT(n))`
- Mean, σ unknown (9.2) — `t = (x̄ − μ0) / (s / √n)`, df = n − 1 → EXCEL: `=(x̄-μ0)/(s/SQRT(n))`
- Proportion (9.4) — *note it uses `p₀`, not p̂, in the standard error — H₀ is assumed true*
  `z = (p̂ − p0) / √[ p0(1 − p0) / n ]` → EXCEL: `=(p̂-p0)/SQRT(p0*(1-p0)/n)`

**Turning the test statistic into a p-value**

| Tail | Formula | Excel (z) | Excel (t) | By table (z) |
|---|---|---|---|---|
| Two-tailed (≠) | `2 × P(dist > \|stat\|)` | `=2*(1-NORM.S.DIST(ABS(z),TRUE))` | `=T.DIST.2T(ABS(t),df)` | `2(1 − Φ(\|z\|))` |
| Upper (>) | `P(dist > stat)` | `=1-NORM.S.DIST(z,TRUE)` | `=T.DIST.RT(t,df)` | `1 − Φ(z)` |
| Lower (<) | `P(dist < stat)` | `=NORM.S.DIST(z,TRUE)` | `=T.DIST(t,df,TRUE)` | `Φ(z)` |

*(`T.DIST.2T` and `T.DIST.RT` are the shorter equivalents of `2*(1-T.DIST(ABS(t),df,TRUE))` and `1-T.DIST(t,df,TRUE)`. `T.DIST.2T` requires a non-negative input, hence `ABS`.)*

**Sample size for a one-tailed test about a mean (9.7)** — *how big a sample is needed to detect μₐ with power 1 − β*
  `n = ((z_α + z_β)² · σ²) / (μ0 − μa)²`  (two-tailed: replace `z_α` with `z_{α/2}`)
  → EXCEL: `=ROUNDUP((NORM.S.INV(1-α)+NORM.S.INV(1-β))^2*σ^2/(μ0-μa)^2, 0)`

> The test statistic (`z`, `t`) is computed **from your data**. The critical value (`z_{α/2}`, `t_{α/2}`) comes **from α**. Same letters, different jobs.
> A two-tailed test at level α and a (1−α) CI always agree: reject H₀ exactly when μ₀ falls outside the interval.
> If you have the raw data column rather than summary stats, `=Z.TEST(data, μ0, σ)` returns the **upper-tail** p-value directly (double it for two-tailed).

---

## Chapter 10 — Two-Sample Procedures
**For:** comparing two populations rather than testing one against a fixed number.

**New symbols**
- Subscripts `1`, `2` — which population/sample (`x̄₁`, `n₁`, `s₁`, `p̂₁`)
- `D₀` — hypothesized difference between the two means (almost always 0)
- `x̄_d` — mean of the paired differences · `s_d` — SD of those differences · `μ_d` — hypothesized mean difference
- `p̂` (unsubscripted, 10.14) — **pooled** proportion combining both samples

**First decide: independent samples or matched pairs?**
Matched = each observation in sample 1 is naturally tied to one in sample 2 (same person before/after, same store two methods). If you can pair them, you must — pairing removes person-to-person variation.

**Difference of two means**
- Point estimator (10.1) — `x̄1 − x̄2`
- SE, variances known (10.2) — `SE = √( σ1²/n1 + σ2²/n2 )` → EXCEL: `=SQRT(σ1^2/n1+σ2^2/n2)`  *(variances ADD even for a difference)*
- CI, σ's known (10.4) — `(x̄1 − x̄2) ± z_{α/2} · √( σ1²/n1 + σ2²/n2 )`
  → EXCEL margin: `=NORM.S.INV(1-α/2)*SQRT(σ1^2/n1+σ2^2/n2)`
- Test statistic, σ's known (10.5) — `z = [ (x̄1 − x̄2) − D0 ] / √( σ1²/n1 + σ2²/n2 )`
  → EXCEL: `=((x̄1-x̄2)-D0)/SQRT(σ1^2/n1+σ2^2/n2)`
- CI, σ's unknown (10.6) — `(x̄1 − x̄2) ± t_{α/2, df} · √( s1²/n1 + s2²/n2 )`
  → EXCEL margin: `=T.INV.2T(α, df)*SQRT(s1^2/n1+s2^2/n2)`
- Welch–Satterthwaite df (10.7) — *ugly by hand; let Excel do it. Round DOWN if computing manually.*
  `df ≈ [ (s1²/n1 + s2²/n2)² ] / [ (s1⁴ / (n1²(n1 − 1))) + (s2⁴ / (n2²(n2 − 1))) ]`
  → EXCEL: `=(s1^2/n1+s2^2/n2)^2/((s1^2/n1)^2/(n1-1)+(s2^2/n2)^2/(n2-1))`
- Test statistic, σ's unknown (10.8) — `t = [ (x̄1 − x̄2) − D0 ] / √( s1²/n1 + s2²/n2 )`
  → EXCEL: `=((x̄1-x̄2)-D0)/SQRT(s1^2/n1+s2^2/n2)`

**Matched (paired) samples**
- Test statistic (10.9) — *collapse the pairs into one column of differences, then it's a one-sample t-test*
  `t = (x̄_d − μ_d) / (s_d / √n)`, df = n − 1, where n = number of **pairs**
  → EXCEL: build a differences column, then `=(AVERAGE(d)-μd)/(STDEV.S(d)/SQRT(COUNT(d)))`

**Straight from raw data columns:** `=T.TEST(range1, range2, tails, type)` returns the **p-value** directly.
- `tails`: 1 or 2 · `type`: **1** = paired · **2** = two-sample, equal variances · **3** = two-sample, unequal variances (Welch — matches 10.6–10.8)

**Difference of two proportions**
- Point estimator (10.10) — `p̂1 − p̂2`
- SE, unpooled (10.11) — `SE = √[ p̂1(1 − p̂1)/n1 + p̂2(1 − p̂2)/n2 ]`
  → EXCEL: `=SQRT(p̂1*(1-p̂1)/n1+p̂2*(1-p̂2)/n2)`
- CI (10.13) — `(p̂1 − p̂2) ± z_{α/2} · √[ p̂1(1 − p̂1)/n1 + p̂2(1 − p̂2)/n2 ]`
  → EXCEL margin: `=NORM.S.INV(1-α/2)*SQRT(p̂1*(1-p̂1)/n1+p̂2*(1-p̂2)/n2)`
- Pooled estimator & pooled SE (10.14 & 10.15) — *used only when H₀ says p1 = p2, so both samples estimate one common p*
  `p̂ = (n1·p̂1 + n2·p̂2) / (n1 + n2)` → EXCEL: `=(n1*p̂1+n2*p̂2)/(n1+n2)`
  `SE_pooled = √[ p̂(1 − p̂) · (1/n1 + 1/n2) ]` → EXCEL: `=SQRT(p̂*(1-p̂)*(1/n1+1/n2))`
- Test statistic using pooled p̂ (10.16) — `z = (p̂1 − p̂2) / √[ p̂(1 − p̂) · (1/n1 + 1/n2) ]`
  → EXCEL: `=(p̂1-p̂2)/SQRT(p̂*(1-p̂)*(1/n1+1/n2))`, then p-value via the Ch. 9 table

> **Proportions: CI uses unpooled, hypothesis test uses pooled.** The most commonly missed distinction in the chapter.

---

## Symbol Collisions to Watch
The same letter is reused across chapters with different meanings:

| Symbol | Means | Where |
|---|---|---|
| `E` | expected value, `E(X)` | Ch. 5 |
| `E` | margin of error (the ± part) | Ch. 8 |
| `p` | probability of success per trial | Ch. 5 (binomial) |
| `p` | population proportion | Ch. 7–10 |
| `p̂` | sample proportion of one group | Ch. 7–9, 10 (`p̂1`, `p̂2`) |
| `p̂` | **pooled** proportion across both groups | Ch. 10 (10.14) |
| `f(x)` | probability of exact value x (mass) | Ch. 5 |
| `f(x)` | density (height, not probability) | Ch. 6 |
| `z`, `t` | test statistic computed from data | Ch. 9–10 |
| `z_{α/2}`, `t_{α/2}` | critical value determined by α | Ch. 8–10 |
| `μ` | population mean | Ch. 3, 6–10 |
| `μ` | mean number of occurrences | Ch. 5 (Poisson) |

---

## Excel Cheat Sheet

**Naming conventions that save you lookup time**
- `.S` = sample (divide by n−1) · `.P` = population (divide by N)
- `.DIST` = you have the value, want the probability · `.INV` = you have the probability, want the value
- Final `TRUE` = cumulative (area to the left) · `FALSE` = exact value / density
- `.RT` = right tail · `.2T` = two tails

**Descriptive** — `AVERAGE` `MEDIAN` `MODE.SNGL` `STDEV.S` `STDEV.P` `VAR.S` `VAR.P` `MIN` `MAX` `COUNT` `QUARTILE.EXC` `PERCENTILE.EXC` `STANDARDIZE` `CORREL` `COVARIANCE.S` `COVARIANCE.P` `GEOMEAN` `SUMPRODUCT`

**Counting** — `COMBIN` `PERMUT` `FACT`

**Distributions** — `BINOM.DIST` `BINOM.INV` `POISSON.DIST` `HYPGEOM.DIST` `NORM.DIST` `NORM.INV` `NORM.S.DIST` `NORM.S.INV` `EXPON.DIST` `T.DIST` `T.DIST.RT` `T.DIST.2T` `T.INV` `T.INV.2T`

**Inference shortcuts** — `CONFIDENCE.NORM` `CONFIDENCE.T` `Z.TEST` `T.TEST`

**Data Analysis ToolPak** (Data tab → Data Analysis; enable via File → Options → Add-ins if missing)
- Descriptive Statistics — full summary incl. confidence interval for the mean
- Histogram — frequency table + chart (Ch. 2)
- z-Test: Two Sample for Means — Ch. 10, σ's known
- t-Test: Two-Sample Assuming Unequal Variances — Ch. 10 default (matches 10.6–10.8)
- t-Test: Two-Sample Assuming Equal Variances — only if variances are assumed equal
- t-Test: Paired Two Sample for Means — Ch. 10 matched pairs (10.9)

---

## Notes & Quick Reminders
- `D0` is the hypothesized difference (commonly 0).
- Use pooled-proportion formulas only when H₀ assumes `p1 = p2`.
- Use Welch's df (10.7) when population variances aren't assumed equal.
- Finite population correction `√((N − n)/(N − 1))` applies when sampling without replacement and `n/N > 0.05`. *(Your class notes say this is skipped in BANA 201A — included here for textbook completeness.)*
- Sample sizes always round **up**; degrees of freedom round **down**.
- Latin = sample, Greek = population. Dividing by `n − 1` means it's a sample formula.
- σ known → z. σ unknown → t. This choice is independent of whether you're doing a CI or a test.
- In real formulas, replace `μ`, `σ`, `x̄`, `p̂` with cell references — Excel won't accept the symbols themselves.
