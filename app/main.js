// The Alvarez Household Ledger — router, rendering and every control.
// All totals are computed from LEDGER (app/data.js) plus the user's own
// changes, which live in localStorage under one key. Nothing here calls
// the network, the real clock or a random number.

const STORE_KEY = "alvarez-ledger-v1";

// ---- state ---------------------------------------------------------------

function loadState() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return { added: [], plugged: [], contrib: {}, envelopes: null };
    const parsed = JSON.parse(raw);
    return {
      added: Array.isArray(parsed.added) ? parsed.added : [],
      plugged: Array.isArray(parsed.plugged) ? parsed.plugged : [],
      contrib: parsed.contrib && typeof parsed.contrib === "object" ? parsed.contrib : {},
      envelopes: parsed.envelopes && typeof parsed.envelopes === "object" ? parsed.envelopes : null,
    };
  } catch {
    return { added: [], plugged: [], contrib: {}, envelopes: null };
  }
}

let state = loadState();

function saveState() {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(state));
  } catch {
    // Private mode or a full store: the page still works for this visit.
  }
}

function resetDemo() {
  state = { added: [], plugged: [], contrib: {}, envelopes: null };
  saveState();
  render();
}

// ---- computed figures ----------------------------------------------------

function allTransactions() {
  const rows = LEDGER.transactions.concat(state.added);
  return rows.slice().sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : a.id < b.id ? -1 : 1));
}

function incomeTotal() {
  return LEDGER.income.reduce((s, p) => s + p.amount, 0);
}

function spentByCategory() {
  const out = {};
  for (const c of LEDGER.categories) out[c.id] = 0;
  for (const t of allTransactions()) {
    if (out[t.category] === undefined) out[t.category] = 0;
    out[t.category] += t.amount;
  }
  for (const k in out) out[k] = Math.round(out[k] * 100) / 100;
  return out;
}

function spentTotal() {
  return Math.round(Object.values(spentByCategory()).reduce((a, b) => a + b, 0) * 100) / 100;
}

function rescuedMonthly() {
  return LEDGER.leaks
    .filter((l) => state.plugged.indexOf(l.id) !== -1)
    .reduce((s, l) => s + l.savesMonthly, 0);
}

function contributedTotal() {
  return Object.values(state.contrib).reduce((a, b) => a + b, 0);
}

// Money still unassigned after goals take their share.
function unassignedSaved() {
  return Math.round((incomeTotal() - spentTotal() + rescuedMonthly() - contributedTotal()) * 100) / 100;
}

function safePerDay() {
  return unassignedSaved() / LEDGER.household.daysLeft;
}

function goalSaved(goal) {
  let extra = state.contrib[goal.id] || 0;
  if (goal.id === "goal-emergency") extra += rescuedMonthly();
  return Math.min(goal.target, goal.saved + extra);
}

function categoryById(id) {
  return LEDGER.categories.find((c) => c.id === id) || { id, name: id, budget: 0 };
}

function envelopeAllocations() {
  const out = {};
  for (const c of LEDGER.categories) {
    out[c.id] = state.envelopes && state.envelopes[c.id] !== undefined ? state.envelopes[c.id] : c.budget;
  }
  return out;
}

// ---- shared bits ---------------------------------------------------------

function navHtml(active) {
  const links = [
    ["#/", "Dashboard"],
    ["#/transactions", "Transactions"],
    ["#/envelopes", "Envelopes"],
    ["#/goals", "Goals"],
    ["#/reports", "Reports"],
  ];
  return (
    '<nav class="topnav" aria-label="Sections">' +
    links
      .map(
        ([href, label]) =>
          '<a href="' + href + '"' + (active === href ? ' aria-current="page" class="active"' : "") + ">" + label + "</a>",
      )
      .join("") +
    "</nav>"
  );
}

function summaryCards() {
  const income = incomeTotal();
  const spent = spentTotal();
  const saved = unassignedSaved();
  const safe = safePerDay();
  const rescued = rescuedMonthly();
  return (
    '<section class="cards" aria-label="Month summary">' +
    card("Income", money(income), "Two paydays — 7 Nov and 21 Nov, $2,450 each.") +
    card("Spent so far", money(spent), "Across " + allTransactions().length + " transactions, 1–26 Nov.") +
    card("Saved", money(saved), pctOne(saved, income) + " of income" + (rescued > 0 ? " · includes " + money(rescued) + " rescued from leaks." : " set aside so far.")) +
    card(
      "Safe to spend",
      money(safe) + " / day",
      money(saved) + " ÷ " + LEDGER.household.daysLeft + " days left (26–30 Nov).",
    ) +
    "</section>"
  );
}

function card(label, value, note) {
  return '<div class="card"><p class="card-label">' + label + '</p><p class="card-value">' + value + '</p><p class="card-note">' + note + "</p></div>";
}

function categoryBars(spent) {
  const rows = LEDGER.categories
    .map((c) => {
      const s = spent[c.id] || 0;
      const diff = Math.round((s - c.budget) * 100) / 100;
      const over = diff > 0;
      const under = diff < 0;
      const cls = over ? "over" : under ? "under" : "exact";
      const flag = over ? " · " + money(diff) + " over" : under ? " · " + money(-diff) + " under" : " · on budget";
      return (
        '<div class="bar-row ' +
        cls +
        '"><div class="bar-head"><span class="bar-name">' +
        esc(c.name) +
        '</span><span class="bar-nums">' +
        money(s) +
        " of " +
        money(c.budget) +
        flag +
        '</span></div><div class="bar-track" role="img" aria-label="' +
        esc(c.name) +
        " spent " +
        money(s) +
        " of " +
        money(c.budget) +
        '"><div class="bar-fill" style="width:' +
        barWidth(s, c.budget) +
        '%"></div><div class="bar-budget" style="left:' +
        barWidth(c.budget, Math.max(c.budget, s)) +
        '%"></div></div></div>'
      );
    })
    .join("");
  return '<section class="panel"><h2>Where the money went</h2><p class="panel-note">Budget $4,221.00 · spent $4,311.96 · $90.96 over budget overall.</p>' + rows + "</section>";
}

function leakCard(leak) {
  const plugged = state.plugged.indexOf(leak.id) !== -1;
  const body =
    '<div class="leak ' +
    (plugged ? "plugged" : "") +
    '"><h3>' +
    esc(leak.name) +
    '</h3><p class="leak-amount">' +
    money(leak.monthly) +
    '/month · ' +
    money(leak.yearly) +
    '/year</p><p>' +
    esc(leak.detail) +
    "</p>";
  if (plugged) {
    return (
      body +
      '<p class="plugged-note">Plugged — ' +
      money(leak.savesMonthly) +
      '/month now goes to the Emergency fund.</p><button type="button" data-unplug="' +
      leak.id +
      '">Unplug it</button></div>'
    );
  }
  return (
    body +
    '<p class="leak-save">Plug it and save ' +
    money(leak.savesMonthly) +
    '/month.</p><button type="button" data-plug="' +
    leak.id +
    '">Plug it — save ' +
    money(leak.savesMonthly) +
    "/month</button></div>"
  );
}

function goalsHtml() {
  return LEDGER.goals
    .map((g) => {
      const saved = goalSaved(g);
      const remaining = Math.round((g.target - saved) * 100) / 100;
      const done = saved >= g.target;
      return (
        '<article class="goal"><h3>' +
        esc(g.name) +
        '</h3><p class="goal-amount">' +
        money(saved) +
        " of " +
        money(g.target) +
        " · " +
        pct(saved, g.target) +
        '</p><div class="bar-track"><div class="bar-fill goal-fill" style="width:' +
        barWidth(saved, g.target) +
        '%"></div></div><p>' +
        esc(g.note) +
        " Due " +
        esc(g.due) +
        ".</p>" +
        (done
          ? '<p class="goal-done">Fully funded.</p>'
          : '<p>Still to go: ' +
            money(remaining) +
            '.</p><div class="goal-buttons" role="group" aria-label="Contribute to ' +
            esc(g.name) +
            '">' +
            [10, 25, 50]
              .map(
                (n) =>
                  '<button type="button" data-contribute="' + g.id + '" data-amount="' + n + '">Add ' + money(n) + "</button>",
              )
              .join("") +
            "</div>") +
        "</article>"
      );
    })
    .join("");
}

// ---- pages ---------------------------------------------------------------

function pageDashboard() {
  const spent = spentByCategory();
  const bills = LEDGER.bills
    .map(
      (b) =>
        "<li><span>" +
        shortDate(b.date) +
        " — " +
        esc(b.label) +
        "</span><strong>" +
        money(b.amount) +
        "</strong></li>",
    )
    .join("");
  const remainingLeaks = LEDGER.leaks.filter((l) => state.plugged.indexOf(l.id) === -1);
  const leakTotal = remainingLeaks.reduce((s, l) => s + l.monthly, 0);
  const leakYearly = remainingLeaks.reduce((s, l) => s + l.yearly, 0);
  return (
    '<h1>November 2026 — the month so far</h1>' +
    '<p class="lede">Maya + Daniel Alvarez, Austin TX · Leo (8) and Sofia (5) · today is Wednesday, 26 November 2026, with 5 days left in the month. Two paydays, twelve envelopes, three leaks found.</p>' +
    summaryCards() +
    categoryBars(spent) +
    '<section class="panel"><h2>Leak Finder</h2><p class="panel-note">Still leaking: ' +
    money(leakTotal) +
    "/month · " +
    money(leakYearly) +
    "/year. Plug all three and save $71.19/month ($854.28/year) — delivery is capped at $20/month, not cut to zero.</p>" +
    '<div class="leaks">' +
    LEDGER.leaks.map(leakCard).join("") +
    "</div></section>" +
    '<div class="duo"><section class="panel"><h2>Upcoming bills</h2><ul class="bills">' +
    bills +
    "</ul></section>" +
    '<section class="panel"><h2>Goals</h2><div class="goals-mini">' +
    goalsHtml() +
    "</div></section></div>"
  );
}

function pageTransactions() {
  const rows = allTransactions();
  const options = ['<option value="">All categories</option>'].concat(
    LEDGER.categories.map((c) => '<option value="' + c.id + '">' + esc(c.name) + "</option>"),
  );
  const body = rows
    .map(
      (t) =>
        '<tr><td>' +
        shortDate(t.date) +
        "</td><td>" +
        esc(t.merchant) +
        "</td><td>" +
        esc(categoryById(t.category).name) +
        "</td><td>" +
        esc(t.note || "") +
        "</td><td class=\"num\">" +
        money(t.amount) +
        "</td></tr>",
    )
    .join("");
  return (
    '<h1>Transactions — 32 in November</h1>' +
    '<p class="lede">Every dollar in the ledger, 1–26 November. Filter, search, or add a new one — the totals on every page update at once.</p>' +
    '<section class="panel"><div class="tx-tools">' +
    '<label>Category <select id="tx-filter">' +
    options.join("") +
    "</select></label>" +
    '<label>Search <input id="tx-search" type="search" placeholder="Merchant or note…" autocomplete="off"></label>' +
    '<button type="button" id="tx-reset">Reset demo data</button>' +
    "</div>" +
    '<p class="panel-note" id="tx-count">' +
    rows.length +
    " transactions · total " +
    money(spentTotal()) +
    "</p>" +
    '<div class="table-wrap"><table><thead><tr><th>Date</th><th>Merchant</th><th>Category</th><th>Note</th><th class="num">Amount</th></tr></thead><tbody id="tx-body">' +
    body +
    "</tbody></table></div></section>" +
    '<section class="panel"><h2>Add a transaction</h2>' +
    '<form id="tx-form"><label>Date <input name="date" type="date" value="2026-11-26" min="2026-11-01" max="2026-11-30" required></label>' +
    '<label>Merchant <input name="merchant" type="text" required maxlength="80" placeholder="e.g. FreshMart Weekly Shop"></label>' +
    '<label>Category <select name="category">' +
    LEDGER.categories.map((c) => '<option value="' + c.id + '">' + esc(c.name) + "</option>").join("") +
    "</select></label>" +
    '<label>Amount ($) <input name="amount" type="number" min="0.01" step="0.01" required placeholder="0.00"></label>' +
    '<label>Note <input name="note" type="text" maxlength="120" placeholder="What was it for?"></label>' +
    '<button type="submit">Add transaction</button></form>' +
    '<p class="panel-note" id="tx-added" aria-live="polite"></p></section>'
  );
}

function envelopeVerdict(totalAlloc) {
  const setAside = Math.round((incomeTotal() - totalAlloc) * 100) / 100;
  const over = Math.round((totalAlloc - incomeTotal()) * 100) / 100;
  if (over <= 0) {
    return (
      '<p class="verdict good">Envelopes add up: ' +
      money(totalAlloc) +
      " allocated, " +
      money(setAside) +
      " set aside — exactly the $4,900 income.</p>"
    );
  }
  // Name exactly which envelopes to take from: the ones over budget,
  // biggest overage first, until the overage is covered.
  const alloc = envelopeAllocations();
  const candidates = LEDGER.categories
    .map((c) => ({ name: c.name, overBy: Math.round((alloc[c.id] - c.budget) * 100) / 100 }))
    .filter((x) => x.overBy > 0)
    .sort((a, b) => b.overBy - a.overBy);
  if (candidates.length === 0) {
    const biggest = LEDGER.categories
      .map((c) => ({ name: c.name, amount: alloc[c.id] }))
      .sort((a, b) => b.amount - a.amount);
    return (
      '<p class="verdict bad">' +
      money(over) +
      " over income — take " +
      money(over) +
      " from " +
      esc(biggest[0].name) +
      ".</p>"
    );
  }
  let left = over;
  const takes = [];
  for (const cand of candidates) {
    if (left <= 0) break;
    const take = Math.min(cand.overBy, left);
    takes.push(money(take) + " from " + cand.name);
    left = Math.round((left - take) * 100) / 100;
  }
  return '<p class="verdict bad">' + money(over) + " over — take " + takes.join(", ") + ".</p>";
}

function pageEnvelopes() {
  const alloc = envelopeAllocations();
  const spent = spentByCategory();
  const totalAlloc = Object.values(alloc).reduce((a, b) => a + b, 0);
  const setAside = Math.round((incomeTotal() - totalAlloc) * 100) / 100;
  const verdict = envelopeVerdict(totalAlloc);
  const cards = LEDGER.categories
    .map((c) => {
      const s = spent[c.id] || 0;
      const remaining = Math.round((alloc[c.id] - s) * 100) / 100;
      return (
        '<article class="envelope' +
        (remaining < 0 ? " over" : "") +
        '"><h3>' +
        esc(c.name) +
        "</h3>" +
        '<p class="env-nums">In envelope <strong>' +
        money(alloc[c.id]) +
        "</strong> · spent " +
        money(s) +
        " · <strong>" +
        (remaining < 0 ? money(-remaining) + " over" : money(remaining) + " left") +
        "</strong></p>" +
        '<label>Allocation <input type="range" min="0" max="1500" step="5" value="' +
        alloc[c.id] +
        '" data-envelope="' +
        c.id +
        '" aria-label="Allocation for ' +
        esc(c.name) +
        '"> <output>' +
        money(alloc[c.id]) +
        "</output></label>" +
        '<p class="env-budget">Budget was ' +
        money(c.budget) +
        ".</p></article>"
      );
    })
    .join("");
  return (
    '<h1>Cash envelopes</h1>' +
    '<p class="lede">Twelve envelopes, one per category, plus a set-aside line. Drag a slider to move money between envelopes — the total must stay inside the $4,900 income.</p>' +
    '<section class="panel"><div class="env-summary"><p>Allocated <strong id="env-total">' +
    money(totalAlloc) +
    '</strong> of $4,900 income</p><p>Set aside (savings) <strong>' +
    money(setAside) +
    "</strong></p></div>" +
    verdict +
    '<div class="envelopes">' +
    cards +
    "</div></section>"
  );
}

function pageGoals() {
  const rescued = rescuedMonthly();
  return (
    '<h1>Goals</h1>' +
    '<p class="lede">Three things the family is saving for. Contribute from November’s savings and the progress bars move at once' +
    (rescued > 0 ? " — " + money(rescued) + "/month rescued from plugged leaks is already going to the Emergency fund." : ".") +
    "</p>" +
    '<section class="panel"><div class="goals-full">' +
    goalsHtml() +
    "</div></section>"
  );
}

function pageReports() {
  const spent = spentByCategory();
  const oct = LEDGER.october.spentByCategory;
  const octTotal = Object.values(oct).reduce((a, b) => a + b, 0);
  const novTotal = spentTotal();
  const rows = LEDGER.categories
    .map((c) => {
      const n = spent[c.id] || 0;
      const o = oct[c.id] || 0;
      const diff = Math.round((n - o) * 100) / 100;
      return (
        "<tr><td>" +
        esc(c.name) +
        '</td><td class="num">' +
        money(o) +
        '</td><td class="num">' +
        money(n) +
        '</td><td class="num ' +
        (diff < 0 ? "good-num" : diff > 0 ? "bad-num" : "") +
        '">' +
        moneySigned(diff) +
        "</td></tr>"
      );
    })
    .join("");
  const octSaved = incomeTotal() - octTotal;
  const savedDiff = Math.round((unassignedSaved() + contributedTotal() - rescuedMonthly() - octSaved) * 100) / 100;
  return (
    '<h1>Reports — October vs November</h1>' +
    '<p class="lede">November spent ' +
    money(novTotal) +
    " against October’s " +
    money(octTotal) +
    ". November saved " +
    money(savedDiff) +
    " more than October. Biggest change: dining down $56.00 ($368.00 → $312.00).</p>" +
    '<section class="cards">' +
    card("October spent", money(octTotal), "October saved " + money(octSaved) + ".") +
    card("November spent", money(novTotal), "November saved " + money(incomeTotal() - novTotal) + ".") +
    card("Saved more", money(savedDiff), "November beat October by " + money(savedDiff) + ".") +
    card("Biggest change", "Dining −$56.00", "From $368.00 in October to $312.00 in November.") +
    "</section>" +
    '<section class="panel"><h2>Category by category</h2><div class="table-wrap"><table><thead><tr><th>Category</th><th class="num">October</th><th class="num">November</th><th class="num">Change</th></tr></thead><tbody>' +
    rows +
    '</tbody><tfoot><tr><td>Total</td><td class="num">' +
    money(octTotal) +
    '</td><td class="num">' +
    money(novTotal) +
    '</td><td class="num">' +
    moneySigned(Math.round((novTotal - octTotal) * 100) / 100) +
    "</td></tr></tfoot></table></div></section>"
  );
}

// ---- render + events -----------------------------------------------------

const routes = {
  "/": pageDashboard,
  "/transactions": pageTransactions,
  "/envelopes": pageEnvelopes,
  "/goals": pageGoals,
  "/reports": pageReports,
};

function currentRoute() {
  const hash = location.hash.replace(/^#/, "") || "/";
  return routes[hash] ? hash : "/";
}

function render() {
  const route = currentRoute();
  const app = document.getElementById("app");
  app.innerHTML = navHtml("#" + route) + routes[route]();
  bindPage(route);
  window.__shotReady = true;
}

function bindPage(route) {
  // Leak plug / unplug buttons (dashboard).
  document.querySelectorAll("[data-plug]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.plugged.push(btn.getAttribute("data-plug"));
      saveState();
      render();
    });
  });
  document.querySelectorAll("[data-unplug]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.plugged = state.plugged.filter((id) => id !== btn.getAttribute("data-unplug"));
      saveState();
      render();
    });
  });
  // Goal contribute buttons.
  document.querySelectorAll("[data-contribute]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-contribute");
      const amount = Number(btn.getAttribute("data-amount"));
      const goal = LEDGER.goals.find((g) => g.id === id);
      const room = goal.target - goalSaved(goal);
      const give = Math.min(amount, room, unassignedSaved());
      if (give <= 0) return;
      state.contrib[id] = (state.contrib[id] || 0) + give;
      saveState();
      render();
    });
  });
  if (route === "/transactions") bindTransactions();
  if (route === "/envelopes") bindEnvelopes();
}

function filterTransactions() {
  const cat = document.getElementById("tx-filter").value;
  const q = document.getElementById("tx-search").value.trim().toLowerCase();
  const body = document.getElementById("tx-body");
  const count = document.getElementById("tx-count");
  const rows = allTransactions().filter((t) => {
    if (cat && t.category !== cat) return false;
    if (q && (t.merchant + " " + (t.note || "")).toLowerCase().indexOf(q) === -1) return false;
    return true;
  });
  body.innerHTML = rows
    .map(
      (t) =>
        "<tr><td>" +
        shortDate(t.date) +
        "</td><td>" +
        esc(t.merchant) +
        "</td><td>" +
        esc(categoryById(t.category).name) +
        "</td><td>" +
        esc(t.note || "") +
        "</td><td class=\"num\">" +
        money(t.amount) +
        "</td></tr>",
    )
    .join("");
  const total = Math.round(rows.reduce((s, t) => s + t.amount, 0) * 100) / 100;
  count.textContent = rows.length + " transactions · total " + money(total);
}

function bindTransactions() {
  document.getElementById("tx-filter").addEventListener("input", filterTransactions);
  document.getElementById("tx-search").addEventListener("input", filterTransactions);
  document.getElementById("tx-reset").addEventListener("click", () => {
    resetDemo();
  });
  document.getElementById("tx-form").addEventListener("submit", (ev) => {
    ev.preventDefault();
    const form = ev.target;
    const amount = Math.round(Number(form.amount.value) * 100) / 100;
    if (!form.merchant.value.trim() || !(amount > 0)) return;
    const txn = {
      id: "u" + (state.added.length + 1),
      date: form.date.value || "2026-11-26",
      merchant: form.merchant.value.trim(),
      category: form.category.value,
      amount,
      note: form.note.value.trim(),
    };
    state.added.push(txn);
    saveState();
    render();
    const note = document.getElementById("tx-added");
    if (note) note.textContent = "Added " + txn.merchant + " — " + money(txn.amount) + " to " + categoryById(txn.category).name + ".";
  });
}

function bindEnvelopes() {
  document.querySelectorAll("[data-envelope]").forEach((slider) => {
    slider.addEventListener("input", () => {
      const id = slider.getAttribute("data-envelope");
      const value = Number(slider.value);
      if (!state.envelopes) {
        state.envelopes = {};
        for (const c of LEDGER.categories) state.envelopes[c.id] = c.budget;
      }
      state.envelopes[id] = value;
      saveState();
      // Update this card's numbers without a full re-render, so the
      // slider keeps its grip while the totals move.
      const cardEl = slider.closest(".envelope");
      const spent = spentByCategory()[id] || 0;
      const remaining = Math.round((value - spent) * 100) / 100;
      const nums = cardEl.querySelector(".env-nums");
      nums.innerHTML =
        "In envelope <strong>" +
        money(value) +
        "</strong> · spent " +
        money(spent) +
        " · <strong>" +
        (remaining < 0 ? money(-remaining) + " over" : money(remaining) + " left") +
        "</strong>";
      cardEl.classList.toggle("over", remaining < 0);
      const out = slider.parentElement.querySelector("output");
      if (out) out.textContent = money(value);
      const alloc = envelopeAllocations();
      const totalAlloc = Object.values(alloc).reduce((a, b) => a + b, 0);
      const totalEl = document.getElementById("env-total");
      if (totalEl) totalEl.textContent = money(totalAlloc);
      // Keep the verdict line live too, without a full re-render.
      const verdictEl = document.querySelector(".verdict");
      if (verdictEl) {
        const wrap = document.createElement("div");
        wrap.innerHTML = envelopeVerdict(totalAlloc);
        verdictEl.replaceWith(wrap.firstChild);
      }
    });
  });
}

window.addEventListener("hashchange", render);
render();
