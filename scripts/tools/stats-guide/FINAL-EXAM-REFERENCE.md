# BANA 201A — Final Exam Reference
### Worked problems + step-by-step SPSS / Excel

Built from HW#4, HW#5, and the Final Review questions. Every problem below has
the **answer**, then the **exact clicks** to reproduce it, then the **traps**.

---

# PART 0 — "What kind of problem is this?" decision table

Read the question stem, find the row, jump to the section.

| The question says... | Problem type | Tool | Section |
|---|---|---|---|
| "least-squares regression line", one X | Simple linear regression | SPSS or Excel | §1 |
| "proportion of variation explained" | R Square | either | §1.5 |
| "is the model significant" | F test / ANOVA table | either | §1.3 |
| "assumptions about the error term" | Residual + P-P plots | SPSS or Excel | §1.4 |
| "CI for the slope b₁" | Coefficients table, CI columns | either | §1.1 |
| "CI for the **average/mean** Y when X = ..." | **Mean** prediction interval | SPSS (Save) | §2 |
| "CI for an **individual** when X = ..." | **Individual** prediction interval | SPSS (Save) | §2 |
| Two or more X's | Multiple regression | either | §3 |
| A category with 3 levels (ABC/CBS/NBC) | Dummy variables (k−1 of them) | either | §3.2 |
| Y is 0/1 (cancel, return, sign up) | **Logistic** regression | **SPSS only** | §4 |
| "odds", "Exp(B)", "odds ratio" | Logistic interpretation | SPSS | §4.3 |
| Table of counts, "are proportions the same across groups" | **Chi-square** test | SPSS Crosstabs or Excel | §5 |
| 3+ groups, compare **means** | **ANOVA** | Excel Single Factor | §6 |
| "exponential smoothing", "moving average", "forecast next period" | Smoothing forecast | Excel | §7 |
| "seasonality with linear trend", quarters/terms/hours | Dummy + trend regression | either | §8 |

**One-line rule:** counts → chi-square. Means across 3+ groups → ANOVA.
Numeric Y predicted from X's → regression. 0/1 Y → logistic. Time order → forecasting.

> **Studying rather than sitting the exam?** Go to **Part 12** — every HW and
> review problem indexed by technique, with a coverage check showing which
> topics you've had the fewest reps on.

---

# PART 1 — SIMPLE LINEAR REGRESSION

## Worked problem: Final Review Q1 (Edison electricity)

> Max temperature (°F) is used to forecast daytime electricity consumption
> (1000 KWH) over a 20-day period. Worksheet **Edison**.

### Answers

| Part | Answer |
|---|---|
| a) Regression line | **Ŷ = −0.475 + 0.173 X** |
| b) R² | **0.781** → temperature explains **78.1%** of the variation. F = 64.17, df 1 and 18, p < .001 → **the model is significant at α = .05** |
| c) Assumptions | Errors are normal, mean 0, constant variance, independent. The P-P plot points hug the diagonal (mild wander in the middle); the residual plot is a random cloud around 0 with no funnel and no curve → **assumptions reasonable** |
| d) 95% CI for b₁ | **(0.128, 0.219)** — "95% confident each extra 1°F raises average consumption by between 128 and 219 KWH" |
| e) 95% CI for **mean** Y at X = 80 | **(13.09, 13.67)** |

---

## 1.1 SPSS — running the regression

1. Paste the two columns into **Data View**. Name them in **Variable View**
   (e.g. `Temp`, `Usage`). Measure = Scale.
2. **Analyze → Regression → Linear**
3. `Usage` → **Dependent**, `Temp` → **Independent(s)**
4. Click **Statistics…** → check **Estimates**, **Model fit**,
   **Confidence intervals (95%)** ← *this is what gives you part (d)*
   → **Continue**
5. Click **Plots…** →
   - Move `*ZRESID` into **Y**, `*ZPRED` into **X** (this is the residual plot)
   - Check **Normal probability plot**
   → **Continue**
6. **OK**

### Reading the SPSS output

- **Model Summary** box → `R Square` = .781 → part (b)
- **ANOVA** box → `F` = 64.17, `Sig.` = .000 → part (b) significance
  (report **p < .001**, never "p = 0.000")
- **Coefficients** box:
  - `(Constant)` B = −.475 → that's b₀
  - `Temp` B = .173 → that's b₁
  - `95% Confidence Interval for B` → Lower .128, Upper .219 → part (d)
  - `Sig.` on the Temp row is the t-test for the slope. In *simple* regression
    this p-value is **identical** to the ANOVA F p-value.

## 1.2 Excel — running the regression

1. **Data** tab → **Data Analysis** → **Regression** → OK
   *(If Data Analysis isn't there: File → Options → Add-ins → Manage: Excel
   Add-ins → Go → check **Analysis ToolPak** → OK.)*
2. **Input Y Range** = the consumption column (include the header)
3. **Input X Range** = the temperature column (include the header)
4. Check **Labels**
5. **Confidence Level** 95% (on by default)
6. Check **Residuals**, **Residual Plots**, **Normal Probability Plots**
7. Pick an Output Range or New Worksheet Ply → **OK**

### Reading the Excel output

- `R Square` in the top *Regression Statistics* block
- `Significance F` in the ANOVA block = the model p-value
- Bottom *Coefficients* block: `Intercept` = b₀, the X row = b₁,
  and `Lower 95% / Upper 95%` on the X row = the slope CI

## 1.3 The F test, written out

> H₀: β₁ = 0 (no linear relationship)
> Hₐ: β₁ ≠ 0
> F = 64.17 with df = 1 and 18, p < .001.
> Since p < .05, **reject H₀** — the model is statistically significant;
> temperature is a useful predictor of electricity consumption.

In **multiple** regression the hypotheses change:
> H₀: β₁ = β₂ = … = β_k = 0
> Hₐ: at least one βᵢ ≠ 0

## 1.4 The four error-term assumptions (memorize this list)

1. The error term ε is **normally distributed**
2. E(ε) = 0 — the mean of the errors is zero
3. **Constant variance** (homoscedasticity) — the spread of ε is the same for all X
4. The errors are **independent** of one another

**How to answer "do they appear reasonable?"** — you must *look at the two
plots and describe them*. Credit comes from the description, not the verdict.

- **Normal P-P plot**: points lie close to the 45° diagonal → normality OK.
  Say "slight departure in the middle/tails but not serious."
- **Residual vs predicted plot**: you want a shapeless random band around 0.
  - Curve or arch → linearity violated
  - Funnel / cone widening out → **non-constant variance**
  - Points beyond ±2 (standardized) → possible outliers

Safe sentence: *"The P-P plot follows the diagonal closely and the residuals
scatter randomly around zero with no funnel or curvature, so the normality and
constant-variance assumptions appear reasonable. There is a slight departure
but nothing serious."*

## 1.5 R vs R² — say it right

- **R** = correlation. Sign = direction, magnitude = strength.
- **R²** = "**X explains ___% of the variation in Y**."
  Never say "explains the variance of the model."

---

# PART 2 — CONFIDENCE INTERVAL vs PREDICTION INTERVAL

**This is the single most commonly missed distinction on the exam.**

| Question wording | What you need | SPSS "Save" checkbox | Width |
|---|---|---|---|
| "CI for the **average / mean** consumption when temp = 80" | CI for E(y) | **Mean** | narrower |
| "PI for the total points earned by **Mark Sweeney**" (a specific individual) | Prediction interval | **Individual** | **wider** |

The individual interval is always wider — predicting one person carries the
extra ε on top of the uncertainty in the line.

### Picture it

```
                    at x* close to x̄            at x* far from x̄

 INDIVIDUAL (PI)   ├────────●────────┤      ├──────────●──────────┤
                                                                      ← always
 MEAN (CI)             ├────●────┤             ├───────●───────┤        wider
                            ŷ                          ŷ
                       ↑                           ↑
                 both are narrowest           both flare out as x*
                     at x* = x̄               moves away from the mean
```

**Why the individual band is wider** — the two formulas are identical except
for a single term:

```
CI  (mean):        ŷ ± t · s · √(     1/n + (x*−x̄)²/Σ(x−x̄)² )
PI  (individual):  ŷ ± t · s · √( 1 + 1/n + (x*−x̄)²/Σ(x−x̄)² )
                                  ↑
                     that extra 1 is the ε of the one new
                     individual. It never shrinks — not even
                     with a huge sample. The 1/n term does.
```

So as n → ∞ the **mean** band collapses onto the line, but the **individual**
band never gets narrower than about ±t·s. If an exam answer has the individual
interval *narrower* than the mean interval, you read the wrong SPSS columns.

## 2.1 SPSS — getting either interval (the row-trick)

SPSS only computes intervals for rows that exist in the data. So:

1. Go to the **bottom of Data View** and add a new row.
2. Type the X value(s) you were asked about (e.g. `Temp = 80`).
   **Leave the Y cell empty.** An empty Y means the row is excluded from
   fitting the model but still gets predicted values.
3. **Analyze → Regression → Linear** (set it up as usual)
4. Click **Save…** → under **Prediction Intervals** check **Mean** and
   **Individual**, Confidence Interval **95%** → **Continue** → **OK**
5. Go back to **Data View**. New columns appear on the right:
   - `LMCI_1` / `UMCI_1` → lower/upper **mean** CI ← Q1 part (e)
   - `LICI_1` / `UICI_1` → lower/upper **individual** PI ← Q2 part (d)
   - `PRE_1` → the point prediction ŷ
6. Read the numbers off the row you added.

> Q1(e): row with Temp = 80 → LMCI_1 = 13.088, UMCI_1 = 13.668 → **(13.09, 13.67)**

## 2.2 Excel does NOT give you these

Excel's Regression tool gives you the slope CI and nothing else. If you're
forced to do it in Excel, compute by hand from the output:

```
ŷ ± t(.025, n−2) · s · sqrt( 1/n + (x*−x̄)² / Σ(x−x̄)² )       ← mean (CI)
ŷ ± t(.025, n−2) · s · sqrt( 1 + 1/n + (x*−x̄)² / Σ(x−x̄)² )   ← individual (PI)
```
- `s` = **Standard Error** from the Regression Statistics block
- `t` = `=T.INV.2T(0.05, n-2)`
- `Σ(x−x̄)²` = `=DEVSQ(x_range)`

**On the exam: use SPSS for these. Three clicks vs ten minutes.**

### A fully worked numeric example

Small enough to check by hand, so you can see exactly where each number goes.

| x | 2 | 4 | 6 | 8 | 10 | 12 |
|---|---|---|---|---|---|---|
| y | 5 | 8 | 9 | 13 | 14 | 17 |

**Step 1 — run the regression and pull four numbers off the output.**

| Number | Value | Where it comes from |
|---|---|---|
| n | 6 | count of rows |
| b₀, b₁ | 2.800, 1.1714 | Coefficients block → **ŷ = 2.800 + 1.1714x** |
| s | 0.6969 | Regression Statistics → **Standard Error** |
| x̄ | 7 | `=AVERAGE(x_range)` |
| Σ(x−x̄)² | 70 | `=DEVSQ(x_range)` |
| t(.025, 4) | 2.7764 | `=T.INV.2T(0.05, 6-2)` |

**Step 2 — predict at x\* = 9.**
```
ŷ = 2.800 + 1.1714(9) = 13.343
```

**Step 3 — build the piece under the square root.**
```
1/n            = 1/6            = 0.16667
(x*−x̄)²/Σ(x−x̄)² = (9−7)²/70 = 4/70 = 0.05714
                                       ───────
                                sum  =  0.22381
```

**Step 4 — the two intervals.**

```
MEAN (CI):        √0.22381              = 0.47309
                  2.7764 × 0.6969 × 0.47309 = 0.9154   ← margin
                  13.343 ± 0.915  →  (12.43, 14.26)

INDIVIDUAL (PI):  √(1 + 0.22381) = √1.22381 = 1.10626
                  2.7764 × 0.6969 × 1.10626 = 2.1406   ← margin
                  13.343 ± 2.141  →  (11.20, 15.48)
```

The individual margin is **2.34× wider** here — and almost all of that comes
from the lone `1 +`. Sanity check: PI must always contain the CI.

**As one Excel cell** (with x-values in `A2:A7`, x\* in `H1`, and ŷ, s, n from
the output):
```
=t_crit * s * SQRT( 1/n + (H1-AVERAGE(A2:A7))^2 / DEVSQ(A2:A7) )        ← CI margin
=t_crit * s * SQRT( 1 + 1/n + (H1-AVERAGE(A2:A7))^2 / DEVSQ(A2:A7) )    ← PI margin
```

## 2.3 Worked example — HW#4, 14.65 Studying and Grades

> 10 students, hours studied vs total points. Mark Sweeney studied 95 hours.

| Part | Answer |
|---|---|
| Equation | **ŷ = 5.847 + 0.830x** |
| F test | F = 57.418, p = .000064 → significant at α = .05 |
| Predict Mark | 5.847 + 0.830(95) = **84.697** |
| 95% **prediction** interval | **(65.35, 103.95)** |

Note the wording — *"a 95% prediction interval for the total points earned by
Mark Sweeney"* → a named individual → **Individual**, not Mean.

## 2.4 Worked example — HW#4, Bus Maintenance (all four parts)

> A transit authority wants to know whether bus age is related to annual
> maintenance cost. Sample of 10 buses.
>
> This one problem exercises §1.1, §1.3, §1.5 and §2.1 in sequence — it's the
> closest thing in the homework to a full exam Question 1.

| Part | Answer | Section |
|---|---|---|
| a) Least-squares equation | **ŷ = 220.000 + 131.667x** | §1.1 |
| b) F test at α = .05 | F = 54.746 with df 1 and 8, p < .001. Reject H₀ — age and maintenance cost are significantly related. | §1.3 |
| c) Good fit? | R = .934 (strong positive), R² = **.873** → bus age explains 87.3% of the variation in annual maintenance cost. **Yes, good fit.** | §1.5 |
| d) 95% PI for a **specific** 4-year-old bus | **(559.51, 933.82)** | §2.1 |

**Working part (d):** the point estimate is
220.000 + 131.667(4) = **746.67**, and 746.67 is exactly the midpoint of
(559.51, 933.82) — a useful check that you grabbed the right SPSS columns.

Note the wording again: *"a specific bus that is four years old"* →
**Individual** (`LICI_1` / `UICI_1`), not Mean. Had it said *"the average
maintenance cost of all four-year-old buses,"* you'd use `LMCI_1` / `UMCI_1`
and the interval would be much narrower.

---

# PART 3 — MULTIPLE REGRESSION + DUMMY VARIABLES

## Worked problem: Final Review Q2 (TV News)

> Predict interest in public affairs from TV viewing (hrs/week),
> newspaper/magazine reading (min/day), and network watched (ABC / CBS / NBC).
> Worksheet **TV News**.

### Answers

**a)** With NBC as the baseline:
> **Ŷ = 81.076 − 1.133 X₁ + 0.286 X₂ − 0.534 D_ABC + 7.193 D_CBS**
> X₁ = TV hours/week, X₂ = reading min/day

**b)** R² = **.888** → the three factors explain **88.8%** of the variation.

**c)** For NBC viewers both dummies = 0:
> **Ŷ = 81.076 − 1.133 X₁ + 0.286 X₂**

**d)** X₁ = 45, X₂ = 25, NBC → ŷ = 37.24, 95% **individual** interval
> **(12.75, 61.74)**

**e)** **Not reliable.** 45 hrs/week is far outside the observed TV-viewing
range (roughly 5–37 hrs), so this is **extrapolation** — the regression line is
being pushed well beyond where there is any data. The resulting interval
(12.7 to 61.7) is so wide it carries almost no practical information.
Secondary reason: only 12 observations with 4 predictors, so there is very
little data to check the error assumptions or estimate anything precisely.

## 3.1 SPSS / Excel steps

**SPSS:** identical to §1.1 — just drag **all** predictors into the
Independent(s) box. Dummies go in as ordinary variables.

**Excel:** the **Input X Range must be one contiguous block of columns**, so
build your dummy columns physically next to the numeric X's before running
Data Analysis → Regression.

## 3.2 Dummy variables — the rules

**A categorical variable with k levels needs k − 1 dummies.**
3 networks → 2 dummies. 3 terms → 2 dummies. 12 hours → 11 dummies.
Using all k causes perfect multicollinearity (the "dummy variable trap") and
the software will drop one or fail.

**Creating them in Excel:** new column, `=IF($C2="ABC",1,0)`, fill down.
**Creating them in SPSS:** Transform → Compute Variable → Target `ABC`,
Numeric Expression `Network = 1` (using whatever code you gave ABC).

### The omitted level is the baseline — and it changes your intercept

The official solution used **ABC as baseline**:
> Ŷ = 80.542 − 1.133X₁ + 0.286X₂ + 7.727 D_CBS + 0.534 D_NBC

The version above used **NBC as baseline**:
> Ŷ = 81.076 − 1.133X₁ + 0.286X₂ − 0.534 D_ABC + 7.193 D_CBS

**These are the same model.** Check: the CBS prediction is
80.542 + 7.727 = 88.269 one way, and 81.076 + 7.193 = 88.269 the other. Both
are fully correct — but you **must state which level is the baseline**, or the
equation can't be read.

### Interpreting a dummy coefficient

> "Holding TV viewing and reading constant, CBS viewers score **7.193 points
> higher** in interest in public affairs **than NBC viewers** (the baseline)."

Always end with "**than [baseline]**." A dummy coefficient is a *difference
from the omitted category*, never a standalone level.

### Substituting to get a sub-model (part c)

Set the dummies to that group's values and fold the constants into the intercept:
- NBC: D_ABC = 0, D_CBS = 0 → intercept stays 81.076
- ABC: D_ABC = 1, D_CBS = 0 → intercept 81.076 − 0.534 = 80.542
- CBS: D_ABC = 0, D_CBS = 1 → intercept 81.076 + 7.193 = 88.269

## 3.3 Testing ONE predictor vs the WHOLE model

| Question | Look at | Table |
|---|---|---|
| "Is the whole model significant?" | **F**, `Significance F` / `Sig.` | ANOVA |
| "Is *this* variable significant?" | **t**, `Sig.` on that row | Coefficients |

Write the individual test **conditionally**:
> H₀: β₃ = 0, *given family size and distance are already in the model*
> Hₐ: β₃ ≠ 0, given the others are in the model
> t = −3.253, p = .001 < .05 → reject H₀; zoo membership is significant.

*(HW#4, 15.55 Zoo — worked in full at §3.4.)*

## 3.4 Worked example — HW#4, 15.55 Zoo Spending (all four parts)

> 125 family visits to the Cincinnati Zoo. Predict amount spent from family
> size, distance lived from the zoo, and whether the family has a membership.
>
> This is the closest homework problem to a full exam Question 2 — it walks
> through §3.1, §3.3 twice (once for one variable, once for the model), and a
> coefficient interpretation.

**a) The equation** *(§3.1)*
> **ŷ = 0.221 + 9.136 x₁ + 0.889 x₂ − 14.907 x₃**
> x₁ = number of family members, x₂ = distance from the zoo (miles),
> x₃ = membership (1 = yes, 0 = no)

**b) Is membership significant at α = .05?** *(§3.3 — one variable, t test)*
> H₀: β₃ = 0, **given family size and distance are already in the model**
> Hₐ: β₃ ≠ 0, given the others are in the model
> t = −3.253, p = .001. Since p < .05, **reject H₀** — zoo membership is a
> significant predictor of amount spent.

**c) What the negative coefficient means** *(§3.2 — dummy interpretation)*
> Holding family size and distance constant, families **with** a membership
> spend about **$14.91 less per visit** than families **without** one (the
> baseline). That makes sense: members have already paid an annual fee
> covering admission, so they don't pay at the gate, and they visit more
> often — so any single visit is less of a special occasion and less likely
> to involve meals, souvenirs, or extras.

**d) Overall model significance** *(§3.3 — whole model, F test)*
> H₀: β₁ = β₂ = β₃ = 0 (the model explains none of the total variation)
> Hₐ: at least one βᵢ ≠ 0
> F = 131.293 with df 3 and 121, p < .001 → **reject H₀**; the overall model
> is statistically significant.

**e) Estimate for a family of 5, 125 miles away, no membership**
```
ŷ = 0.221 + 9.136(5) + 0.889(125) − 14.907(0)
  = 0.221 + 45.680 + 111.125 − 0
  = 157.03      →  ≈ $157.01 using unrounded coefficients
```
*(The 2¢ gap is rounding in the printed coefficients — see §10 item 14. Report
the software's number, not your hand-rounded one.)*

Note this is a **point estimate**, not an interval. If the question had asked
for a range, you'd need §2.1 and the wording would tell you which kind.

## 3.5 More dummy-variable practice from HW#4

**15.37 Refrigerators** — ŷ = −1579.018 + 129.897(cu ft) + 78.924(ice/water).
The ice-and-water dummy has t = 0.323, p = .751 > .05 → **not** significant
once cubic feet is accounted for.

**15.35 Repair Time** — two separate simple regressions:
- On repair *type*: ŷ = 3.450 + 0.617x₂. R² = .087, F = .763, p = .408 →
  **poor fit**, not significant.
- On repair *person*: ŷ = 4.620 − 1.600x₃. R = −.782, R² = .611,
  F = 12.561, p = .008 → **good fit**, significant.

---

# PART 4 — LOGISTIC REGRESSION

**Use when Y is binary (0/1). Excel cannot do this — SPSS only.**

> ### ⚠️ READ THIS BEFORE DOING ANY ALGEBRA
>
> **Asked for a probability? Use SPSS → Save → Probabilities. Do not compute
> by hand.**
>
> Add a row with the given X values, leave Y blank, re-run, read `PRE_1`.
> Three clicks, no arithmetic, no rounding error. Full steps at **§4.2**.
>
> The by-hand algebra in part (d) below is shown **only** so you can do it if
> the exam explicitly says "show your work" or gives you coefficients with no
> data file. Otherwise skip it — every hand calculation is a chance to drop a
> sign or a decimal, and SPSS gives the exact answer for free.
>
> The one case you genuinely must do by hand: **solving backwards** for the X
> that produces a given probability (§4.5). SPSS won't do that one for you.

## Worked problem: Final Review Q3 (Cellphone cancellation)

### SPSS output

| Variable | B | S.E. | Wald | df | Sig. | Exp(B) |
|---|---|---|---|---|---|---|
| AccountWeeks | −.004 | .004 | .732 | 1 | **.392** | .996 |
| ContractRenewal | −2.556 | .570 | 20.139 | 1 | **<.001** | .078 |
| CustServCalls | .529 | .112 | 22.206 | 1 | **<.001** | 1.697 |
| DayMins | .015 | .004 | 16.490 | 1 | **<.001** | 1.015 |
| MonthlyCharge | .000 | .013 | .000 | 1 | **.998** | 1.000 |
| Constant | −1.189 | 1.010 | 1.385 | 1 | .239 | .304 |

### Answers

**a) The equation.** Logit form:
> **ĝ(x) = −1.189 − 0.004·AccountWeeks − 2.556·ContractRenewal
> + 0.529·CustServCalls + 0.015·DayMins + 0.000·MonthlyCharge**

Probability form:
> **E(ŷ) = e^ĝ(x) / (1 + e^ĝ(x))**

**b) Significant variables** (Sig. < .05): **ContractRenewal, CustServCalls,
DayMins**. AccountWeeks (.392) and MonthlyCharge (.998) are not.
- ContractRenewal (−2.556): recent renewers are **less** likely to cancel
- CustServCalls (+0.529): each extra service call **raises** cancellation odds
- DayMins (+0.015): more daytime minutes **raises** cancellation odds

**c) Renewers' odds: LOWER.** B = −2.556 is negative and Exp(B) = 0.078 < 1.
The odds of cancelling for a renewer are about **0.078 times** those of a
non-renewer — roughly **92% lower** — holding everything else constant.

**d) Probability for renewed, 140 weeks, 4 calls, 200 mins, $50:**

*Fast way (do this): §4.2 row-trick → `PRE_1` = **.68971**. Done.*

*By hand (only if required):*
```
ĝ = −1.189 − 0.004(140) − 2.556(1) + 0.529(4) + 0.015(200) + 0.000(50)
  = −1.189 − 0.560 − 2.556 + 2.116 + 3.000
  = 0.811
p = e^0.811 / (1 + e^0.811) = 2.2503 / 3.2503 = 0.692
```
> **≈ 0.690 — about a 69% chance of cancelling.**

## 4.1 SPSS — running binary logistic regression

1. **Analyze → Regression → Binary Logistic**
2. The 0/1 outcome (`Cancel`) → **Dependent**
3. All predictors → **Covariates**
4. **Options…** → check **CI for exp(B) 95%** → **Continue**
5. **Save…** → under *Predicted Values* check **Probabilities**
   → **Continue** → **OK**

The saved column `PRE_1` in Data View is the predicted probability for every
case — that's how you answer "estimate the probability that a customer
with … would cancel" **without doing any algebra**.

## 4.2 ⭐ The row-trick — THE default way to answer any "probability" part

1. Add a new row at the bottom of Data View with
   AccountWeeks = 140, ContractRenewal = 1, CustServCalls = 4, DayMins = 200,
   MonthlyCharge = 50. **Leave `Cancel` blank.**
2. Re-run with **Save → Probabilities**.
3. Read `PRE_1` on that row → **.68971**.

This is what the official solution means by *"From SPSS (using the 'save'
option), probability = 0.690."*

## 4.3 Reading Exp(B) — the odds ratio

Odds = p / (1 − p). Exp(B) = what happens to the odds per **one-unit** increase.

| Exp(B) | Meaning |
|---|---|
| = 1 | no effect |
| > 1 | odds **increase** |
| < 1 | odds **decrease** |

Percent change = **(Exp(B) − 1) × 100**.

| Variable | Exp(B) | Say this |
|---|---|---|
| AccountWeeks | .996 | each extra week lowers the odds ~0.4% |
| ContractRenewal | .078 | renewers' odds are ~92% lower |
| CustServCalls | 1.697 | each extra call raises the odds ~70% |
| DayMins | 1.015 | each extra minute raises the odds ~1.5% |
| MonthlyCharge | 1.000 | no effect |

**Multi-unit change:** raise it to a power. A 10-unit increase with
Exp(B) = 1.246 → 1.246¹⁰ ≈ 9.1× the odds.

## 4.4 The two significance tests in logistic regression

| Test | SPSS table | Tests |
|---|---|---|
| **Overall model** | *Omnibus Tests of Model Coefficients* → χ², df, Sig. | H₀: all β = 0 |
| **One variable** | *Variables in the Equation* → **Wald**, Sig. | H₀: βᵢ = 0 |

Note the difference from OLS: **Wald** (χ²-based), not t; **Omnibus χ²**, not F.

Template:
> H₀: β₁ = β₂ = 0; Hₐ: at least one βᵢ ≠ 0.
> Omnibus χ² = 47.869, df = 2, p < .001 → reject H₀; the model is significant.

## 4.5 Solving backwards for a threshold (HW#4, 15.46 Direct Deposit)

> ĝ(x) = −2.633 + 0.220x. "What balance gives probability ≥ 0.50?"

**p = 0.50 exactly when the logit = 0** (because e⁰/(1+e⁰) = ½). So:
```
−2.633 + 0.220x = 0  →  x = 2.633 / 0.220 = 11.96
```
x is in hundreds of dollars → **about $1,196**.

Memorize: **p = .5 ⟺ logit = 0.** Any "what X gives a 50% chance" question is
just setting the logit to zero.

Other parts of that problem:
- Balance of $1,000 (x = 10) → p = **.394**, about 39%
- Omnibus χ² = 9.460, df = 1, p < .05 → model significant
- Odds ratio = e^0.220 = **1.246** → each extra $100 of average balance raises
  the odds of signing up by a factor of 1.246 (~25%). A $1,000 increase
  (10 units) multiplies the odds by 1.246¹⁰ ≈ 9.1.

## 4.6 More logistic practice (HW#4, 15.47 Lakeland retention)

ĝ(x₁, x₂) = −6.893 + 2.539·GPA + 1.561·Program
- 2.5 GPA, no program: logit = −0.5455 → p = **0.367**
- 2.5 GPA, program: logit = 1.0155 → p = **0.734**
  (about 37% → about 73%, roughly double)
- Omnibus χ² = 47.869, df = 2, p < .001 → model significant
- GPA Wald = 14.236, p < .001 → significant;
  Program Wald = 7.681, p = .006 → significant
- When x₂ = 0, E(y) is the probability that a student **who did not attend
  orientation** returns for sophomore year, given their first-semester GPA.

---

# PART 5 — CHI-SQUARE TEST (counts in a table)

## Worked problem: Final Review Q4 (Big-4 Appliance, in-store credit)

| Age | < 25 | 25–34 | 35–44 | 45–54 | > 54 | Total |
|---|---|---|---|---|---|---|
| Use credit | 75 | 130 | 275 | 140 | 80 | **700** |
| Don't use | 25 | 70 | 125 | 60 | 20 | **300** |
| Total | 100 | 200 | 400 | 200 | 100 | **1000** |

### Full write-up (reproduce this shape on the exam)

**Notation:** Let pᵢ = the population proportion of appliance buyers in age
group i who use in-store credit, i = 1, …, 5.

> **H₀: p₁ = p₂ = p₃ = p₄ = p₅** (the proportion using credit is the same
> across all age groups)
> **Hₐ: not all pᵢ are the same**

**Expected frequencies** eᵢⱼ = (row total × column total) / grand total.
Overall 700/1000 = 70% use credit, so each column's expected "use" is 70% of
that column total:

| | < 25 | 25–34 | 35–44 | 45–54 | > 54 |
|---|---|---|---|---|---|
| Use credit | 75 **(70)** | 130 **(140)** | 275 **(280)** | 140 **(140)** | 80 **(70)** |
| Don't use | 25 **(30)** | 70 **(60)** | 125 **(120)** | 60 **(60)** | 20 **(30)** |

**Test statistic:**
```
χ² = Σ (fᵢ − eᵢ)² / eᵢ
   = 25/70 + 100/140 + 25/280 + 0/140 + 100/70     (row 1 = 2.589)
   + 25/30 + 100/60  + 25/120 + 0/60  + 100/30     (row 2 = 6.042)
   = 8.63
df = (rows − 1)(columns − 1) = (2 − 1)(5 − 1) = 4
```
**Critical value:** χ²(.05, 4) = **9.49**.  **p-value = 0.071**

**Conclusion:** 8.63 < 9.49 (equivalently p = .071 > .05) → **do not reject H₀**.
The data do not show that the population proportions using in-store credit
differ across age groups at the 0.05 significance level.

> It's a close call — at α = .10 you *would* reject. Don't round the
> conclusion; compare to the α you were given.

## 5.1 SPSS — the Weight Cases method

The data arrives as a summary table, not raw rows, so SPSS has to be told the
counts are frequencies:

1. Build **3 columns** in Data View:
   `AgeGroup` (1–5), `Credit` (1 = use, 0 = don't), `Count`
   → 10 rows total, one per cell of the table.
2. **Data → Weight Cases…** → select **Weight cases by** → move `Count` in
   → **OK**. *(Skipping this is the #1 mistake — otherwise SPSS thinks you
   have 10 observations instead of 1000 and every number is wrong.)*
3. **Analyze → Descriptive Statistics → Crosstabs**
4. `Credit` → **Row(s)**, `AgeGroup` → **Column(s)**
5. **Statistics…** → check **Chi-square** → Continue
6. **Cells…** → check **Observed** and **Expected** → Continue → **OK**

Read the **Chi-Square Tests** box → the **Pearson Chi-Square** row gives
Value = 8.631, df = 4, Asymptotic Sig. (2-sided) = .071.

## 5.2 Excel

Lay out the observed table, then build the expected table with
`=row_total*column_total/grand_total` in each cell.

```
p-value         =CHISQ.TEST(observed_range, expected_range)
critical value  =CHISQ.INV.RT(0.05, 4)
statistic       =SUMPRODUCT((obs_range-exp_range)^2/exp_range)
```

## 5.3 Traps

- **df = (r−1)(c−1)**, not n−1. A 2×5 table → 4, not 9.
- Expected counts are **row × column / grand total** — not "n divided by the
  number of cells."
- The test says proportions **differ somewhere**; it never says which group.
- Every expected count should be ≥ 5 for the test to be valid.

---

# PART 6 — ANOVA (comparing 3+ means)

## Worked problem: Final Review Q7 (Facebook hours by season)

> Does the season of the year affect hours/week spent on Facebook?
> Worksheet **Facebook**, four seasons.

### a) Which test, and its assumptions

**Use one-way ANOVA** — comparing means across more than two groups; a t-test
only handles two.

Assumptions, stated **in context**:
1. Hours spent on Facebook are **normally distributed** within each season
2. The **variances are equal** across the four seasons
3. The samples were **collected independently** — students were selected
   randomly and each student appears in only one season

### b) Conclusion at α = .05

**Notation:** Let μⱼ = the average hours per week students spend on Facebook
in season j, j = 1, 2, 3, 4.

> **H₀: μ₁ = μ₂ = μ₃ = μ₄**
> **Hₐ: not all μⱼ are the same**

From the Excel ANOVA output, **p-value = 0.038**.
Since .038 < .05 → **reject H₀**. The professor can conclude that season does
affect the time students spend on Facebook at the 0.05 significance level.

### c) Conclusion at α = .01

p = .038 > .01 → **do not reject H₀**. At the 0.01 level the evidence does not
show any difference between seasons.

> **The point of the two-part question:** the same p-value flips the
> conclusion depending on α. Always compare p to the α you were handed.

## 6.1 Excel — ANOVA: Single Factor (easiest route)

Works directly on side-by-side columns, which is how the data usually arrives.

1. Arrange the data with **one column per group** (Winter, Spring, Summer, Fall)
2. **Data → Data Analysis → ANOVA: Single Factor** → OK
3. **Input Range** = all four columns including headers
4. **Grouped By: Columns**
5. Check **Labels in first row**
6. **Alpha** = 0.05 → **OK**

Output gives `F`, `P-value`, and `F crit`. Reject H₀ if **P-value < α**
(equivalently if F > F crit).

## 6.2 SPSS — One-Way ANOVA (needs stacked data)

SPSS wants **two** columns, not four: one grouping column and one value column.

1. Restack: `Season` (1–4) and `Hours` — every observation on its own row.
   *(Or Data → Restructure → Restructure selected variables into cases.)*
2. **Analyze → Compare Means → One-Way ANOVA**
3. `Hours` → **Dependent List**, `Season` → **Factor**
4. **Options…** → check **Descriptive** and **Homogeneity of variance test**
   (Levene's — this tests assumption #2) → Continue → **OK**

If the data is already side-by-side, **Excel is faster.** Use it.

## 6.3 ANOVA table structure

| Source | SS | df | MS | F |
|---|---|---|---|---|
| Between Groups | SSB | k − 1 | SSB/(k−1) | MSB / MSW |
| Within Groups | SSW | n − k | SSW/(n−k) | |
| Total | SST | n − 1 | | |

k = number of groups, n = total observations. With 4 seasons: df = 3 and n − 4.

---

# PART 7 — FORECASTING: SMOOTHING & MOVING AVERAGES

## Worked problem: Final Review Q5 (Six-pack Bud Light, 13 weeks)

Last four weeks of sales: 22, 12, 16, 22.

| Part | Answer |
|---|---|
| a) Exponential smoothing, α = 0.8, Week 14 | **20.72** (MAE = 7.10, MSE = 72.11) |
| b) 4-week moving average, Week 14 | (22 + 12 + 16 + 22)/4 = **18.0** (MAE = 6.36, MSE = 52.65) |
| c) Which to recommend | **The 4-week moving average.** On the historical data it has both a lower MAE and a lower MSE than exponential smoothing with α = 0.8, so it fits the history better and would be preferred. |

Check on (a): F₁₄ = 0.8(22) + 0.2(15.6) = 17.6 + 3.12 = **20.72**

## 7.1 The formulas

**Exponential smoothing:**
```
F_{t+1} = α·Y_t + (1 − α)·F_t
```
- Start with **F₂ = Y₁** (the first forecast is just the first actual)
- The forecast for the period *after* the data ends is your answer
- Larger α → reacts faster to recent values; smaller α → smoother

**k-period moving average:**
```
F_{t+1} = (Y_t + Y_{t−1} + … + Y_{t−k+1}) / k
```
The first k − 1 periods have no forecast.

**Accuracy measures** (computed only where a forecast exists):
```
error  e_t = Y_t − F_t
MAE = Σ|e_t| / n        MSE = Σe_t² / n        RMSE = √MSE
```
**Lower is better. Whichever method has the lower MAE/MSE wins.**

## 7.2 Excel — the safe way (build it by formula)

Faster and less error-prone than the Data Analysis tool, and it gives you
MAE/MSE, which you need for part (c).

With sales in **B2:B14** (weeks 1–13):

| Cell | Formula | What it is |
|---|---|---|
| `C3` | `=B2` | first forecast = first actual |
| `C4` | `=0.8*B3 + 0.2*C3` | fill **down through C15** |
| `C15` | — | **the Week-14 forecast** |
| `D3` | `=(B3-C3)^2` | fill down to D14 |
| `E3` | `=ABS(B3-C3)` | fill down to E14 |
| MSE | `=AVERAGE(D3:D14)` | |
| MAE | `=AVERAGE(E3:E14)` | |

**4-week moving average:** `C6` = `=AVERAGE(B2:B5)`, fill down.
The Week-14 forecast is `=AVERAGE(B11:B14)`.

## 7.3 Excel — using the Data Analysis tools

**Exponential Smoothing:**
1. **Data → Data Analysis → Exponential Smoothing**
2. **Input Range** = the sales column
3. ⚠️ **Damping factor = 1 − α**, NOT α.
   **For α = 0.8, enter 0.2.** For α = 0.2, enter 0.8. For α = 0.3, enter 0.7.
4. Check **Chart Output** and **Standard Errors** → OK
5. The tool stops one row short — compute the final step yourself with
   `=α*last_actual + (1−α)*last_forecast`

**Moving Average:**
1. **Data → Data Analysis → Moving Average**
2. **Interval** = 4 → Chart Output → OK

> **The damping-factor flip is the #1 forecasting mistake on this exam.**
> If your forecasts look like they're tracking the data too slowly, you
> inverted it.

## 7.4 Worked example — HW#5, Commodity Futures Index

10 weeks: 7.35, 7.40, 7.55, 7.56, 7.60, 7.52, 7.52, 7.70, 7.62, 7.55

| α | MSE | Week 11 forecast |
|---|---|---|
| 0.2 | 0.017085 | — |
| **0.3** | **0.012744** | **7.5737** |

**α = 0.3 has the lower MSE, so it gives more accurate forecasts.**
Week 11 forecast = **7.5737**.

Pattern in the plot: a **horizontal / stationary pattern with random
fluctuation** — no strong trend, no seasonality.

### Naming the pattern (they ask this)
- **Horizontal** — fluctuates around a constant level
- **Trend** — sustained drift up or down
- **Seasonal** — repeating pattern over a fixed period (quarters, hours, terms)
- **Trend + seasonal** — both
- **Cyclical** — long multi-year swings

---

# PART 8 — TIME SERIES WITH SEASONALITY + TREND

## Worked problem: Final Review Q6 (Statistics course enrolments)

> Enrolments by term over several years. Worksheet **Statistics**.
> 3 terms per year → **2 dummies** (Term 3 is the baseline), plus t.

### Answers

**a) The model:**
> **Ŷ = 795.5 − 8.667·t + 106.167·Q1 + 58.333·Q2**
> t = 1, 2, 3, … in time order; Q1 = 1 if Term 1 else 0; Q2 = 1 if Term 2
> else 0; **Term 3 is the baseline** (Q1 = Q2 = 0)

**b) Seasonality impact.** Relative to Term 3:
- Term 1 has about **107 more** students
- Term 2 has about **58 more** students
- So **Term 1 has the highest enrolment and Term 3 the lowest**, seasonally.

**c) Trend impact.** Enrolment **decreases by 8.667 students per term**,
after removing the seasonal effect.

**d) Forecast for 2026.** The data ran t = 1…12, so 2026 continues at t = 13, 14, 15:

| Period | t | Q1 | Q2 | Calculation | Forecast |
|---|---|---|---|---|---|
| 2026 Term 1 | 13 | 1 | 0 | 795.5 − 8.667(13) + 106.167 | **789** |
| 2026 Term 2 | 14 | 0 | 1 | 795.5 − 8.667(14) + 58.333 | **732.5** |
| 2026 Term 3 | 15 | 0 | 0 | 795.5 − 8.667(15) | **665.5** |

## 8.1 How to build this — step by step

1. **Sort the data in time order** and add a column `t` = 1, 2, 3, … through
   the end of the series. **Never restart t each year.**
2. Add **(number of seasons − 1)** dummy columns.
   3 terms → Q1, Q2. 4 quarters → Q1, Q2, Q3. 12 hours → 11 dummies.
   The **last** season is the omitted baseline.
   Excel: `=IF($B2="Term 1",1,0)`
3. Run a **multiple regression** with Y = enrolment and X's = t, Q1, Q2
   (one contiguous block in Excel).
4. To **forecast**: continue t past the end of the data and set the dummies
   for the season you want, then plug into the equation.

**SPSS:** Analyze → Regression → Linear; Enrolment → Dependent;
t, Q1, Q2 → Independent(s).

**Excel:** Data Analysis → Regression, X Range spanning the t + dummy columns.

## 8.2 Interpretation phrasing

- **Trend coefficient** → "enrolment changes by [b_t] students **per period**,
  holding season constant." Negative = declining.
- **Seasonal coefficient** → "Term 1 averages [b] students **more than
  Term 3, the baseline**, after accounting for trend."

## 8.3 Worked example — HW#5, 17.31 Air Pollution

12 hours × 3 days = 36 observations. **11 dummies** (Hour 1 … Hour 11), with
the 5–6 p.m. hour as baseline.

**Seasonal only:**
> ŷ = 21.667 + 7.667·H1 + 11.667·H2 + 16.667·H3 + 34.333·H4 + 42.333·H5
> + 45.000·H6 + 28.333·H7 + 18.333·H8 + 13.333·H9 + 3.333·H10 + 1.667·H11

**Seasonal + linear trend** (t = 1…36):
> ŷ = 11.167 + 12.479·H1 + 16.042·H2 + 20.604·H3 + 37.833·H4 + 45.396·H5
> + 47.625·H6 + 30.521·H7 + 20.083·H8 + 14.646·H9 + 4.208·H10
> + 2.104·H11 + **0.4375·t**

July 18 forecasts use t = 37…48:

| Hour | t | Seasonal + trend | Seasonal only |
|---|---|---|---|
| 1 | 37 | 39.83 | 29.33 |
| 4 | 40 | 66.50 | 56.00 |
| 6 | 42 | 77.17 | 66.67 |
| 12 | 48 | 32.17 | 21.67 |

The trend-model forecasts run about 10.5 higher — that's 0.4375 × 24 periods
of accumulated trend.

---

# PART 9 — CHEAT CARD

## SPSS menu paths

| Task | Path |
|---|---|
| Linear / multiple regression | Analyze → Regression → Linear |
| Slope CI | …→ **Statistics** → Confidence intervals |
| Residual + P-P plots | …→ **Plots** → ZRESID (Y) vs ZPRED (X); Normal probability plot |
| CI for mean / individual Y | …→ **Save** → Prediction Intervals: Mean, Individual |
| Logistic regression | Analyze → Regression → Binary Logistic |
| Predicted probability | …→ **Save** → Probabilities → column `PRE_1` |
| Chi-square | Data → **Weight Cases by Count**, then Analyze → Descriptive Statistics → Crosstabs → Statistics → Chi-square |
| ANOVA | Analyze → Compare Means → One-Way ANOVA (needs stacked data) |
| Make a dummy | Transform → Compute Variable |

## Excel Data Analysis tools

| Task | Tool | Watch out for |
|---|---|---|
| Regression | Regression | X range must be **contiguous columns** |
| ANOVA 3+ groups | ANOVA: Single Factor | Groups in columns, check Labels |
| Exponential smoothing | Exponential Smoothing | **Damping factor = 1 − α** |
| Moving average | Moving Average | Interval = k |
| Chi-square p-value | `=CHISQ.TEST(obs, exp)` | Build the expected table first |
| t critical value | `=T.INV.2T(0.05, df)` | |
| χ² critical value | `=CHISQ.INV.RT(0.05, df)` | |
| F critical value | `=F.INV.RT(0.05, df1, df2)` | |

## SPSS output → what to grab

| Table | Field | Use |
|---|---|---|
| Model Summary | R Square | % of variation explained |
| ANOVA | F, Sig. | overall model significance |
| Coefficients | B | the equation |
| Coefficients | Sig. | is *this* variable significant |
| Coefficients | 95% CI for B | slope interval |
| Omnibus Tests | Chi-square, Sig. | logistic overall significance |
| Variables in the Equation | Wald, Sig. | logistic per-variable significance |
| Variables in the Equation | Exp(B) | odds ratio |
| Chi-Square Tests | Pearson Chi-Square | χ², df, p |

## Degrees of freedom

| Test | df |
|---|---|
| Simple regression F | 1 and n − 2 |
| Multiple regression F | k and n − k − 1 |
| Regression t (slope) | n − k − 1 |
| Chi-square (r × c table) | (r − 1)(c − 1) |
| ANOVA F | k − 1 and n − k |
| Logistic Wald | 1 per variable |
| Logistic Omnibus χ² | k (number of predictors) |

## Formula quick list

```
R² = SSR/SST = proportion of variation in Y explained by the X's

CI for mean Y:  ŷ ± t(.025, n−2)·s·√( 1/n + (x*−x̄)²/Σ(x−x̄)² )
PI for one Y:   ŷ ± t(.025, n−2)·s·√( 1 + 1/n + (x*−x̄)²/Σ(x−x̄)² )

Logistic:  ĝ(x) = b₀ + b₁x₁ + …       p = e^ĝ / (1 + e^ĝ)
           odds ratio = e^b₁          p = .5  ⟺  ĝ = 0

χ² = Σ(fᵢ − eᵢ)²/eᵢ ,   eᵢⱼ = (row total × col total)/grand total

F_{t+1} = α·Y_t + (1−α)·F_t     MAE = Σ|e|/n     MSE = Σe²/n
```

---

# PART 10 — THINGS THAT COST POINTS

1. **"CI for the mean" vs "PI for an individual."** A name or the word
   *individual/specific* → the wider interval. §2
2. **Damping factor = 1 − α** in Excel's Exponential Smoothing. §7.3
3. **k − 1 dummies**, and you must **name the baseline** when you write the
   equation. §3.2
4. **Weight Cases** before Crosstabs, or SPSS sees 10 rows instead of 1000. §5.1
5. **Report p < .001, never p = .000.** SPSS rounds; a p-value is never zero.
6. **Compare p to the α you were given.** The same p rejects at .05 and fails
   to reject at .01. §6
7. **State H₀ and Hₐ in words *and* symbols, and define your notation.** The
   official solutions spend most of their words on this — so should you.
8. **Never say "accept H₀."** Say *"do not reject H₀"* / *"fail to reject H₀."*
9. **R² wording:** "X explains __% of the variation **in Y**."
10. **Extrapolation:** if the prediction X is outside the observed range, say
    so — that's usually a whole part of a question. §3 part (e)
11. **Individual-variable tests are conditional:** "given the other variables
    are already in the model."
12. **Interpret coefficients with units and *holding the others constant*.**
13. In the trend model, **t keeps counting across years** — it does not reset.
14. **Don't round mid-calculation.** Carry the coefficients as SPSS gives them.

---

# PART 11 — ANSWER TEMPLATES (fill in the blanks)

**Overall model significance**
> H₀: β₁ = … = β_k = 0 · Hₐ: at least one βᵢ ≠ 0
> F = ____ with df ____ and ____, p = ____.
> Since p ____ α = ____, we ____ H₀. The model ____ statistically significant.

**One variable**
> H₀: βᵢ = 0, given the other variables are in the model · Hₐ: βᵢ ≠ 0
> t = ____, p = ____. Since p ____ .05, ____ H₀; ____ ____ significant.

**Chi-square**
> Let pᵢ = the population proportion of ____ in group i who ____.
> H₀: p₁ = … = p_k · Hₐ: not all pᵢ are the same
> χ² = ____, df = (r−1)(c−1) = ____, p = ____ (critical value ____).
> ____ H₀. The data ____ show that the proportions differ across ____ at
> the ____ significance level.

**ANOVA**
> Let μⱼ = the mean ____ in group j.
> H₀: μ₁ = μ₂ = … = μ_k · Hₐ: not all μⱼ are the same
> Assumptions: ____ is normally distributed in each group; equal variances
> across groups; independent samples.
> F = ____, p = ____. Since p ____ α, ____ H₀ — ____ ____ affect ____.

**Slope CI**
> The 95% CI for β₁ is (____, ____). We are 95% confident that a one-unit
> increase in ____ is associated with a change in average ____ of between
> ____ and ____ [units], holding the other variables constant.

**Logistic coefficient**
> B = ____ with Exp(B) = ____. Since Exp(B) is ____ 1, a one-unit increase in
> ____ ____ the odds of ____ by a factor of ____ (about ____%), holding the
> other variables constant.

---

# PART 12 — PRACTICE PROBLEM INDEX

Every problem from HW#4, HW#5 and the Final Review, mapped to the section that
teaches it. Use this two ways: **before** the exam, work a problem then check
the section; **during** the exam, recognize the shape and jump.

## By source

| Problem | Type | Sections | Worked at |
|---|---|---|---|
| **Review Q1** Edison | Simple regression: R², F, assumptions, slope CI, **mean** CI | §1, §1.4, §2 | §1 |
| **Review Q2** TV News | Multiple regression + 2 dummies, **individual** PI, extrapolation | §3.1–3.3, §2 | §3 |
| **Review Q3** Cellphone | Logistic: equation, Wald, Exp(B), probability | §4.1–4.4 | §4 |
| **Review Q4** Big-4 credit | Chi-square, 2×5 table | §5 | §5 |
| **Review Q5** Six-pack | Exp. smoothing vs 4-wk moving average, MAE/MSE | §7.1–7.3 | §7 |
| **Review Q6** Enrolments | Seasonal dummies + linear trend, forecast | §8.1–8.2 | §8 |
| **Review Q7** Facebook | One-way ANOVA, two α levels | §6 | §6 |
| **HW4 14.65** Studying | Simple regression, F test, **individual** PI | §1, §2.1 | §2.3 |
| **HW4 Bus Maintenance** | Simple regression, F, goodness of fit, **individual** PI | §1, §2.1 | §2.4 |
| **HW4 15.35** Repair Time | Simple regression on a *dummy* X, judging fit | §1.5, §3.2 | §3.5 |
| **HW4 15.37** Refrigerators | Simple → multiple with a dummy, single-variable t test | §3.2, §3.3 | §3.5 |
| **HW4 15.55** Zoo Spending | Multiple + dummy, F test **and** t test, interpretation | §3.1–3.3 | §3.4 |
| **HW4 15.46** Direct Deposit | Logistic, odds ratio, **solve backwards for p = .5** | §4.3, §4.5 | §4.5 |
| **HW4 15.47** Lakeland | Logistic, Omnibus χ² + Wald, two probabilities | §4.4, §4.6 | §4.6 |
| **HW5 Commodity Futures** | Exp. smoothing, compare α by MSE, name the pattern | §7.1, §7.4 | §7.4 |
| **HW5 17.31** Air Pollution | 11 seasonal dummies, then + linear trend | §8.1, §8.3 | §8.3 |

## By technique — how much practice you actually have

| Technique | Practice problems available | Risk |
|---|---|---|
| Simple regression | Q1, 14.65, Bus, 15.35, 15.37a | plenty |
| Multiple regression + dummies | Q2, 15.55, 15.37c, Q6, 17.31 | plenty |
| Mean CI vs individual PI | Q1e (mean), Q2d, 14.65, Bus (individual) | **only one *mean* example — §2 is the section to re-read** |
| Logistic regression | Q3, 15.46, 15.47 | plenty |
| **Chi-square** | **Review Q4 only** | ⚠️ **no HW twin — §5 is your only worked example** |
| **ANOVA** | **Review Q7 only** | ⚠️ **no HW twin — §6 is your only worked example** |
| Smoothing / moving average | Q5, Commodity Futures | adequate |
| Seasonality + trend | Q6, 17.31 | adequate |

> **Where to spend your last hour:** chi-square (§5) and ANOVA (§6). Each
> appears once in the review and nowhere in the homework, so they're the two
> you've had the least reps on — and both are heavily *write-up* graded
> (notation, hypotheses, conclusion), which is exactly what Part 11 templates.

## Self-test: can you do these without looking?

1. Given a question stem, name the tool in under 10 seconds → **Part 0**
2. Which SPSS checkbox gives a **mean** interval vs an **individual** one? → §2.1
3. How many dummies for 4 quarters, and which one is the baseline? → §3.2
4. Where do you find logistic per-variable significance in SPSS? → §4.4
5. What step comes *before* Crosstabs when the data is a summary table? → §5.1
6. Excel's Exponential Smoothing wants what, given α = 0.3? → §7.3
7. df for a 3×4 chi-square table? For ANOVA with 5 groups and n = 60? → §9
8. Write H₀ and Hₐ for a chi-square test, with notation defined → Part 11
9. Does t reset at the start of each year in a trend model? → §8.1
10. p = .04, α = .01 — what's your conclusion sentence? → §6c, §10 item 6
