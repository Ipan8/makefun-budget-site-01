// The Alvarez Household Ledger — the single source of truth.
// Every figure on every page is computed from the lists below, never
// typed twice. "Today" is fixed at 26 November 2026 so the numbers
// never drift with the real clock. All amounts are US dollars.

const LEDGER = {
  household: {
    name: "The Alvarez Household Ledger",
    family: "Maya + Daniel Alvarez, Leo (8) and Sofia (5)",
    place: "Austin, Texas",
    month: "November 2026",
    todayLabel: "Wednesday, 26 November 2026",
    daysLeft: 5,
    daysInMonth: 30,
  },

  // Two paydays frame the month: 7 Nov and 21 Nov.
  income: [
    { id: "pay-1", date: "2026-11-07", label: "Payday — Daniel", amount: 2450 },
    { id: "pay-2", date: "2026-11-21", label: "Payday — Maya", amount: 2450 },
  ],

  // budget is the plan, spent is the sum of the transactions below.
  categories: [
    { id: "rent", name: "Rent", budget: 1450 },
    { id: "groceries", name: "Groceries", budget: 600 },
    { id: "dining", name: "Dining & delivery", budget: 250 },
    { id: "transport", name: "Transport", budget: 200 },
    { id: "utilities", name: "Utilities", budget: 220 },
    { id: "phones", name: "Phones", budget: 110 },
    { id: "kids", name: "Kids", budget: 220 },
    { id: "fun", name: "Fun", budget: 100 },
    { id: "health", name: "Health", budget: 80 },
    { id: "home", name: "Home & subscriptions", budget: 280 },
    { id: "car", name: "Car payment", budget: 389 },
    { id: "childcare", name: "Childcare", budget: 322 },
  ],

  // 32 transactions, 1–26 Nov. Each category's rows add up exactly
  // to that category's spent total (checked by a scratch script).
  transactions: [
    { id: "t01", date: "2026-11-01", merchant: "Maple Court Rent", category: "rent", amount: 1450, note: "November rent" },
    { id: "t02", date: "2026-11-01", merchant: "Auto Loan Payment", category: "car", amount: 389, note: "Monthly car payment" },
    { id: "t03", date: "2026-11-02", merchant: "Little Sprouts Childcare", category: "childcare", amount: 322, note: "November childcare" },
    { id: "t04", date: "2026-11-02", merchant: "FreshMart Weekly Shop", category: "groceries", amount: 98.40, note: "Weekly groceries" },
    { id: "t05", date: "2026-11-03", merchant: "Fuel Stop", category: "transport", amount: 45, note: "Petrol" },
    { id: "t06", date: "2026-11-03", merchant: "StreamHub", category: "home", amount: 14.99, note: "Monthly streaming" },
    { id: "t07", date: "2026-11-04", merchant: "Leo Soccer Gear", category: "kids", amount: 85, note: "Cleats and shin guards" },
    { id: "t08", date: "2026-11-05", merchant: "City Power Electric", category: "utilities", amount: 132, note: "October usage billed" },
    { id: "t09", date: "2026-11-06", merchant: "FreshMart Weekly Shop", category: "groceries", amount: 112.75, note: "Weekly groceries" },
    { id: "t10", date: "2026-11-06", merchant: "TuneWave", category: "home", amount: 9.99, note: "Monthly music" },
    { id: "t11", date: "2026-11-07", merchant: "Family Movie Night", category: "fun", amount: 42, note: "Cinema tickets" },
    { id: "t12", date: "2026-11-08", merchant: "Corner Diner Family Dinner", category: "dining", amount: 143.50, note: "Dinner out, four of us" },
    { id: "t13", date: "2026-11-09", merchant: "Fuel Stop", category: "transport", amount: 52, note: "Petrol" },
    { id: "t14", date: "2026-11-09", merchant: "Home Goods Run", category: "home", amount: 234, note: "Sheets, towels, light bulbs" },
    { id: "t15", date: "2026-11-10", merchant: "Corner Market Top-Up", category: "groceries", amount: 87.20, note: "Midweek top-up" },
    { id: "t16", date: "2026-11-10", merchant: "CloudDrive", category: "home", amount: 2.99, note: "Monthly cloud storage" },
    { id: "t17", date: "2026-11-11", merchant: "Sofia Art Supplies", category: "kids", amount: 75, note: "Paints and paper" },
    { id: "t18", date: "2026-11-12", merchant: "Home Internet", category: "utilities", amount: 65, note: "Monthly broadband" },
    { id: "t19", date: "2026-11-13", merchant: "Pharmacy Refill", category: "health", amount: 38, note: "Prescription refill" },
    { id: "t20", date: "2026-11-14", merchant: "FreshMart Weekly Shop", category: "groceries", amount: 104.55, note: "Weekly groceries" },
    { id: "t21", date: "2026-11-14", merchant: "NewsDigest", category: "home", amount: 12.99, note: "Monthly news" },
    { id: "t22", date: "2026-11-15", merchant: "Pizza Night Delivery", category: "dining", amount: 168.50, note: "Pizza and delivery fees" },
    { id: "t23", date: "2026-11-16", merchant: "FitApp", category: "home", amount: 29, note: "Monthly gym app" },
    { id: "t24", date: "2026-11-17", merchant: "Fuel Stop", category: "transport", amount: 38.50, note: "Petrol" },
    { id: "t25", date: "2026-11-18", merchant: "Mobile Plan (2 lines)", category: "phones", amount: 110, note: "Monthly phone plans" },
    { id: "t26", date: "2026-11-19", merchant: "FreshMart Weekly Shop", category: "groceries", amount: 96.10, note: "Weekly groceries" },
    { id: "t27", date: "2026-11-19", merchant: "KidsLearn", category: "home", amount: 19, note: "Monthly learning app" },
    { id: "t28", date: "2026-11-20", merchant: "Kids School Lunch Fees", category: "kids", amount: 80, note: "School lunches" },
    { id: "t29", date: "2026-11-21", merchant: "Board Game Night Snacks", category: "fun", amount: 53, note: "Games and snacks" },
    { id: "t30", date: "2026-11-22", merchant: "Rideshare to Airport", category: "transport", amount: 52.50, note: "Airport run" },
    { id: "t31", date: "2026-11-23", merchant: "Corner Market Top-Up", category: "groceries", amount: 113, note: "Thanksgiving pantry shop" },
    { id: "t32", date: "2026-11-24", merchant: "Dental Checkup Copay", category: "health", amount: 36, note: "Leo dental checkup" },
  ],

  // Money leaking out every month, with what plugging each one saves.
  // Delivery is capped at $20 a month, not zeroed — the family still
  // orders in sometimes, so plugging it saves $27.20, not the full $47.20.
  leaks: [
    { id: "leak-stream", name: "StreamHub", monthly: 14.99, yearly: 179.88, detail: "Last watched 12 September — nobody has opened it in 10 weeks.", savesMonthly: 14.99 },
    { id: "leak-delivery", name: "Delivery fees & tips", monthly: 47.20, yearly: 566.40, detail: "$47.20 paid in November on fees and tips alone, on top of the food.", savesMonthly: 27.20 },
    { id: "leak-gym", name: "FitApp gym", monthly: 29, yearly: 348, detail: "0 visits in November. The app charges whether anyone goes or not.", savesMonthly: 29 },
  ],

  goals: [
    { id: "goal-emergency", name: "Emergency fund", target: 1000, saved: 730, due: "20 December 2026", note: "Three months of breathing room, one deposit at a time." },
    { id: "goal-insurance", name: "Car insurance", target: 612, saved: 410, due: "15 December 2026", note: "The renewal bill lands 15 December — no surprises." },
    { id: "goal-birthday", name: "Sofia's birthday", target: 150, saved: 60, due: "12 December 2026", note: "Sofia turns six. Cake, candles and one very wanted present." },
  ],

  bills: [
    { date: "2026-12-01", label: "Car payment", amount: 389 },
    { date: "2026-12-03", label: "StreamHub", amount: 14.99 },
    { date: "2026-12-05", label: "Internet", amount: 65 },
    { date: "2026-12-12", label: "Phones", amount: 110 },
    { date: "2026-12-15", label: "Car insurance", amount: 612 },
  ],

  // October, for the reports page. Its rows sum to $4,428.00.
  october: {
    label: "October 2026",
    spentByCategory: {
      rent: 1450, groceries: 589, dining: 368, transport: 205, utilities: 214,
      phones: 110, kids: 198, fun: 122, health: 88, home: 296, car: 389, childcare: 399,
    },
  },

  // Cash envelopes: allocation starts at the budget for each category.
  setAsideLabel: "Set aside (savings)",
};
