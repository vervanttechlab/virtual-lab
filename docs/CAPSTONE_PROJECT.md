# Capstone Project: Solve a Real Business Problem with Data

**TESDA Data Analytics Level III · Batch DAL3-2026**
**Teams:** 5 teams of 5 members · **Given:** Day 9 · **Presentation:** Day 12

---

## 1. What is this project?

For 8 days you learned each skill one at a time: statistics, SQL, cleaning, PivotTables and now Power BI.
In this project your **team** uses **all of them together** to help a real kind of Filipino business answer **one real problem**.

At the end, your team presents to the "owner" (your trainer and classmates) and says:
**"This is the problem. This is what the data shows. This is what you should do."**

> **Sa simpleng salita:** Kayo na ang data analyst. May may-ari ng negosyo na may problema.
> Bibigyan namin kayo ng datos (o gagamit kayo ng sarili ninyo). Lilinisin ninyo, susuriin,
> gagawan ng dashboard, at sa Day 12 ay ipapaliwanag ninyo kung ano ang dapat gawin ng may-ari.

**Competencies covered:** Prepare Data Sets, Summarize Data Sets, Prepare Data Visualization,
Lead Small Teams, Lead Workplace Communication, Apply Critical Thinking and Problem-Solving Techniques.

---

## 2. Timeline

| Day | What your team does | Output by the end of the day |
|---|---|---|
| **Day 9 (today)** | Form the team, assign roles, choose your case, read the data, write the **Project Charter** | Project Charter (1 page) |
| **Day 10** | Clean the data, keep a **Cleaning Log**, load it into SQL, answer the guide questions with queries | Clean data file, Cleaning Log, `.sql` file |
| **Day 11** | Summarize with PivotTables, build the **Power BI dashboard**, cross-check all totals | Excel workbook, `.pbix` dashboard, PDF of the dashboard |
| **Day 12 (morning)** | Project management lesson, finish the **recommendations**, make the slides, rehearse | Recommendation memo, slides |
| **Day 12 (afternoon)** | **Present** (10 minutes) and answer questions (5 minutes) | Presentation, peer evaluation |

> **Sa simpleng salita:** Every lesson day you get **project time** with your team.
> Do not leave everything for Day 12. Bawat araw, may dapat kayong matapos.

---

## 3. Team roles (one role each, 5 members)

Everyone **analyzes the data and speaks in the presentation**. The role says what **you are responsible for**.

| Role | You are responsible for | Main skill used |
|---|---|---|
| **Project Lead** | The Project Charter, the task list, checking that each day's output is done, leading the team meeting | Lead small teams |
| **Data Engineer** | Getting the data, cleaning it, the Cleaning Log, loading it into SQL | Prepare data sets (Days 4–7) |
| **Data Analyst** | SQL queries, PivotTables, statistics, the **cross-check** that Excel = SQL = Power BI | Summarize data sets (Days 2–3, 8–9) |
| **Visualization Designer** | The Power BI dashboard: charts, layout, colours, titles | Prepare data visualization (Days 9–11) |
| **Presenter / Writer** | The recommendation memo and the slides, and making sure the story is clear to the owner | Lead workplace communication |

> **Sa simpleng salita:** Hindi ibig sabihin na ang Data Engineer lang ang maglilinis.
> Tutulong ang lahat, pero siya ang **mananagot** na tapos at tama ito.

---

## 4. Choose your data

### Option A: Use one of our 5 cases (recommended)

Each case is a **realistic business with a real problem**, with January to March 2026 data.
**One case per team.** If two teams want the same case, the trainer will draw lots.

| Case | Business | The owner's problem | File |
|---|---|---|---|
| **1** | Kusina ni Aling Rosa (carinderia, 2 branches) | "Ang dami kong tirang ulam araw-araw. Nalulugi ako." | `Case1_Kusina_ni_Aling_Rosa.csv` |
| **2** | Barangay San Isidro Health Center | "Ang tagal maghintay ng mga pasyente. Saan kami dapat mag-improve?" | `Case2_Brgy_San_Isidro_Health_Center.csv` |
| **3** | Kuya Ben's Moto Parts (motorcycle parts shop) | "Laging ubos ang mabenta, pero tambak ang hindi gumagalaw." | `Case3_Kuya_Bens_Moto_Parts_SALES.csv` + `..._PARTS.csv` |
| **4** | Mika's Online RTW Shop (clothes sold online) | "Ang daming parcel na bumabalik (RTS). Saan ako nalulugi?" | `Case4_Mikas_Online_RTW_Shop.csv` |
| **5** | Malinis Water Refilling Station | "Laging late ang delivery at nawawala ang mga galon." | `Case5_Malinis_Water_Refilling.csv` |

All files are in the Virtual Lab folder `files/capstone/`.

> **Warning: the data is NOT clean.** Like real data, each file has hidden problems:
> different spellings, blanks, duplicates, wrong formats and impossible values.
> Finding and fixing them is part of your grade. **Find at least 5 kinds of problems.**

### Option B: Use your own data

You may use real data from a business, school, barangay or organization **only if all of these are true**:

1. **The trainer approves it before the end of Day 9.** If it is not approved by then, choose a case from Option A.
2. It has **at least 300 rows**, **one date column**, **one category column** (branch, product, type…) and **one number column** (amount, quantity, minutes…).
3. You have **written permission** from the owner of the data (a short letter or a message is OK).
4. **No personal information.** Remove or replace names, phone numbers, addresses, emails and ID numbers before you share the file with anyone. This is required by the **Data Privacy Act of 2012 (RA 10173)**.
5. You can write **one clear problem** the owner wants answered.

> **Sa simpleng salita:** Kung sariling datos, kailangan ng **pahintulot** ng may-ari at
> **walang pangalan o personal na impormasyon**. Kung hindi naaprubahan ngayong Day 9, pumili ng case sa itaas.

---

## 5. The 5 cases in detail

### Case 1: Kusina ni Aling Rosa (carinderia food waste)

**Background.** Aling Rosa runs a carinderia with two branches, **Bayan** and **Palengke**.
Every morning her cooks prepare about 10 ulam per branch. What is not sold by closing is thrown away or given away.

**Problem statement.** Aling Rosa believes she is **losing money because of leftover food**,
but she does not know **which dishes**, **which days** or **how much money** is wasted.
Some dishes also **run out early**, so customers leave. She wants to know **how many servings to cook** of each dish.

**Data:** `Case1_Kusina_ni_Aling_Rosa.csv` · about 1,450 rows · one row = one dish cooked at one branch on one day (Monday to Saturday)

| Column | Meaning |
|---|---|
| `Record_ID` | Row number |
| `Date` | The day |
| `Branch` | Bayan or Palengke |
| `Dish` | Name of the ulam |
| `Category` | Baboy, Manok, Baka, Isda, Gulay |
| `Servings_Cooked` | Servings prepared that morning |
| `Servings_Sold` | Servings sold that day |
| `Price_per_Serving` | Selling price (₱) |
| `Cost_per_Serving` | What one serving costs to cook (₱) |
| `Weather` | Sunny or Rainy that day |

**Guide questions**
1. Which dishes have the **most leftover servings** and the **highest % wasted**? How much **money (cost)** was lost on each?
2. Which dishes **sell out** (sold = cooked) most often? On which day of the week?
3. Does **rainy weather** change what people buy?
4. Is one **branch** wasting more than the other?
5. **Recommendation:** how many servings of each dish should she cook, and which dishes should she cook less often?

---

### Case 2: Barangay San Isidro Health Center (waiting time)

**Background.** The Barangay Health Center serves 6 puroks with one midwife, one nurse and one barangay health worker (BHW).
Residents complain that they wait **almost an hour** before they are served.

**Problem statement.** The barangay captain wants to know **when and why waiting time is long**,
**which services** are slowest, and whether **some puroks are not reaching the center**, especially for prenatal check-ups.
The data also contains **patient names**, which must be protected.

**Data:** `Case2_Brgy_San_Isidro_Health_Center.csv` · about 1,200 rows · one row = one patient visit (Monday to Friday)

| Column | Meaning |
|---|---|
| `Visit_ID` | Visit number |
| `Visit_Date` | Date of the visit |
| `Time_In` | Time the patient arrived |
| `Time_Served` | Time the patient was called in |
| `Service` | Consultation, Immunization, Prenatal Check-up, BP / Blood Sugar Check, TB-DOTS, Family Planning |
| `Patient_Name` | **Personal information: remove before analysis** |
| `Age`, `Sex` | Patient's age and sex |
| `Purok` | Where the patient lives (Purok 1 to 6) |
| `PhilHealth_Member` | Yes or No |
| `Staff_On_Duty` | Who served the patient |

**Guide questions**
1. What is the **average waiting time** (`Time_Served − Time_In`) per **service**, **day of the week** and **hour**?
2. Which **day** has the most patients, and why? (Look at the services on that day.)
3. Which **purok** has the fewest visits and fewest **prenatal check-ups** compared with the others?
4. How many records have **impossible values** (age, times) and how did you handle them?
5. **Recommendation:** what should the health center change in its schedule or staffing to cut waiting time? How can it reach the purok that is left behind?

> **Data privacy task (required):** Your first cleaning step is to **delete the `Patient_Name` column**
> (or replace it with a code). Explain in your Cleaning Log why, using RA 10173.

---

### Case 3: Kuya Ben's Moto Parts (stock-outs and dead stock)

**Background.** Kuya Ben sells motorcycle parts to riders, mechanics and walk-in customers.
He reorders "by feel" (*tantsa lang*).

**Problem statement.** Customers often hear "**wala pong stock**" for the most popular parts,
while **other items have not sold for months** and use up his money and shelf space.
He wants to know **what to reorder, how much, and what to stop buying**.

**Data:** two files, linked by `Part_Code` (use a **JOIN**)

`Case3_Kuya_Bens_Moto_Parts_SALES.csv` · about 4,900 rows · one row = one item sold

| Column | Meaning |
|---|---|
| `Sale_ID` | Receipt line number |
| `Sale_Date` | Date of the sale |
| `Part_Code` | Code of the part (links to the PARTS file) |
| `Quantity` | Pieces sold (−1 = a returned item) |
| `Unit_Price` | Price per piece (₱) |
| `Payment_Method` | Cash, GCash, Maya |
| `Customer_Type` | Walk-in, Rider (regular), Mechanic |

`Case3_Kuya_Bens_Moto_Parts_PARTS.csv` · 24 rows · one row = one part, stock counted on March 28, 2026

| Column | Meaning |
|---|---|
| `Part_Code`, `Part_Name`, `Category` | The part |
| `Unit_Cost`, `Selling_Price` | Cost and price per piece (₱) |
| `Stock_On_Hand` | Pieces on the shelf on March 28 |
| `Reorder_Level` | When stock goes below this, Kuya Ben should order |
| `Last_Restock_Date` | When he last bought this part |

**Guide questions**
1. What are the **top 10 parts** by quantity and by sales (₱)? Which **customer type** buys the most?
2. Which parts are **below their reorder level** right now?
3. Which parts **did not sell or sold very little** in 3 months? How much **money (cost × stock)** is stuck in them?
4. About how many **weeks of stock** are left for each fast-moving part? (stock ÷ average weekly sales)
5. **Recommendation:** a reorder list (what and how many) and a "stop buying / sale" list.

---

### Case 4: Mika's Online RTW Shop (Returned to Sender)

**Background.** Mika sells ready-to-wear clothes online through two marketplace apps and a Facebook page, and ships all over the Philippines.

**Problem statement.** Many parcels come back as **Returned to Sender (RTS)**: the buyer does not accept or pay for the order.
Mika pays the shipping both ways and the clothes come back damaged or late for the season.
She wants to know **where and why RTS happens** and **what to change** (payment options, couriers, platforms, places she ships to).

**Data:** `Case4_Mikas_Online_RTW_Shop.csv` · about 1,500 rows · one row = one order

| Column | Meaning |
|---|---|
| `Order_ID`, `Order_Date` | The order and its date |
| `Platform` | Marketplace App A, Marketplace App B, Facebook Page |
| `Province`, `Region` | Where the parcel was sent |
| `Product`, `Size`, `Price` | What was ordered (₱) |
| `Shipping_Fee` | Fee for the order (₱) |
| `Payment_Method` | COD (cash on delivery), E-wallet, Card |
| `Courier` | Courier 1, 2 or 3 |
| `Status` | Delivered, Returned to Sender, Cancelled |
| `Days_to_Deliver` | Days from order to delivery or return |

**Guide questions**
1. What is the **RTS rate** (RTS ÷ all orders) overall, and by **payment method**, **platform**, **region** and **courier**?
2. Which **regions** have the highest RTS, and how much **sales value** came back?
3. Are some **sizes** returned more than others? What might that mean?
4. On which **days** do orders spike? (Hint: think of payday and sale days.)
5. **Recommendation:** what should Mika change? (e.g. COD limits for some places, a size chart, a different courier.)

---

### Case 5: Malinis Water Refilling Station (late deliveries and lost containers)

**Background.** Malinis delivers purified water to 6 barangays with two riders, **Rider Jun** and **Rider Boyet**.
The station promises delivery **within 1 hour** of the order.

**Problem statement.** Many customers complain that the water arrives **late**, and the station keeps **losing gallon containers** (each costs about ₱150 to replace).
The owner wants to know **when and where deliveries are late**, **whether the riders' work is fair**,
and **which customers do not return containers**.

**Data:** `Case5_Malinis_Water_Refilling.csv` · about 1,500 rows · one row = one delivery

| Column | Meaning |
|---|---|
| `Delivery_ID`, `Order_Date`, `Order_Time` | The order |
| `Barangay` | Where it was delivered |
| `Customer_Type` | Household, Sari-sari Store, Office |
| `Gallons` | Gallons delivered |
| `Price_per_Gallon` | ₱ per gallon |
| `Rider` | Rider Jun or Rider Boyet |
| `Promised_Time` | Order time + 1 hour |
| `Delivered_Time` | When the water arrived |
| `Containers_Returned` | Empty gallons the customer gave back |

**Guide questions**
1. What % of deliveries are **late** (Delivered_Time after Promised_Time)? By **hour**, **day**, **barangay** and **rider**?
2. How many deliveries does **each rider** do? Is the work fair?
3. Which **customer type** does not return containers? How many are missing, and what does that cost (× ₱150)?
4. What is the **sales** total per barangay and customer type?
5. **Recommendation:** rush-hour plan, rider schedule, and a container deposit or return policy.

---

## 6. How to do the project: 8 steps

| Step | What to do | Skill from |
|---|---|---|
| **1. Understand the problem** | Read your case. Write the problem in **one sentence** and list **4–5 questions** you will answer. | Day 12 lesson / Critical thinking |
| **2. Write the Project Charter** | Use the template in section 7. | Lead small teams |
| **3. Explore the data** | Count rows, look at each column, list every problem you see. | Days 2, 6 |
| **4. Clean the data** | Fix or remove each problem. Write each fix in the **Cleaning Log**. **Never change a number to make the result look better.** | Days 6–7 |
| **5. Load into SQL and query** | Import the clean CSV into SQLite. Answer the guide questions with `GROUP BY`, `CASE WHEN`, `HAVING`, `JOIN`. Save all queries in one `.sql` file with comments. | Days 4–5, 9 |
| **6. Summarize in Excel** | PivotTables, % of total, grouping, PivotCharts. **Cross-check:** Excel total = SQL total. | Days 8–9 |
| **7. Build the dashboard** | Power BI: one page, 4–6 visuals, slicers, clear titles. **Cross-check** again. | Days 9–11 |
| **8. Recommend and present** | 3 recommendations, each backed by a number from your analysis. | Lead workplace communication |

> **Sa simpleng salita:** Bawat rekomendasyon ay dapat may **ebidensya** mula sa datos.
> Hindi puwede ang "sa tingin namin". Dapat "ayon sa datos, 30% ng ulam na ito ay nasasayang, kaya…"

### Cross-check rule (required)

The **total rows** and the **main total** (₱, servings or minutes) must be the **same** in Excel, SQL and Power BI.
Write the three totals on one slide. If they do not match, find out why before you present.

---

## 7. Deliverables (what to submit)

| # | File | Due | Owner |
|---|---|---|---|
| 1 | `TeamX_Project_Charter.pdf` | End of Day 9 | Project Lead |
| 2 | `TeamX_Cleaning_Log.xlsx` (or a sheet in the workbook) | Day 10 | Data Engineer |
| 3 | `TeamX_Clean_Data.csv` | Day 10 | Data Engineer |
| 4 | `TeamX_Queries.sql` (with a comment on each query) | Day 10 | Data Analyst |
| 5 | `TeamX_Analysis.xlsx` (PivotTables and PivotCharts) | Day 11 | Data Analyst |
| 6 | `TeamX_Dashboard_v1.0.pbix` **and** `TeamX_Dashboard_v1.0.pdf` | Day 11 | Visualization Designer |
| 7 | `TeamX_Recommendation_Memo.pdf` (1 page, to the owner) | Day 12 morning | Presenter / Writer |
| 8 | `TeamX_Slides.pdf` (8–10 slides) | Day 12 morning | Presenter / Writer |

Replace `X` with your team number. Put all files in **one folder** named `TeamX_Capstone` and submit it where the trainer tells you.
When you change a file after submitting, **raise the version** (`v1.0` → `v1.1`). Do not overwrite.

### Project Charter template (1 page)

```
PROJECT CHARTER: Team __ · Case __ (or own data: ______)
1. Problem statement (1 sentence):
2. Who is the "owner" and what decision will they make with our results?
3. Our 4–5 questions:
4. Data: file name, number of rows, date range
5. Team roles: Project Lead ___, Data Engineer ___, Data Analyst ___,
   Visualization Designer ___, Presenter/Writer ___
6. Plan: what we finish on Day 9, Day 10, Day 11, Day 12
7. Risks (what could go wrong) and what we will do about it
8. Team rules (how we decide, how we communicate, meeting time)
```

### Cleaning Log template

| # | Column | Problem found | How many rows | What we did | Why |
|---|---|---|---|---|---|
| 1 | `Branch` | "bayan", "BAYAN", "Bayan Branch" | 86 | Changed all to "Bayan" | One branch must have one name |

---

## 8. The presentation (Day 12)

- **10 minutes** to present + **5 minutes** for questions. **Every member speaks.**
- Speak to the **owner**, not to the trainer: simple words, no jargon. If you say "RTS", explain it.

**Suggested slides (8–10):**
1. Team, case and the owner's problem (1 sentence)
2. The data: source, rows, date range
3. Data problems found and how you fixed them (the top 5)
4. Cross-check: Excel = SQL = Power BI
5–7. Findings: one finding per slide, with a chart and **one number**
8. Live **dashboard** demo (1–2 minutes)
9. **3 recommendations** (each with its evidence)
10. What the owner should track next month

---

## 9. Grading rubric (100 points)

| Criteria | Points | What we look for |
|---|---|---|
| Problem and plan | 10 | Clear problem statement, good questions, complete Project Charter |
| Data cleaning and quality | 20 | At least 5 kinds of problems found and fixed, complete Cleaning Log, privacy respected |
| Analysis (SQL + Excel) | 20 | Correct queries and PivotTables that answer the questions, cross-check done |
| Dashboard (Power BI) | 20 | One clear page, right chart for each question, good titles and layout, slicers work |
| Recommendations | 15 | Practical, specific and backed by numbers from the data |
| Presentation and teamwork | 15 | Clear for a non-technical owner, every member speaks, answers questions, on time |

**Individual score.** Each member also gets a **peer evaluation** from teammates, and the trainer asks
each member at least one question about their own part. **Everyone must be able to explain every number on their slides.**

---

## 10. Rules

1. **Honesty.** Never change data to get a "better" answer. If the data says something surprising, report it.
2. **Privacy.** No real names, phone numbers or addresses in any file, slide or chat. (RA 10173)
3. **AI tools.** You may use AI tools to help you learn or check your work, but **you** must understand and explain every query, chart and number. The trainer will ask.
4. **Teamwork.** If a member is not doing their part, the Project Lead tells the trainer **by Day 10**, not on Day 12.
5. **Backups.** Save your files in a shared folder every day. "Nawala ang file" is not an excuse.

---

## 11. Frequently asked questions

**Can we change our case after Day 9?** No. Choose carefully today.

**What if our numbers are different from another team's?** Each team has a different case. If your own Excel and SQL numbers do not match, check your cleaning first.

**Do we need Python?** It is **optional (bonus)**. A team that uses Python (e.g. `pandas`) to clean or load the data, and explains it, can earn up to **5 bonus points**.

**What if Power BI will not install on my laptop?** Use a lab PC or work with a teammate. The dashboard file must be built in Power BI Desktop.

**Who do we ask for help?** Ask your trainer during project time. Ask your teammates first. *Turuan ang isa't isa.*
