// Small formatting helpers for the ledger: money, dates and percents.
// Everything here is pure — no clock, no network, no randomness.
// Amounts are rounded to whole cents before they are printed.

function money(n) {
  const cents = Math.round(n * 100);
  const sign = cents < 0 ? "-" : "";
  const abs = Math.abs(cents);
  const dollars = Math.floor(abs / 100);
  const rem = abs % 100;
  return sign + "$" + dollars.toLocaleString("en-US") + "." + String(rem).padStart(2, "0");
}

function moneySigned(n) {
  if (n > 0) return "+" + money(n);
  if (n < 0) return "-" + money(-n);
  return "$0.00";
}

function pct(part, whole) {
  if (!whole) return "0%";
  return Math.round((part / whole) * 100) + "%";
}

function pctOne(part, whole) {
  if (!whole) return "0.0%";
  return ((part / whole) * 100).toFixed(1) + "%";
}

// "2026-11-07" -> "7 Nov"
function shortDate(iso) {
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const parts = iso.split("-");
  return Number(parts[2]) + " " + months[Number(parts[1]) - 1];
}

// "2026-11-07" -> "Fri 7 Nov" — 7 Nov 2026 really is a Friday.
function weekdayDate(iso) {
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const parts = iso.split("-").map(Number);
  const d = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
  return days[d.getUTCDay()] + " " + shortDate(iso);
}

function esc(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function barWidth(part, whole) {
  if (!whole || part <= 0) return 0;
  return Math.min(100, (part / whole) * 100);
}
