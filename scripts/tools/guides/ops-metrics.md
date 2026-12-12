# Operations Metrics Field Guide

## Start here

Every ops analytics role runs the same loop: define the metric, pull the data, find what is off, fix the process, and prove the number moved. The industry changes the nouns (a Dasher task, a partner lead, a drone part, an ad account), not the loop.

The four job postings this guide was built around (DoorDash Dasher Tasks, a Revenue Program Operations role, Anduril Business Operations and Google Strategy and Operations) all ask for the same three skills:

- **Measure:** pick the few numbers that show whether an operation is working.
- **Diagnose:** explain why a number moved, using SQL (Structured Query Language) and Excel/Sheets.
- **Run:** turn the fix into a process others follow (SOPs, or Standard Operating Procedures).

How to use this guide: read section 2 once, skim section 3 for words you don't know, then learn one metric family per sitting in section 4. Section 8 has practice problems.

## How to evaluate any metric

A number means nothing until you know what it counts, what it's compared to, and what it could be hiding. Run these seven questions on any metric, in any industry.

| # | Question | Why it matters | Example |
| --- | --- | --- | --- |
| 1 | What exactly is the numerator and denominator? | Same name, different math. "Completion rate" can be over tasks offered or tasks accepted. | 900 done / 1,000 accepted = 90%; 900 / 1,500 offered = 60% |
| 2 | Which direction is good? | Some metrics are good when high (fill rate), some when low (cost per task), some only in a range (utilization). | 100% utilization means no slack for spikes |
| 3 | Compared to what? | A number needs a reference: target, last period, same period last year, or a peer group. | Up 10% week over week, but down 5% year over year |
| 4 | Is it a leading or lagging metric? | Lagging metrics report results (revenue). Leading metrics predict them (pipeline, supply hours). You manage leading ones. | Fewer Dashers online today means late tasks tomorrow |
| 5 | What does it look like by segment? | Averages hide problems. Split by region, time of day, task type, partner, or cohort. | 92% overall, but 70% in one city |
| 6 | What is its counter-metric? | Pushing one number often breaks another. Always watch a pair. | Faster task time vs. task quality / redo rate |
| 7 | Can I trust the data? | Check definitions, missing rows, duplicates, time zones, and whether two systems agree. | Partner reports 1,200 leads, CRM shows 1,050 |

A good one-line read of a metric names all of these: "Completion rate (done / accepted) fell from 94% to 88% week over week, driven by the photo-task type in two cities; quality score held flat."

## Vocabulary you'll see in postings

These terms come straight from the four postings. Know each well enough to use it in an interview sentence.

| Term | Plain meaning |
| --- | --- |
| KPI (Key Performance Indicator) | One of the few metrics a team is judged on. |
| North Star metric | The single KPI that best captures value delivered (e.g., tasks completed). |
| S&O (Strategy and Operations) | Teams that figure out what to do (strategy) and make it run (ops). |
| SOP (Standard Operating Procedure) | Written step-by-step rules so anyone can repeat a process. |
| Playbook | A set of SOPs plus decision rules for launching or running something (e.g., "how we open a new market"). |
| Pilot | A small, time-boxed test of a new operation, judged against success criteria set in advance. |
| Opportunity sizing | Estimating how big something could be (users, revenue, tasks) before building it. |
| TAM (Total Addressable Market) | The max possible demand if you won everyone. |
| Unit economics | Revenue and cost for one unit (one task, one order, one customer). |
| P&L (Profit and Loss statement) | Revenue minus costs over a period. "Connect to the P&L" means show the dollar impact. |
| FP&A (Financial Planning and Analysis) | Finance team that builds budgets and forecasts. |
| Attribution | Deciding which source, partner, or program gets credit for a result. |
| Reconciliation | Matching two sets of numbers (partner report vs. internal data) and explaining differences. |
| Variance | Gap between actual and expected (budget, forecast, or another system). |
| Run-rate | Current pace projected forward (this month × 12). |
| SLA (Service Level Agreement) | A promised standard, e.g., "95% of tasks done within 24 hours." |
| Utilization | Share of available capacity actually used. |
| Throughput | Units completed per unit of time. |
| Cohort | A group that started at the same time (e.g., Dashers who did their first task in March). |
| CRM (Customer Relationship Management system) | Tool that tracks accounts, leads, and deals (e.g., Salesforce). |
| ERP (Enterprise Resource Planning system) | Core business system for finance, inventory, and purchasing (e.g., NetSuite, SAP). |
| MRP (Material Requirements Planning) | Plans what parts to buy or build, and when, for manufacturing. |
| HRIS (Human Resources Information System) | Employee records, headcount, payroll (e.g., Workday). |
| SMB (Small and Medium-sized Business) | Smaller customers, usually served at scale rather than one-on-one. |
| M&A (Mergers and Acquisitions) / diligence | Buying companies; diligence is checking the target's numbers and operations first. |
| Three-sided marketplace | A platform serving three groups at once (DoorDash: Dashers, merchants/businesses, customers). |

## Metric families

Almost every ops metric falls into one of nine families. Learn the family and you can decode a new company's dashboard in minutes. The first five apply everywhere; the last four lean toward specific kinds of business.

### 1. Efficiency and productivity — how much output per input

| Metric | Formula | Good direction | Watch out for |
| --- | --- | --- | --- |
| Throughput | Units completed / time | Higher | Rising throughput with falling quality |
| Productivity | Output / labor hours (e.g., tasks per Dasher-hour) | Higher | Mix shifts: easy tasks inflate it |
| Utilization | Time busy / time available | A target range (often 70–85%) | Near 100% means no buffer, queues explode |
| Capacity | Max output possible in a period | Matches demand | Theoretical vs. realistic capacity |
| Cycle time | Time from start to finish of one unit | Lower | Use the median and 90th percentile, not just the average |

### 2. Quality and reliability — did we do it right

| Metric | Formula | Good direction | Watch out for |
| --- | --- | --- | --- |
| Defect / error rate | Bad units / total units | Lower | Who decides what counts as a defect |
| First-pass yield | Units right the first time / total | Higher | Hides rework that happens later |
| Rework / redo rate | Units redone / total | Lower | Cost of rework, not just the count |
| Accuracy (data, inventory) | Records matching reality / records checked | Higher | Sample size of the audit |
| CSAT (Customer Satisfaction score) | Satisfied responses / total responses | Higher | Low response rates skew it |

### 3. Speed and service — did we do it on time

| Metric | Formula | Good direction | Watch out for |
| --- | --- | --- | --- |
| On-time rate | On-time units / total units | Higher | How "on time" is defined |
| SLA attainment | Units meeting the SLA / total | Higher (vs. the promised %) | Gaming by closing tickets early |
| Lead time | Time from request to delivery (includes waiting) | Lower | Different from cycle time, which excludes the wait |
| Backlog | Units waiting to be worked | Stable or falling | Growing backlog = demand above capacity |
| Time to resolution | Open to close for an issue | Lower | Long tail of old tickets |

### 4. Cost and unit economics — does it make money

| Metric | Formula | Good direction | Watch out for |
| --- | --- | --- | --- |
| Cost per unit | Total cost / units | Lower | Which costs are included (fixed vs. variable) |
| Revenue per unit | Revenue / units | Higher | Discounts and refunds |
| Contribution margin | Revenue − variable cost (per unit or %) | Higher, must be positive to scale | Ignores fixed costs |
| Gross margin % | (Revenue − cost of goods) / revenue | Higher | Definitions differ by company |
| ROI (Return on Investment) | (Gain − cost) / cost | Higher | Time horizon |
| Payback period | Upfront cost / monthly profit | Shorter | Assumes steady profit |
| Budget variance | Actual − budget (and as %) | Near zero | Favorable vs. unfavorable depends on cost or revenue |

### 5. People and workforce — the humans running the operation

| Metric | Formula | Good direction | Watch out for |
| --- | --- | --- | --- |
| Headcount / FTE (Full-Time Equivalent) | Staff, with part-timers counted as fractions | Matches plan | Contractors often left out |
| Attrition / turnover | Leavers / average headcount | Lower | Regretted vs. non-regretted |
| Time to hire | Req opened to offer accepted | Lower | Varies by role level |
| Ramp time | Start date to full productivity | Shorter | Defining "full productivity" |

### 6. Marketplace and supply/demand — DoorDash, Uber, Instacart type businesses

| Metric | Formula | Good direction | Watch out for |
| --- | --- | --- | --- |
| Fill rate / match rate | Requests matched to a worker / requests | Higher | Low fill = undersupply |
| Acceptance rate | Offers accepted / offers sent | Higher | Low = bad pay or bad task design |
| Completion rate | Completed / accepted | Higher | Separate worker cancels from customer cancels |
| Supply hours | Hours workers are online | Matches demand curve | Idle supply wastes worker time |
| Earnings per hour (EPH) | Worker pay / active hours | High enough to retain supply | Active vs. online hours |
| Take rate | Platform revenue / total transaction value | Balanced | Too high drives partners away |
| Retention | Users active this period / active last period | Higher | Look by cohort |

### 7. Inventory and assets — hardware, retail, manufacturing (Anduril type)

| Metric | Formula | Good direction | Watch out for |
| --- | --- | --- | --- |
| Inventory turnover | Cost of goods sold / average inventory | Higher | Too high risks stockouts |
| Days of inventory on hand | Inventory / daily usage | In a target range | Seasonality |
| Stockout rate | Items out of stock / items tracked | Lower | Lost sales are invisible in the data |
| Inventory accuracy | System count matches physical count / items counted | Higher | Cycle count coverage |
| Asset utilization | Hours an asset is used / hours available | Higher | Downtime reasons |
| OEE (Overall Equipment Effectiveness) | Availability × performance × quality | Higher (85% is world-class) | Three factors hide which one is weak |

### 8. Revenue operations — sales, partnerships, programs (Revenue Program Ops, Google type)

| Metric | Formula | Good direction | Watch out for |
| --- | --- | --- | --- |
| Conversion rate | Converted / entered at a funnel stage | Higher | Measure stage by stage |
| Win rate | Deals won / deals closed (won + lost) | Higher | Excluding stalled deals inflates it |
| Pipeline / pipeline coverage | Open deal value / quota | Coverage \~3× is a common rule | Stale deals |
| Sales cycle length | Days from first contact to close | Shorter | Varies by deal size |
| CAC (Customer Acquisition Cost) | Sales + marketing spend / new customers | Lower | Which spend is included |
| LTV (Lifetime Value) | Avg. margin per customer per period × expected lifetime | Higher; LTV/CAC above 3 is a common bar | Built on assumptions |
| Churn | Customers lost / customers at start | Lower | Logo churn vs. revenue churn |
| NRR (Net Revenue Retention) | Revenue this year from last year's customers / their revenue last year | Above 100% | Expansion can hide churn |
| Attribution accuracy | Credited results that reconcile / total credited | Higher | Double-counting across programs |

### 9. Vendor and spend management (Revenue Program Ops type)

| Metric | Formula | Good direction | Watch out for |
| --- | --- | --- | --- |
| License utilization | Active users / seats paid for | Higher (cut below \~70%) | Define "active" (logged in vs. used) |
| Cost per active user | Tool cost / active users | Lower | Compare across similar tools |
| Spend under management | Spend tracked in the central system / total spend | Higher | Shadow tools on credit cards |
| Renewal lead time | Days before notice deadline that review starts | 60–90+ days | Auto-renew traps |

## Analysis moves

Knowing metrics is half the job; the other half is a small set of repeatable moves for working with them. Eight moves cover most ops interview cases and first-90-day work.

| Move | Question it answers | How to do it |
| --- | --- | --- |
| Driver tree | What makes this number go up or down? | Break the top metric into the inputs that multiply or add to it (see the diagram below). Fix the weakest branch. |
| Variance analysis | Why is actual different from plan? | Split the gap into volume (how many) vs. rate (how much each). Explain the biggest piece first. |
| Segmentation | Where is the problem? | Cut the metric by region, time, type, partner, or cohort. Look for the segment that moved most. |
| Funnel analysis | Where do we lose people or units? | List each stage, count units at each, compute stage-to-stage conversion. Fix the biggest drop. |
| Cohort analysis | Is the newer group behaving differently? | Group users by start month; track each group's retention or output over time. |
| Root cause (5 Whys) | What actually caused it? | Ask "why" until you reach a process you can change, not just a symptom. |
| Sizing | Is this worth doing? | Top-down: market × share. Bottom-up: units × price × frequency. Use both and compare. |
| Pilot readout | Did the test work? | Compare a test group to a control group (or before/after), on a pre-set success metric plus a counter-metric. |

### One formula worth memorizing: Little's Law

In any steady process, the work in progress equals the arrival rate times the time each unit spends in the system:

> **L = λ × W**

L = units in the system (backlog), λ (lambda) = arrival rate, W = average time in system. Example: if 200 tasks arrive per day and each takes 1.5 days, expect about 300 open tasks. If the backlog is 600, something is slowing tasks down.

### Driver tree example

The tree below breaks a marketplace's weekly tasks completed into its inputs. Each analysis move above is a way to find which branch moved.

- **Tasks completed per week** = tasks requested × fill rate × completion rate
    - **Tasks requested** (demand): active partners × tasks per partner
    - **Fill rate** (supply): Dasher hours online × acceptance rate, which moves with pay per task and task distance
    - **Completion rate** (execution): clear task design, worker cancels vs. customer cancels, and the redo rate

If tasks completed drops, check the three levers first, then the drivers under whichever lever moved. The same shape works for revenue (customers × orders per customer × revenue per order) or a factory (hours × utilization × yield).

## How this maps to four job postings

Each posting leans on two or three metric families; the evaluation checklist and analysis moves are the same for all four. Use this table to pick which families to study first for a given application.

| Posting | Main metric families | Metrics they'd likely track | Analysis moves they're asking for |
| --- | --- | --- | --- |
| DoorDash Dasher Tasks (Associate, S&O) | Marketplace, unit economics, quality, speed | Tasks completed, fill rate, acceptance and completion rate, earnings per hour, cost per task, partner revenue per task, quality/redo rate, off-peak supply hours | Sizing a new task type, pilot readout, driver tree, segmentation by market and task type |
| Revenue Program Operations | Revenue ops, vendor/spend, cost | Referral conversion, attribution accuracy, partner variance vs. internal data, managed account performance, license utilization, cost per active user, ROI per program | Reconciliation, variance analysis, funnel analysis, renewal/consolidation analysis |
| Anduril Business Operations | Inventory/assets, efficiency, people, quality | Inventory accuracy, asset utilization, defect rate on the production floor, time to hire, headcount vs. plan, facility setup milestones | Root cause, process mapping, sizing for new sites, diligence on an acquisition target |
| Google Strategy & Operations Analyst (SMB sales) | Revenue ops, productivity | Seller productivity (revenue per seller), product adoption rate, customer growth, pipeline coverage, win rate, churn | Segmentation of large data sets, funnel analysis, turning analysis into a story for leaders |

The pattern: marketplace and hardware roles lean on operational metrics (speed, quality, capacity); revenue and sales roles lean on funnel and money metrics (conversion, attribution, ROI). Both expect you to tie results to dollars.

## Common traps

Most wrong conclusions in ops come from the same six mistakes. Interviewers often build cases around them on purpose.

- **Mix shift.** The overall rate changes because the mix of segments changed, not because any segment got better or worse. Always check segment rates and segment shares separately.
- **Averages hiding tails.** An average time of 2 hours can mean most tasks take 1 hour and a few take 20. Report the median and 90th percentile.
- **Rate without volume.** "Conversion doubled" from 2 to 4 out of 10 is noise. Always state the count behind a percentage.
- **Goodhart's law.** When a metric becomes a target, people game it (closing tickets early to hit an SLA). Pair every target with a counter-metric.
- **Correlation as cause.** Two numbers moving together doesn't mean one caused the other. A pilot with a control group is how you show cause.
- **Mismatched definitions.** Two teams report the "same" metric with different filters or time zones. Write the definition down before you compare.

## Practice exercises

Try each before reading the answer. They're small versions of real interview cases and first-month tasks; numbers are made up for practice.

- [ ] **1. Mix shift.** Last week: City A did 1,000 tasks at 95% completion, City B did 200 at 80%. This week: City A 1,000 at 95%, City B 800 at 80%. What happened to overall completion, and why?
  - Answer: overall fell from 92.5% (1,110 / 1,200) to 88.3% (1,590 / 1,800). Neither city got worse; the lower-performing city became a bigger share of volume.
- [ ] **2. Little's Law.** 150 support tickets arrive per day and the open backlog is steady at 450. The SLA is resolution within 2 days. Are you meeting it?
  - Answer: W = L / λ = 450 / 150 = 3 days on average. No, you're a day over. Next step: segment by ticket type to find the slow one.
- [ ] **3. Unit economics.** A partner pays $12 per task. Worker pay is $8, support cost is $1.50, and 10% of tasks need a redo that costs another $8 in pay. What's the contribution margin per task?
  - Answer: 12 − 8 − 1.50 − (0.10 × 8) = $1.70, or about 14%. Cutting the redo rate to 5% adds $0.40 per task, the easiest lever.
- [ ] **4. Vendor review.** The sales team pays for 200 seats of a tool at $1,200 per seat per year. 110 people used it last quarter. What's utilization, and what would right-sizing save?
  - Answer: 55% utilization; $2,182 per active user. Cutting to 130 seats (active users plus \~20 buffer) saves 70 × $1,200 = $84,000 per year.
- [ ] **5. Reconciliation.** A partner reports 1,200 referrals this month; your CRM shows 1,050. What do you check before flagging it?
  - Answer: the gap is 150 (12.5%). Check date windows and time zones, duplicate records, the definition of a qualified referral, and referrals missing a partner tag in the CRM.
- [ ] **6. Sizing.** Size a new task type: photographing restaurant menus in one metro. Assume 5,000 restaurants, 40% need updated photos, twice a year, $15 per task.
  - Answer: 5,000 × 40% × 2 = 4,000 tasks per year × $15 = $60,000 revenue per metro. Then sanity-check it top-down and ask what share partners will actually buy.
- [ ] **7. Pilot design.** You're launching that menu-photo pilot in two cities. Write down the success metric, the counter-metric, the control, and the decision rule before launch.
  - Sample answer: success = tasks completed within 48 hours at ≥ 90% partner-accepted quality; counter-metric = impact on peak-hour delivery supply; control = two similar cities without the pilot; decision = scale if both bars are met for 4 weeks.
