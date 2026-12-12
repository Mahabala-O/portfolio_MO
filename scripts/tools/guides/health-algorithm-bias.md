# Racial Bias in a Health Algorithm: A Readable Guide

## TL;DR

A plain-language walkthrough of Obermeyer, Powers, Vogeli & Mullainathan, *Science* 366:447–453 (Oct 2019).

- A widely used commercial algorithm picks patients for extra care. Similar tools score about 200 million Americans a year.
- At the same risk score, Black patients were noticeably sicker than White patients.
- Cause: the algorithm predicts **future health care cost**, not **illness**. Less is spent on Black patients at the same level of sickness, so they look "lower risk."
- Removing the gap would raise the Black share of auto-enrolled patients from **17.7% to 46.5%**.
- The fix is not a fancier model — it's a better **label** (what you ask the model to predict). Changing it cut the bias by **84%**.

## The setup

The algorithm decides who gets into a **high-risk care management program** — extra nurses, extra appointments, better care coordination. These programs are expensive, so health systems use a risk score to pick who benefits most.

**How the score is used at the hospital studied:**

- **97th percentile and above** → automatically flagged for enrollment.
- **55th percentile and above** → sent to the patient's primary care doctor to consider.

**What made this study unusual:** the authors had the algorithm's inputs, its outputs, *and* what actually happened to patients afterward. Most outside researchers only see outputs.

**The sample:** primary care patients at a large academic hospital, 2013–2015.

|  | White | Black |
| --- | --- | --- |
| Patients | 43,539 | 6,079 |
| Patient-years | 88,080 | 11,929 |
| Average age | 51.3 | 48.6 |
| Female | 62% | 69% |
| Avg. active chronic illnesses | 1.20 | 1.90 |
| Avg. yearly cost | $7,540 | $8,442 |

The algorithm does **not** use race as an input. That turns out not to matter.

## Finding 1: Same score, sicker patients

At every risk level, Black patients had more illness than White patients with the same score.

- **Chronic conditions:** at the 97th percentile, Black patients averaged **4.8** conditions vs **3.8** for White patients — 26% more.
- **Lab results and vitals** told the same story: worse blood pressure, blood sugar (HbA1c), kidney function, cholesterol and anemia at the same score.
- These gaps matter. The blood pressure gap (5.7 mmHg) and blood sugar gap (0.6% HbA1c) are linked to roughly **7.6%** and **30%** higher death rates.

**What it means for enrollment:** the authors simulated a fair version — swapping healthier White patients above the cutoff for sicker Black patients just below it until the two groups matched. The Black share of auto-enrolled patients would jump from **17.7% to 46.5%**.

## Finding 2: Why — it predicts cost, not sickness

The algorithm was trained to predict **next year's medical spending**. The hidden assumption: more spending = more need.

**The twist:** judged on cost, the algorithm looks fair. At the median score, Black patients cost $5,147 vs $4,995 for White patients. In the top 5%, $35,541 vs $34,059. Nearly identical.

**The problem:** at the *same level of sickness*, Black patients generate less spending — about **$1,801 less per year**. So the model accurately predicts cost, and that accuracy is exactly what makes it biased on health.

The chain of logic:

1. Black patients use less care when equally sick.
2. So they generate lower costs.
3. The model learns lower cost = lower risk.
4. Sicker Black patients get the same score as healthier White patients.

**Why spending is lower** — the paper points to two sets of reasons:

- **Access barriers tied to income:** transportation, job and child care demands, distance to care.
- **Race-linked effects inside the health system:** lower trust (partly traced to the Tuskegee study), doctor bias, and doctor–patient fit. One trial found Black patients took up more preventive care when their doctor was Black.

## Finding 3: The label decides the bias

The authors trained three models the same way (same data, no race) and changed only what they predicted. All three were decent at predicting everything — but the share of Black patients in the top 3% nearly doubled depending on the label.

| Model trained to predict | Share of total costs captured | Share of chronic conditions captured | Black share of top 3% |
| --- | --- | --- | --- |
| Total cost (like the original) | 16.5% | 10.5% | **14.1%** |
| Avoidable cost (ER visits, hospital stays) | 14.2% | 13.0% | **21.0%** |
| Active chronic conditions (health) | 12.1% | 14.8% | **26.7%** |

**Takeaway:** each label is a reasonable choice, and each performs well by normal accuracy checks. But they produce very different outcomes for who gets help. Choosing what to predict may be the single most important decision in building the model.

## Do doctors correct it?

Only a little. Doctors review flagged patients, so the authors compared real enrollment (1.3% of patients) with simulated rules that enroll the same number of people.

| Enrollment rule | Black share of enrolled |
| --- | --- |
| Enroll highest predicted cost | 17.2% |
| Random pick within each score band | 18.3% |
| **What doctors actually did** | **19.2%** |
| Sickest predicted, within each score band | 26.9% |
| Enroll sickest predicted overall | 29.2% |

Doctors nudged the share up slightly, but a model trained on health would do far more.

## The fix and the bigger lesson

**The manufacturer confirmed it.** On its own national data (about 3.7 million commercially insured patients), it found the same bias: Black patients had 48,772 more active chronic conditions than White patients at the same scores.

**The fix worked.** Keeping everything else the same but predicting a blend of health *and* cost cut that excess to 7,758 — an **84% reduction**. The authors and the company began working on an improved version.

**The lesson:** you don't need a new statistical technique to fix this kind of bias. You need a better **target variable** — one that reflects what you actually care about. Convenient proxies can quietly carry inequality into the model.

The same trap shows up elsewhere:

- **Hospital rankings** using death or readmission rates penalize hospitals serving poorer or non-White patients.
- **Credit scores** predict income-linked outcomes, inheriting job and pay gaps.
- **Policing tools** predict *recorded* crime, which reflects where police already look.
- **Hiring tools** predict manager ratings, which carry race and gender bias.
- **Retail pricing** set nationally ends up charging poorer households more.

## Key terms

| Term | Plain meaning |
| --- | --- |
| Label | The thing the model is trained to predict (here: future cost) |
| Proxy | A stand-in for what you really care about (cost standing in for sickness) |
| Calibration | Whether the same score means the same outcome for every group |
| Label choice bias | Bias that comes from picking a flawed label, not from the model itself |
| Comorbidities | Number of active chronic illnesses a patient has |
| HbA1c | Blood sugar measure used to track diabetes |
| Care management program | Extra, coordinated care for high-need patients |

Source: Obermeyer et al., ["Dissecting racial bias in an algorithm used to manage the health of populations"](https://doi.org/10.1126/science.aax2342), *Science* 366 (2019). Code and synthetic data: [gitlab.com/labsysmed/dissecting-bias](https://gitlab.com/labsysmed/dissecting-bias).
