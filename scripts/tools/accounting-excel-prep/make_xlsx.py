import sys, os
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.worksheet.datavalidation import DataValidation

OUT = sys.argv[1]
BLUE = Font(name="Calibri", color="1F4FD1", bold=False)
BLACK = Font(name="Calibri", color="000000")
BOLD = Font(name="Calibri", bold=True)
TITLE = Font(name="Calibri", bold=True, size=14)
HDR = Font(name="Calibri", bold=True, color="FFFFFF")
HDRFILL = PatternFill("solid", fgColor="2E3A4F")
INFILL = PatternFill("solid", fgColor="E8EEFC")
TODO = PatternFill("solid", fgColor="FFF2B3")
NOTE = Font(name="Calibri", italic=True, color="6B7280")
thin = Side(style="thin", color="C9CFD8")
BOX = Border(top=thin, bottom=thin, left=thin, right=thin)
MONEY = '#,##0.00;(#,##0.00);"-"'
MONEY0 = '#,##0;(#,##0);"-"'
PCT = '0.0%'

def section(ws, row, text, width=6):
    ws.cell(row=row, column=1, value=text).font = HDR
    for c in range(1, width+1):
        ws.cell(row=row, column=c).fill = HDRFILL

def inp(ws, ref, val, fmt=None):
    c = ws[ref]; c.value = val; c.font = BLUE; c.fill = INFILL; c.border = BOX
    if fmt: c.number_format = fmt

def calc(ws, ref, formula, solution, fmt=None, example=False):
    c = ws[ref]
    if solution or example:
        c.value = formula; c.font = BLACK
    else:
        c.value = None; c.fill = TODO
    c.border = BOX
    if fmt: c.number_format = fmt

def legend(ws, row):
    ws.cell(row=row, column=1, value="Legend:").font = BOLD
    c = ws.cell(row=row, column=2, value="Input (blue)"); c.font = BLUE; c.fill = INFILL
    c = ws.cell(row=row, column=3, value="Your formula"); c.fill = TODO
    ws.cell(row=row, column=4, value="Formula (black)").font = BLACK

def widths(ws, ws_w):
    for col, w in ws_w.items(): ws.column_dimensions[col].width = w

# ---------------- Case 1: Bakery ----------------
def bakery(solution):
    wb = Workbook(); ws = wb.active; ws.title = "Model"
    ws["A1"] = "Case 1 · Corner Bakery: drop the cupcakes?" + ("  (SOLUTION)" if solution else "  (STARTER)"); ws["A1"].font = TITLE
    ws["A2"] = "Monthly figures. Fill every yellow cell with a formula that points at the inputs. No typed numbers inside formulas."; ws["A2"].font = NOTE
    legend(ws, 3)
    section(ws, 5, "INPUTS", 9)
    for i, h in enumerate(["Product", "Units / month", "Price", "Variable cost / unit"]):
        c = ws.cell(row=6, column=i+1, value=h); c.font = BOLD
    data = [("Sourdough", 4000, 6.00, 2.40), ("Croissant", 6000, 3.50, 1.40), ("Cupcake", 3000, 4.00, 2.60)]
    for r, (p, u, pr, vc) in enumerate(data, start=7):
        ws.cell(row=r, column=1, value=p)
        inp(ws, f"B{r}", u, MONEY0); inp(ws, f"C{r}", pr, MONEY); inp(ws, f"D{r}", vc, MONEY)
    ws["A11"] = "Common fixed costs (rent, utilities, manager)"; inp(ws, "B11", 22200, MONEY0)
    ws["A12"] = "Cupcake decorator (traceable, goes away if cupcakes go)"; inp(ws, "B12", 1800, MONEY0)
    ws["A13"] = "Extra croissants sold if cupcakes dropped (Q4 only)"; inp(ws, "B13", 800, MONEY0)

    section(ws, 15, "CALCULATIONS", 9)
    hdrs = ["Product", "Revenue", "Variable costs", "Contribution margin", "Traceable fixed", "Segment margin", "Revenue share", "Allocated common fixed", "Profit after allocation"]
    for i, h in enumerate(hdrs):
        c = ws.cell(row=16, column=i+1, value=h); c.font = BOLD; c.alignment = Alignment(wrap_text=True)
    for k, r in enumerate(range(17, 20)):
        src = 7 + k
        ws.cell(row=r, column=1, value=f"=A{src}")
        calc(ws, f"B{r}", f"=B{src}*C{src}", solution, MONEY0, example=(k == 0))
        calc(ws, f"C{r}", f"=B{src}*D{src}", solution, MONEY0)
        calc(ws, f"D{r}", f"=B{r}-C{r}", solution, MONEY0)
        calc(ws, f"E{r}", "=$B$12" if k == 2 else "=0", solution, MONEY0)
        calc(ws, f"F{r}", f"=D{r}-E{r}", solution, MONEY0)
        calc(ws, f"G{r}", f"=B{r}/SUM($B$17:$B$19)", solution, PCT)
        calc(ws, f"H{r}", f"=G{r}*$B$11", solution, MONEY)
        calc(ws, f"I{r}", f"=F{r}-H{r}", solution, MONEY)
    ws["A20"] = "Total"; ws["A20"].font = BOLD
    for col in "BCDEFGHI":
        calc(ws, f"{col}20", f"=SUM({col}17:{col}19)", solution, PCT if col == "G" else MONEY)
        ws[f"{col}20"].font = BOLD

    section(ws, 22, "DECISION", 9)
    rows = [
        ("Q1. Total monthly profit today", "=I20", MONEY),
        ("Q2. Profit if cupcakes are dropped", "=D17+D18-B11", MONEY),
        ("Q3. Change in profit from dropping", "=B24-B23", MONEY),
        ("Q4. Profit if dropped AND extra croissants sell", "=B24+B13*(C8-D8)", MONEY),
        ("Decision", '=IF(MAX(B24,B26)>B23,"Drop cupcakes","Keep cupcakes")', None),
    ]
    for i, (lab, f, fmt) in enumerate(rows):
        r = 23 + i
        ws.cell(row=r, column=1, value=lab)
        calc(ws, f"B{r}", f, solution, fmt)
    ws["A29"] = "Hint: the allocated common fixed costs don't go away if a product is dropped. They get re-spread over the products that remain."; ws["A29"].font = NOTE
    widths(ws, {"A": 46, "B": 14, "C": 14, "D": 16, "E": 14, "F": 14, "G": 12, "H": 16, "I": 16})
    ws.freeze_panes = "B5"
    return wb

# ---------------- Case 2: Make or buy ----------------
def makebuy(solution):
    wb = Workbook(); ws = wb.active; ws.title = "Model"
    ws["A1"] = "Case 2 · Northwave Audio: make or buy the crossover board?" + ("  (SOLUTION)" if solution else "  (STARTER)"); ws["A1"].font = TITLE
    ws["A2"] = "Annual figures. Fill every yellow cell with a formula that points at the inputs."; ws["A2"].font = NOTE
    legend(ws, 3)
    section(ws, 5, "INPUTS", 3)
    ins = [
        ("Boards needed per year", 20000, MONEY0),
        ("Direct materials / board", 8.00, MONEY),
        ("Direct labor / board", 5.00, MONEY),
        ("Variable overhead / board", 2.00, MONEY),
        ("Fixed overhead allocated to boards (per year)", 120000, MONEY0),
        ("…of which avoidable if we buy (supervisor salary)", 40000, MONEY0),
        ("Supplier price / board", 17.50, MONEY),
        ("Rent we could earn on the freed floor space (per year)", 25000, MONEY0),
    ]
    for i, (lab, v, fmt) in enumerate(ins):
        r = 6 + i; ws.cell(row=r, column=1, value=lab); inp(ws, f"B{r}", v, fmt)
    section(ws, 15, "THE NAIVE VIEW (what the cost report says)", 3)
    calc(ws, "B16", "=B7+B8+B9+B10/B6", solution, MONEY, example=True); ws["A16"] = "Full cost per board (incl. allocated fixed)"
    calc(ws, "B17", "=(B16-B12)*B6", solution, MONEY0); ws["A17"] = "Apparent annual savings from buying"
    section(ws, 19, "RELEVANT COSTS (only what changes)", 3)
    ws["B20"] = "Make"; ws["C20"] = "Buy"; ws["B20"].font = BOLD; ws["C20"].font = BOLD
    ws["A21"] = "Variable manufacturing cost"; calc(ws, "B21", "=(B7+B8+B9)*B6", solution, MONEY0); calc(ws, "C21", "=0", solution, MONEY0)
    ws["A22"] = "Avoidable fixed overhead"; calc(ws, "B22", "=B11", solution, MONEY0); calc(ws, "C22", "=0", solution, MONEY0)
    ws["A23"] = "Purchase cost"; calc(ws, "B23", "=0", solution, MONEY0); calc(ws, "C23", "=B12*B6", solution, MONEY0)
    ws["A24"] = "Total relevant cost (no rent option)"; calc(ws, "B24", "=SUM(B21:B23)", solution, MONEY0); calc(ws, "C24", "=SUM(C21:C23)", solution, MONEY0)
    ws["A25"] = "Opportunity cost: rent forgone by making"; calc(ws, "B25", "=B13", solution, MONEY0); calc(ws, "C25", "=0", solution, MONEY0)
    ws["A26"] = "Total relevant cost (with rent option)"; calc(ws, "B26", "=B24+B25", solution, MONEY0); calc(ws, "C26", "=C24+C25", solution, MONEY0)
    for r in (24, 26):
        ws[f"A{r}"].font = BOLD
    section(ws, 28, "DECISION", 3)
    rows = [
        ("Q1. Advantage of MAKING, no rent option (+ = make is cheaper)", "=C24-B24", MONEY0),
        ("Q2. Advantage of MAKING, with rent option", "=C26-B26", MONEY0),
        ("Q3. Highest supplier price worth paying (no rent)", "=B24/B6", MONEY),
        ("Q4. Highest supplier price worth paying (with rent)", "=B26/B6", MONEY),
        ("Decision (with rent option)", '=IF(B30>0,"Make","Buy")', None),
    ]
    for i, (lab, f, fmt) in enumerate(rows):
        r = 29 + i; ws.cell(row=r, column=1, value=lab); calc(ws, f"B{r}", f, solution, fmt)
    ws["A35"] = "Hint: $80,000 of the fixed overhead stays whether you make or buy. It can't be relevant."; ws["A35"].font = NOTE
    widths(ws, {"A": 60, "B": 16, "C": 16})
    return wb

# ---------------- Case 3: Coffee cart CVP ----------------
def coffee(solution):
    wb = Workbook(); ws = wb.active; ws.title = "Model"
    ws["A1"] = "Case 3 · Bluebird Coffee Cart: break-even and scenarios" + ("  (SOLUTION)" if solution else "  (STARTER)"); ws["A1"].font = TITLE
    ws["A2"] = "Monthly figures. Change the scenario in B5 and every number below should update."; ws["A2"].font = NOTE
    legend(ws, 3)
    ws["A5"] = "Active scenario (pick from list)"; ws["A5"].font = BOLD; inp(ws, "B5", "Base")
    dv = DataValidation(type="list", formula1='"Base,Best,Worst"', allow_blank=False); ws.add_data_validation(dv); dv.add("B5")
    section(ws, 7, "INPUTS", 5)
    ws["B8"] = "Base"; ws["C8"] = "Best"; ws["D8"] = "Worst"; ws["E8"] = "ACTIVE"
    for c in "BCDE": ws[f"{c}8"].font = BOLD
    rows = [("Price per cup", (5.50, 6.00, 5.00), MONEY), ("Variable cost per cup", (1.90, 1.80, 2.10), MONEY), ("Cups sold per month", (2600, 3000, 2200), MONEY0)]
    for i, (lab, vals, fmt) in enumerate(rows):
        r = 9 + i; ws.cell(row=r, column=1, value=lab)
        for j, v in enumerate(vals): inp(ws, f"{'BCD'[j]}{r}", v, fmt)
        calc(ws, f"E{r}", f"=INDEX(B{r}:D{r},MATCH($B$5,$B$8:$D$8,0))", solution, fmt, example=(i == 0))
    ws["A12"] = "Fixed costs per month (permit, cart lease, insurance, wages)"; inp(ws, "B12", 7200, MONEY0)
    ws["A13"] = "Target monthly profit"; inp(ws, "B13", 3000, MONEY0)
    section(ws, 15, "CALCULATIONS (use the ACTIVE column)", 5)
    out = [
        ("Q1. Contribution margin per cup", "=E9-E10", MONEY),
        ("Q2. Contribution margin ratio", "=B16/E9", PCT),
        ("Q3. Break-even cups per month", "=B12/B16", MONEY),
        ("Q4. Break-even revenue", "=B18*E9", MONEY0),
        ("Q5. Operating profit", "=B16*E11-B12", MONEY0),
        ("Q6. Margin of safety (% of sales)", "=(E11-B18)/E11", PCT),
        ("Q7. Degree of operating leverage", "=B16*E11/B20", '0.00'),
        ("Q8. Cups needed for target profit (rounded up)", "=ROUNDUP((B12+B13)/B16,0)", MONEY0),
    ]
    for i, (lab, f, fmt) in enumerate(out):
        r = 16 + i; ws.cell(row=r, column=1, value=lab); calc(ws, f"B{r}", f, solution, fmt)
    section(ws, 25, "SENSITIVITY: profit at different prices (active scenario cups & VC)", 5)
    ws["A26"] = "Price"; ws["B26"] = "Operating profit"; ws["A26"].font = BOLD; ws["B26"].font = BOLD
    for i, p in enumerate([4.50, 5.00, 5.50, 6.00, 6.50]):
        r = 27 + i; inp(ws, f"A{r}", p, MONEY)
        calc(ws, f"B{r}", f"=(A{r}-$E$10)*$E$11-$B$12", solution, MONEY0)
    ws["A33"] = "Excel extra: with Base active, rebuild B27:B31 as a Data Table (What-If Analysis → Data Table, column input cell = B9)."; ws["A33"].font = NOTE
    ws["A34"] = "Goal Seek drill: with Base active, what price makes profit = 0? (Data → What-If Analysis → Goal Seek; set B20 to 0 by changing B9.)"
    ws["A34"].font = NOTE
    widths(ws, {"A": 58, "B": 16, "C": 12, "D": 12, "E": 12})
    return wb

for name, fn in [("case1-bakery", bakery), ("case2-make-or-buy", makebuy), ("case3-coffee-cart", coffee)]:
    for sol in (False, True):
        wb = fn(sol)
        wb.save(os.path.join(OUT, f"{name}-{'solution' if sol else 'starter'}.xlsx"))
print("done")
