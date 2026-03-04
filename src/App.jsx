import { useEffect, useMemo, useRef, useState, useCallback } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  ReferenceLine,
} from "recharts";
import { Target, CalendarDays, TrendingDown, Wallet, Plus, Trash2, ChevronDown, ChevronUp, Info, Menu, X, User, Settings, LogIn } from "lucide-react";

/* =========================
   Helpers
========================= */
const fmt = (n) =>
  new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" }).format(
    Number.isFinite(n) ? n : 0
  );

const clamp0 = (x) => Math.max(0, x);
const eps = 0.005;

function deepCopyCards(cards) {
  return cards.map((c) => ({ name: c.name, balance: c.balance, apr: c.apr, min: c.min }));
}
function sum(arr, fn = (x) => x) {
  return arr.reduce((a, x) => a + fn(x), 0);
}
function sortByHighestAprWithBalance(cards) {
  return [...cards].sort((a, b) => b.apr - a.apr || b.balance - a.balance);
}
function activeCards(cards) {
  return cards.filter((c) => c.balance > eps);
}

/* =========================
   Simulation core
========================= */
function simulate(cards, monthlyBudget, maxMonths, strategy, targetName) {
  let month = 0;
  let totalInterest = 0;
  const planRows = [];

  while (month < maxMonths && sum(cards, (c) => c.balance) > eps) {
    month += 1;

    for (const c of cards) {
      if (c.balance > eps) {
        const monthlyRate = (c.apr / 100) / 12;
        const interest = c.balance * monthlyRate;
        c.balance += interest;
        totalInterest += interest;
      }
    }

    const active = activeCards(cards);
    const minsDue = sum(active, (c) => Math.min(c.min, c.balance));

    let feasible = true;
    let available = monthlyBudget;

    const payments = new Map(cards.map((c) => [c.name, 0]));

    if (available + eps < minsDue) {
      feasible = false;
      const weights = active.map((c) => ({ c, w: Math.min(c.min, c.balance) }));
      const wsum = sum(weights, (x) => x.w) || 1;
      for (const { c, w } of weights) payments.set(c.name, available * (w / wsum));
      available = 0;
    } else {
      for (const c of active) {
        const payMin = Math.min(c.min, c.balance);
        payments.set(c.name, (payments.get(c.name) || 0) + payMin);
        available -= payMin;
      }

      if (strategy === "targetedExtra" && available > eps) {
        const byApr = sortByHighestAprWithBalance(cards).filter((c) => c.balance > eps);
        const target = byApr.find((c) => c.name === targetName);
        const rest = byApr.filter((c) => c.name !== targetName);
        const targetOrder = [];
        if (target) targetOrder.push(target);
        targetOrder.push(...rest);

        for (const t of targetOrder) {
          if (available <= eps) break;
          const already = payments.get(t.name) || 0;
          const remaining = clamp0(t.balance - already);
          if (remaining <= eps) continue;
          const extraPay = Math.min(available, remaining);
          payments.set(t.name, already + extraPay);
          available -= extraPay;
        }
      }
    }

    for (const c of cards) {
      const pay = payments.get(c.name) || 0;
      c.balance = clamp0(c.balance - pay);
    }

    const perCard = {};
    for (const c of cards) perCard[c.name] = payments.get(c.name) || 0;

    planRows.push({
      month,
      feasible,
      totalPaid: monthlyBudget - available,
      totalBalance: sum(cards, (c) => c.balance),
      interestToDate: totalInterest,
      perCard,
    });

    if (sum(cards, (c) => c.balance) <= eps) break;
  }

  return {
    months: month,
    totalInterest,
    endingBalance: sum(cards, (c) => c.balance),
    planRows,
  };
}

/* =========================
   Auto-budget helper
========================= */
function requiredBudgetForPayoffMonths(originalCards, payoffMonths, strategy, targetName) {
  const cardsBase = deepCopyCards(originalCards);
  const minsSum = sum(cardsBase, (c) => c.min);
  let lo = minsSum;
  let hi = Math.max(minsSum, 50);
  const maxExpand = 40;
  let expands = 0;

  const paidOffWithin = (budget) => {
    const sim = simulate(deepCopyCards(cardsBase), budget, payoffMonths, strategy, targetName);
    return sim.endingBalance <= 0.01;
  };

  if (paidOffWithin(lo)) return lo;

  while (!paidOffWithin(hi) && expands < maxExpand) {
    hi *= 1.6;
    expands += 1;
    if (hi > 1_000_000) break;
  }

  if (!paidOffWithin(hi)) return hi;

  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    if (paidOffWithin(mid)) hi = mid;
    else lo = mid;
  }
  return hi;
}

function addMonthsToToday(months) {
  const d = new Date();
  const out = new Date(d);
  out.setMonth(out.getMonth() + Math.max(0, Math.round(months)));
  return out.toLocaleDateString(undefined, { year: "numeric", month: "short" });
}

function previewRows(rows) {
  if (!rows || rows.length === 0) return [];
  if (rows.length <= 6) return rows;
  return [...rows.slice(0, 3), { __mid: true }, ...rows.slice(-3)];
}

/* =========================
   UI Components
========================= */
function StatusPill({ ok, children }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold tracking-wide uppercase ${
      ok ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
         : "bg-amber-500/20 text-amber-400 border border-amber-500/30"
    }`}>
      <span className={`w-1.5 h-1.5 rounded-full ${ok ? "bg-emerald-400" : "bg-amber-400"} animate-pulse`} />
      {children}
    </span>
  );
}

function StatCard({ icon, label, value, sub, tone = "neutral", className = "" }) {
  const accent = {
    good: "border-emerald-500/30 bg-emerald-500/5",
    warn: "border-amber-500/30 bg-amber-500/5",
    info: "border-cyan-500/30 bg-cyan-500/5",
    neutral: "border-white/10 bg-white/3",
  }[tone];

  const valueColor = {
    good: "text-emerald-400",
    warn: "text-amber-400",
    info: "text-cyan-400",
    neutral: "text-white",
  }[tone];

  return (
    <div className={`rounded-2xl border p-5 transition-all duration-300 hover:bg-white/5 ${accent} ${className}`}>
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-slate-500 mb-3">
        {icon}
        <span>{label}</span>
      </div>
      <div className={`text-2xl font-black font-mono tabular-nums leading-none ${valueColor}`}>{value}</div>
      {sub && <div className="text-xs text-slate-500 mt-2 font-mono">{sub}</div>}
    </div>
  );
}

function InputField({ label, children, error }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-xs font-bold uppercase tracking-widest text-slate-500">{label}</label>
      {children}
      {error && <span className="text-xs text-rose-400 font-medium">{error}</span>}
    </div>
  );
}

const inputCls = "w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-white text-sm placeholder-slate-600 focus:outline-none focus:border-cyan-500/50 focus:bg-white/8 transition-all";

function SectionHeader({ title, subtitle }) {
  return (
    <div className="mb-6">
      <h2 className="text-lg font-black uppercase tracking-widest text-white">{title}</h2>
      {subtitle && <p className="text-xs text-slate-500 mt-1 tracking-wide">{subtitle}</p>}
    </div>
  );
}

function Tooltip2({ content, children }) {
  const [show, setShow] = useState(false);
  return (
    <span className="relative inline-flex" onMouseEnter={() => setShow(true)} onMouseLeave={() => setShow(false)}>
      {children}
      {show && (
        <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-56 rounded-xl border border-white/10 bg-slate-800 px-3 py-2 text-xs text-slate-300 shadow-2xl z-50 leading-relaxed">
          {content}
        </span>
      )}
    </span>
  );
}

/* =========================
   Custom Chart Tooltip
========================= */
function ChartTooltipContent({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-white/10 bg-slate-900/95 px-4 py-3 shadow-2xl backdrop-blur-sm">
      <div className="text-xs text-slate-400 font-mono mb-1">Month {label}</div>
      <div className="text-base font-black font-mono text-cyan-400">{fmt(payload[0]?.value)}</div>
    </div>
  );
}

/* =========================
   Empty State
========================= */
function EmptyState({ onLoadSample }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="w-16 h-16 rounded-2xl border border-white/10 bg-white/5 flex items-center justify-center text-3xl mb-4">
        💳
      </div>
      <div className="text-base font-bold text-white mb-1">No cards added yet</div>
      <div className="text-xs text-slate-500 max-w-xs leading-relaxed mb-5">
        Add your credit cards to start simulating your payoff strategy and see how much you can save.
      </div>
      <button onClick={onLoadSample} className="rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-5 py-2.5 text-xs font-bold uppercase tracking-widest text-cyan-400 hover:bg-cyan-500/20 transition-all">
        Load Sample Data
      </button>
    </div>
  );
}

/* =========================
   App
========================= */
export default function App() {
  const [budget, setBudget] = useState(600);
  const [budgetInput, setBudgetInput] = useState("600"); // separate string for input
  const [payoffMonths, setPayoffMonths] = useState("");
  const [maxMonths, setMaxMonths] = useState(120);

  const [cards, setCards] = useState([]);
  const [targetCard, setTargetCard] = useState("");

  // Add-card form
  const [cardName, setCardName] = useState("Card A");
  const [cardBalance, setCardBalance] = useState("5000");
  const [cardApr, setCardApr] = useState("27.99");
  const [cardMin, setCardMin] = useState("150");
  const [cardErrors, setCardErrors] = useState({});

  const [simA, setSimA] = useState(null);
  const [simB, setSimB] = useState(null);
  const [activeScenario, setActiveScenario] = useState("B");
  const [showFullLedger, setShowFullLedger] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [autoBudgetSuggestion, setAutoBudgetSuggestion] = useState(null);
  const [showLoginPage, setShowLoginPage] = useState(false);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [user, setUser] = useState(null);

  const debounceRef = useRef(null);

  const currentYear = new Date().getFullYear();
  // copyright notice fixed wording and spelling
  const copyrightText = "DevMonk LLC © 2026";

  const cardNames = useMemo(() => cards.map((c) => c.name), [cards]);
  const minSum = useMemo(() => sum(cards, (c) => c.min), [cards]);
  const budgetCoversMins = budget + 0.01 >= minSum;
  const totalDebt = useMemo(() => sum(cards, (c) => c.balance), [cards]);

  // Keep target valid
  useEffect(() => {
    if (cards.length === 0) { setTargetCard(""); return; }
    if (!targetCard || !cards.some((c) => c.name === targetCard)) {
      setTargetCard(cards[0].name);
    }
  }, [cards, targetCard]);

  // Auto-budget SUGGESTION only (doesn't overwrite user input)
  const autoBudgetInfo = useMemo(() => {
    if (!payoffMonths || cards.length === 0 || !targetCard) return null;
    const months = Number(payoffMonths);
    const req = requiredBudgetForPayoffMonths(cards, months, "targetedExtra", targetCard);
    const simCheck = simulate(deepCopyCards(cards), req, months, "targetedExtra", targetCard);
    const hit = simCheck.endingBalance <= 0.01;
    return { months, req, hit };
  }, [payoffMonths, cards, targetCard]);

  // Debounced simulation
  const runComparison = useCallback(() => {
    if (cards.length === 0) { setSimA(null); setSimB(null); return; }
    const a = simulate(deepCopyCards(cards), budget, maxMonths, "minOnly", "");
    const b = simulate(deepCopyCards(cards), budget, maxMonths, "targetedExtra", targetCard);
    setSimA(a);
    setSimB(b);
  }, [cards, budget, maxMonths, targetCard]);

  useEffect(() => {
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(runComparison, 250);
    return () => clearTimeout(debounceRef.current);
  }, [runComparison]);

  function applyAutoBudget() {
    if (!autoBudgetInfo) return;
    const rounded = Math.ceil(autoBudgetInfo.req * 100) / 100;
    setBudget(rounded);
    setBudgetInput(rounded.toFixed(2));
  }

  function validateAndAddCard() {
    const errors = {};
    const name = cardName.trim();
    if (!name) errors.name = "Required";
    else if (cards.some((c) => c.name === name)) errors.name = "Name already exists";

    const b = Number(cardBalance);
    const a = Number(cardApr);
    const m = Number(cardMin);
    if (isNaN(b) || b < 0) errors.balance = "Must be ≥ 0";
    if (isNaN(a) || a < 0) errors.apr = "Must be ≥ 0";
    if (isNaN(m) || m < 0) errors.min = "Must be ≥ 0";

    setCardErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setCards((prev) => [...prev, { name, balance: b, apr: a, min: m }]);
    setCardName(`Card ${String.fromCharCode(65 + cards.length + 1)}`);
  }

  function loadSample() {
    setCards([
      { name: "Chase", balance: 5200, apr: 28.99, min: 160 },
      { name: "AmEx", balance: 3100, apr: 21.49, min: 110 },
      { name: "Citi", balance: 950, apr: 18.99, min: 40 },
    ]);
    setBudget(600);
    setBudgetInput("600");
    setTargetCard("Chase");
    setActiveScenario("B");
  }

  function clearCards() {
    setCards([]);
    setSimA(null);
    setSimB(null);
    setShowFullLedger(false);
  }

  const comparison = useMemo(() => {
    if (!simA || !simB) return null;
    return {
      interestSaved: Math.max(0, simA.totalInterest - simB.totalInterest),
      monthsSaved: Math.max(0, simA.months - simB.months),
    };
  }, [simA, simB]);

  const activeSim = activeScenario === "A" ? simA : simB;

  const chartData = useMemo(() => {
    const aRows = simA?.planRows || [];
    const bRows = simB?.planRows || [];
    const maxLen = Math.max(aRows.length, bRows.length);
    return Array.from({ length: maxLen }, (_, i) => ({
      month: (aRows[i] || bRows[i])?.month ?? i + 1,
      balanceA: aRows[i]?.totalBalance ?? null,
      balanceB: bRows[i]?.totalBalance ?? null,
    }));
  }, [simA, simB]);

  const payoffDate = useMemo(() => {
    if (!activeSim) return null;
    return addMonthsToToday(activeSim.months);
  }, [activeSim]);

  const focusCard = cards.find((x) => x.name === targetCard) || null;

  // Progress toward payoff
  const progressPct = useMemo(() => {
    if (!activeSim || totalDebt === 0) return 0;
    const paid = totalDebt - activeSim.endingBalance;
    return Math.min(100, Math.max(0, (paid / totalDebt) * 100));
  }, [activeSim, totalDebt]);

  return (
    <div className="min-h-screen text-white" style={{ background: "linear-gradient(160deg, #07090f 0%, #0d1117 40%, #070d12 100%)", fontFamily: "'DM Mono', 'Fira Code', 'Courier New', monospace" }}>

      {/* Top bar */}
      <header className="border-b border-white/5 bg-black/40 backdrop-blur-xl sticky top-0 z-40">
        <div className="mx-auto max-w-6xl px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center text-sm" style={{ background: "linear-gradient(135deg, #0ea5e9, #06b6d4)" }}>💸</div>
            <div>
              <span className="text-sm font-black tracking-widest uppercase text-white">DebtEase</span>
              <span className="ml-3 text-xs text-slate-600 font-mono hidden sm:inline">Payoff Simulator</span>
            </div>
          </div>
          <div className="flex items-center gap-3 relative">
            {cards.length > 0 && (
              <StatusPill ok={budgetCoversMins}>
                {budgetCoversMins ? "Budget OK" : "Below mins"}
              </StatusPill>
            )}

            <div className="relative">
              <button
                onClick={() => setMenuOpen((v) => !v)}
                aria-label={menuOpen ? "Close menu" : "Open menu"}
                className="ml-2 p-2 rounded-lg hover:bg-white/5 text-slate-200"
              >
                {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>

              {menuOpen && (
                <div className="absolute right-0 mt-2 w-44 glass-sm rounded-xl p-2 border border-white/10 shadow-lg z-50">
                  <button
                    className="w-full flex items-center gap-2 px-3 py-2 rounded hover:bg-white/5 text-left text-slate-200"
                    onClick={() => { setMenuOpen(false); setShowLoginPage(true); }}
                  >
                    <LogIn className="w-4 h-4" />
                    Login
                  </button>

                  <button
                    className="w-full flex items-center gap-2 px-3 py-2 rounded hover:bg-white/5 text-left text-slate-200"
                    onClick={() => { setMenuOpen(false); alert('Profile clicked'); }}
                  >
                    <User className="w-4 h-4" />
                    Profile
                  </button>

                  <button
                    className="w-full flex items-center gap-2 px-3 py-2 rounded hover:bg-white/5 text-left text-slate-200"
                    onClick={() => { setMenuOpen(false); alert('Settings clicked'); }}
                  >
                    <Settings className="w-4 h-4" />
                    Settings
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {showLoginPage && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60" onClick={() => setShowLoginPage(false)} />
          <div className="relative w-full max-w-md glass-sm rounded-2xl border border-white/10 bg-slate-900/95 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Sign in to DebtEase</h3>
              <button className="p-1 rounded hover:bg-white/5" onClick={() => setShowLoginPage(false)} aria-label="Close login"><X className="w-5 h-5" /></button>
            </div>

            {loginError && <div className="text-rose-400 text-sm mb-2">{loginError}</div>}

            <label className="block text-sm text-slate-300 mb-2">Email</label>
            <input
              type="email"
              value={loginEmail}
              onChange={(e) => setLoginEmail(e.target.value)}
              className="w-full mb-3 rounded-lg border border-white/10 px-3 py-2 bg-transparent outline-none"
              placeholder="you@example.com"
            />

            <label className="block text-sm text-slate-300 mb-2">Password</label>
            <input
              type="password"
              value={loginPassword}
              onChange={(e) => setLoginPassword(e.target.value)}
              className="w-full mb-4 rounded-lg border border-white/10 px-3 py-2 bg-transparent outline-none"
              placeholder="Password"
            />

            <div className="flex items-center justify-between gap-3">
              <button
                onClick={() => {
                  setLoginError("");
                  if (!loginEmail || !loginPassword) {
                    setLoginError("Please enter email and password.");
                    return;
                  }
                  // Fake auth: accept any non-empty credentials
                  setUser({ email: loginEmail, name: loginEmail.split("@")[0] });
                  setShowLoginPage(false);
                  setLoginEmail("");
                  setLoginPassword("");
                }}
                className="bg-indigo-600 px-4 py-2 rounded-lg text-white font-semibold hover:bg-indigo-500"
              >
                Sign in
              </button>

              <button className="text-sm text-slate-300 hover:text-white" onClick={() => { setLoginEmail(""); setLoginPassword(""); }}>
                Reset
              </button>
            </div>
          </div>
        </div>
      )}

      <main className="mx-auto max-w-6xl px-4 py-8 space-y-5">

        {/* Hero summary strip */}
        {cards.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <StatCard
              icon={<Wallet className="w-3.5 h-3.5" />}
              label="Total Debt"
              value={fmt(totalDebt)}
              tone="warn"
            />
            <StatCard
              icon={<TrendingDown className="w-3.5 h-3.5" />}
              label="Interest Saved"
              value={comparison ? fmt(comparison.interestSaved) : "—"}
              sub={comparison?.monthsSaved ? `${comparison.monthsSaved} months faster` : null}
              tone={comparison?.interestSaved > 0 ? "good" : "neutral"}
            />
            <StatCard
              icon={<CalendarDays className="w-3.5 h-3.5" />}
              label="Payoff Date"
              value={payoffDate || "—"}
              sub={activeSim ? `${activeSim.months} months` : null}
              tone="info"
            />
            <StatCard
              icon={<Target className="w-3.5 h-3.5" />}
              label="Budget / Mo"
              value={fmt(budget)}
              sub={minSum > 0 ? `Min: ${fmt(minSum)}` : null}
              tone={budgetCoversMins ? "good" : "warn"}
            />
          </div>
        )}

        {/* Two-column layout */}
        <div className="grid gap-5 lg:grid-cols-5">

          {/* LEFT PANEL: Config */}
          <div className="lg:col-span-2 space-y-4">

            {/* Budget config */}
            <div className="rounded-2xl border border-white/8 bg-white/3 p-5">
              <SectionHeader title="Budget" subtitle="Monthly payoff configuration" />

              <div className="space-y-4">
                <InputField label="Monthly Budget">
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 text-sm font-bold">$</span>
                    <input
                      className={inputCls + " pl-7"}
                      type="number"
                      min="0"
                      step="0.01"
                      value={budgetInput}
                      onChange={(e) => {
                        setBudgetInput(e.target.value);
                        const n = Number(e.target.value);
                        if (Number.isFinite(n) && n >= 0) setBudget(n);
                      }}
                    />
                  </div>
                </InputField>

                <div className="grid grid-cols-2 gap-3">
                  <InputField label="Payoff Goal">
                    <select
                      className={inputCls}
                      value={payoffMonths}
                      onChange={(e) => setPayoffMonths(e.target.value)}
                    >
                      <option value="" className="bg-slate-900">No goal</option>
                      {[12, 24, 36, 48, 60].map((m) => (
                        <option key={m} value={m} className="bg-slate-900">{m} mo</option>
                      ))}
                    </select>
                  </InputField>

                  <InputField label="Max Duration">
                    <input
                      className={inputCls}
                      type="number"
                      min="1"
                      step="1"
                      value={maxMonths}
                      onChange={(e) => setMaxMonths(Number(e.target.value))}
                    />
                  </InputField>
                </div>

                <InputField label={
                  <span className="flex items-center gap-1">
                    Target Card
                    <Tooltip2 content="Scenario B throws all extra budget at this card first, then rolls to the next highest APR once it's cleared.">
                      <Info className="w-3 h-3 text-slate-600 cursor-help" />
                    </Tooltip2>
                  </span>
                }>
                  <select
                    className={inputCls}
                    value={targetCard}
                    onChange={(e) => setTargetCard(e.target.value)}
                    disabled={cards.length === 0}
                  >
                    {cards.length === 0
                      ? <option className="bg-slate-900">Add cards first</option>
                      : cards.map((c) => (
                          <option key={c.name} value={c.name} className="bg-slate-900">
                            {c.name} — {c.apr.toFixed(2)}% APR
                          </option>
                        ))
                    }
                  </select>
                </InputField>

                {/* Budget status bar */}
                {minSum > 0 && (
                  <div className="rounded-xl border border-white/8 bg-black/30 p-3 space-y-2">
                    <div className="flex justify-between text-xs font-mono text-slate-500">
                      <span>Min payments: {fmt(minSum)}</span>
                      <span className={budget >= minSum ? "text-emerald-400" : "text-amber-400"}>
                        Slack: {fmt(Math.max(0, budget - minSum))}
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-white/5 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${Math.min(100, (budget / (minSum * 2)) * 100)}%`,
                          background: budget >= minSum ? "linear-gradient(90deg, #10b981, #34d399)" : "linear-gradient(90deg, #f59e0b, #fbbf24)"
                        }}
                      />
                    </div>
                  </div>
                )}

                {/* Auto-budget suggestion */}
                {autoBudgetInfo && (
                  <div className="rounded-xl border border-cyan-500/20 bg-cyan-500/5 p-3">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="text-xs font-bold text-cyan-400 uppercase tracking-widest mb-1">Auto-Budget</div>
                        <div className="text-lg font-black font-mono text-white">{fmt(autoBudgetInfo.req)}</div>
                        <div className="text-xs text-slate-500 mt-0.5">Needed for {autoBudgetInfo.months}mo payoff</div>
                      </div>
                      <button
                        onClick={applyAutoBudget}
                        className="mt-1 rounded-lg border border-cyan-500/30 bg-cyan-500/10 px-3 py-1.5 text-xs font-bold text-cyan-400 hover:bg-cyan-500/20 transition-all whitespace-nowrap"
                      >
                        Apply ↑
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Add card form */}
            <div className="rounded-2xl border border-white/8 bg-white/3 p-5">
              <SectionHeader title="Add Card" subtitle="Enter your credit card details" />

              <div className="space-y-3">
                <InputField label="Card Name" error={cardErrors.name}>
                  <input
                    className={inputCls}
                    value={cardName}
                    onChange={(e) => { setCardName(e.target.value); setCardErrors(p => ({ ...p, name: null })); }}
                  />
                </InputField>

                <div className="grid grid-cols-3 gap-2">
                  <InputField label="Balance ($)" error={cardErrors.balance}>
                    <input
                      className={inputCls}
                      type="number"
                      min="0"
                      step="0.01"
                      value={cardBalance}
                      onChange={(e) => { setCardBalance(e.target.value); setCardErrors(p => ({ ...p, balance: null })); }}
                    />
                  </InputField>
                  <InputField label="APR (%)" error={cardErrors.apr}>
                    <input
                      className={inputCls}
                      type="number"
                      min="0"
                      step="0.01"
                      value={cardApr}
                      onChange={(e) => { setCardApr(e.target.value); setCardErrors(p => ({ ...p, apr: null })); }}
                    />
                  </InputField>
                  <InputField label="Min ($)" error={cardErrors.min}>
                    <input
                      className={inputCls}
                      type="number"
                      min="0"
                      step="0.01"
                      value={cardMin}
                      onChange={(e) => { setCardMin(e.target.value); setCardErrors(p => ({ ...p, min: null })); }}
                    />
                  </InputField>
                </div>

                <button
                  onClick={validateAndAddCard}
                  className="w-full rounded-xl py-2.5 text-xs font-black uppercase tracking-widest text-white transition-all hover:opacity-90 flex items-center justify-center gap-2"
                  style={{ background: "linear-gradient(135deg, #0ea5e9, #06b6d4)" }}
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Card
                </button>
              </div>
            </div>

            {/* Cards list */}
            <div className="rounded-2xl border border-white/8 bg-white/3 p-5">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h2 className="text-sm font-black uppercase tracking-widest text-white">Your Cards</h2>
                  <p className="text-xs text-slate-500 mt-0.5">{cards.length} card{cards.length !== 1 ? "s" : ""} · {fmt(totalDebt)} total</p>
                </div>
                {cards.length > 0 && (
                  <button onClick={clearCards} className="text-xs text-slate-600 hover:text-rose-400 transition-colors font-mono flex items-center gap-1">
                    <Trash2 className="w-3 h-3" /> Clear
                  </button>
                )}
              </div>

              {cards.length === 0 ? (
                <EmptyState onLoadSample={loadSample} />
              ) : (
                <div className="space-y-2">
                  {cards.map((c) => {
                    const isPrimary = c.name === targetCard;
                    return (
                      <div
                        key={c.name}
                        className={`rounded-xl border p-3 transition-all ${isPrimary ? "border-cyan-500/30 bg-cyan-500/5" : "border-white/6 bg-white/2"}`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            {isPrimary && <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />}
                            <span className="text-sm font-bold text-white">{c.name}</span>
                            {isPrimary && <span className="text-xs text-cyan-500 font-mono">TARGET</span>}
                          </div>
                          <button
                            onClick={() => setCards((prev) => prev.filter((x) => x.name !== c.name))}
                            className="text-slate-600 hover:text-rose-400 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <div className="grid grid-cols-3 gap-1 text-xs font-mono">
                          <div>
                            <div className="text-slate-600">Balance</div>
                            <div className="text-amber-400 font-bold">{fmt(c.balance)}</div>
                          </div>
                          <div>
                            <div className="text-slate-600">APR</div>
                            <div className="text-rose-400 font-bold">{c.apr.toFixed(2)}%</div>
                          </div>
                          <div>
                            <div className="text-slate-600">Min/mo</div>
                            <div className="text-slate-300 font-bold">{fmt(c.min)}</div>
                          </div>
                        </div>
                      </div>
                    );
                  })}

                  <button
                    onClick={loadSample}
                    className="w-full text-xs text-slate-600 hover:text-slate-400 transition-colors font-mono py-1"
                  >
                    or load sample data →
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* RIGHT PANEL: Results */}
          <div className="lg:col-span-3 space-y-4">

            {cards.length === 0 ? (
              <div className="rounded-2xl border border-white/8 bg-white/3 p-8 h-full flex flex-col items-center justify-center text-center">
                <div className="text-4xl mb-4">📊</div>
                <div className="text-base font-bold text-white mb-2">Results will appear here</div>
                <div className="text-xs text-slate-500 max-w-xs leading-relaxed">Add your credit cards on the left to see payoff scenarios, charts, and month-by-month breakdowns.</div>
              </div>
            ) : (
              <>
                {/* Scenario toggle + explanation */}
                <div className="rounded-2xl border border-white/8 bg-white/3 p-5">
                  <div className="flex items-center justify-between flex-wrap gap-3 mb-4">
                    <div>
                      <h2 className="text-sm font-black uppercase tracking-widest text-white">Scenario Comparison</h2>
                      <p className="text-xs text-slate-500 mt-0.5">Chart shows both A & B — toggle to highlight one</p>
                    </div>
                    <div className="flex items-center rounded-xl border border-white/10 bg-black/40 p-1 gap-1">
                      {["A", "B"].map((s) => (
                        <button
                          key={s}
                          onClick={() => setActiveScenario(s)}
                          className={`px-4 py-1.5 rounded-lg text-xs font-black uppercase tracking-widest transition-all ${
                            activeScenario === s
                              ? s === "A"
                                ? "bg-slate-600 text-white shadow-sm"
                                : "text-white shadow-sm"
                              : "text-slate-600 hover:text-slate-400"
                          }`}
                          style={activeScenario === s && s === "B" ? { background: "linear-gradient(135deg, #0ea5e9, #06b6d4)" } : {}}
                        >
                          Scenario {s}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Scenario explanations */}
                  <div className="grid grid-cols-2 gap-3 mb-5">
                    <div className={`rounded-xl border p-3 transition-all ${activeScenario === "A" ? "border-slate-400/30 bg-slate-400/8" : "border-white/5 bg-white/2 opacity-50"}`}>
                      <div className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">Scenario A</div>
                      <div className="text-xs text-slate-500 leading-relaxed">Minimum payments only on all cards. No extra allocation.</div>
                      {simA && <div className="mt-2 text-xs font-mono text-slate-300">{simA.months}mo · {fmt(simA.totalInterest)} interest</div>}
                    </div>
                    <div className={`rounded-xl border p-3 transition-all ${activeScenario === "B" ? "border-cyan-500/30 bg-cyan-500/8" : "border-white/5 bg-white/2 opacity-50"}`}>
                      <div className="text-xs font-black text-cyan-400 uppercase tracking-widest mb-1">Scenario B ★</div>
                      <div className="text-xs text-slate-500 leading-relaxed">Extra budget attacks the target card first, then avalanche by APR.</div>
                      {simB && <div className="mt-2 text-xs font-mono text-cyan-300">{simB.months}mo · {fmt(simB.totalInterest)} interest</div>}
                    </div>
                  </div>

                  {/* Chart */}
                  <div className="rounded-xl border border-white/6 bg-black/30 p-4">
                    <div className="h-56">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={chartData} margin={{ top: 5, right: 5, left: 0, bottom: 5 }}>
                          <CartesianGrid strokeDasharray="2 4" stroke="rgba(255,255,255,0.04)" />
                          <XAxis
                            dataKey="month"
                            tick={{ fill: "#475569", fontSize: 10, fontFamily: "monospace" }}
                            tickLine={false}
                            axisLine={{ stroke: "rgba(255,255,255,0.06)" }}
                            tickMargin={8}
                          />
                          <YAxis
                            tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
                            tick={{ fill: "#475569", fontSize: 10, fontFamily: "monospace" }}
                            tickLine={false}
                            axisLine={false}
                            width={45}
                          />
                          <Tooltip content={<ChartTooltipContent />} />
                          <Line
                            type="monotone"
                            dataKey="balanceA"
                            stroke="#64748b"
                            strokeWidth={activeScenario === "A" ? 2.5 : 1.5}
                            dot={false}
                            strokeOpacity={activeScenario === "A" ? 1 : 0.4}
                            name="Scenario A"
                          />
                          <Line
                            type="monotone"
                            dataKey="balanceB"
                            stroke="#06b6d4"
                            strokeWidth={activeScenario === "B" ? 2.5 : 1.5}
                            dot={false}
                            strokeOpacity={activeScenario === "B" ? 1 : 0.4}
                            name="Scenario B"
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="flex items-center gap-4 mt-3 justify-end">
                      <div className="flex items-center gap-1.5 text-xs text-slate-500 font-mono">
                        <div className="w-4 h-0.5 bg-slate-500 rounded" />
                        A: Min only
                      </div>
                      <div className="flex items-center gap-1.5 text-xs text-cyan-500 font-mono">
                        <div className="w-4 h-0.5 bg-cyan-500 rounded" />
                        B: Targeted
                      </div>
                    </div>
                  </div>
                </div>

                {/* Payment plan table */}
                <div className="rounded-2xl border border-white/8 bg-white/3 p-5">
                  <div className="flex items-center justify-between flex-wrap gap-3 mb-4">
                    <div>
                      <h2 className="text-sm font-black uppercase tracking-widest text-white">Payment Plan</h2>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Showing {activeScenario === "A" ? "Scenario A (min only)" : "Scenario B (targeted)"}
                      </p>
                    </div>
                  </div>

                  <div className="overflow-x-auto rounded-xl border border-white/6">
                    <table className="min-w-full text-xs font-mono">
                      <thead>
                        <tr className="border-b border-white/6 bg-black/20">
                          <th className="py-2.5 px-3 text-left text-slate-500 font-bold uppercase tracking-wider">Mo</th>
                          <th className="py-2.5 px-3 text-right text-slate-500 font-bold uppercase tracking-wider">Paid</th>
                          <th className="py-2.5 px-3 text-right text-slate-500 font-bold uppercase tracking-wider">Balance</th>
                          <th className="py-2.5 px-3 text-center text-slate-500 font-bold uppercase tracking-wider">OK</th>
                          {cardNames.map((n) => (
                            <th key={n} className="py-2.5 px-3 text-right text-slate-500 font-bold uppercase tracking-wider">
                              {n}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {previewRows(activeSim?.planRows || []).length === 0 ? (
                          <tr>
                            <td colSpan={4 + cardNames.length} className="py-8 text-center text-slate-600">
                              No simulation data yet
                            </td>
                          </tr>
                        ) : (
                          previewRows(activeSim?.planRows || []).map((r, idx) => {
                            if (r.__mid) {
                              return (
                                <tr key={`mid-${idx}`}>
                                  <td colSpan={4 + cardNames.length} className="py-2 text-center text-slate-600 text-lg tracking-widest">···</td>
                                </tr>
                              );
                            }
                            return (
                              <tr key={`${r.month}-${idx}`} className="border-b border-white/4 last:border-b-0 hover:bg-white/2 transition-colors">
                                <td className="py-2.5 px-3 text-slate-400">{r.month}</td>
                                <td className="py-2.5 px-3 text-right text-slate-300">{fmt(r.totalPaid)}</td>
                                <td className="py-2.5 px-3 text-right text-amber-400 font-bold">{fmt(r.totalBalance)}</td>
                                <td className="py-2.5 px-3 text-center">{r.feasible ? <span className="text-emerald-400">✓</span> : <span className="text-amber-400">!</span>}</td>
                                {cardNames.map((n) => (
                                  <td key={n} className="py-2.5 px-3 text-right text-slate-400">{fmt(r.perCard?.[n] || 0)}</td>
                                ))}
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>

                  <div className="mt-3">
                    <button
                      onClick={() => setShowFullLedger((v) => !v)}
                      className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-300 transition-colors font-mono"
                    >
                      {showFullLedger ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                      {showFullLedger ? "Collapse" : `View full ledger (${activeSim?.planRows?.length || 0} rows)`}
                    </button>

                    {showFullLedger && (
                      <div className="mt-3 overflow-x-auto rounded-xl border border-white/6 max-h-80 overflow-y-auto">
                        <table className="min-w-full text-xs font-mono">
                          <thead className="sticky top-0 bg-slate-900 z-10">
                            <tr className="border-b border-white/6">
                              <th className="py-2.5 px-3 text-left text-slate-500 font-bold">Mo</th>
                              <th className="py-2.5 px-3 text-right text-slate-500 font-bold">Paid</th>
                              <th className="py-2.5 px-3 text-right text-slate-500 font-bold">Balance</th>
                              <th className="py-2.5 px-3 text-center text-slate-500 font-bold">OK</th>
                              {cardNames.map((n) => (
                                <th key={n} className="py-2.5 px-3 text-right text-slate-500 font-bold">{n}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {(activeSim?.planRows || []).map((r, idx) => (
                              <tr key={`${r.month}-${idx}`} className="border-b border-white/4 last:border-b-0 hover:bg-white/2">
                                <td className="py-2 px-3 text-slate-500">{r.month}</td>
                                <td className="py-2 px-3 text-right text-slate-400">{fmt(r.totalPaid)}</td>
                                <td className="py-2 px-3 text-right text-amber-400">{fmt(r.totalBalance)}</td>
                                <td className="py-2 px-3 text-center">{r.feasible ? <span className="text-emerald-400">✓</span> : <span className="text-amber-400">!</span>}</td>
                                {cardNames.map((n) => (
                                  <td key={n} className="py-2 px-3 text-right text-slate-500">{fmt(r.perCard?.[n] || 0)}</td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        <div className="text-xs text-slate-700 font-mono pb-8">
          <div>Payoff dates are estimates. Interest compounds monthly. This tool is for planning purposes only.</div>
          <div className="mt-3 text-center text-sm text-slate-500">
            {copyrightText}
            <div className="mt-1 flex justify-center gap-4">
              <a href="#" className="text-slate-400 hover:text-slate-200 text-xs">Privacy Policy</a>
              <a href="#" className="text-slate-400 hover:text-slate-200 text-xs">Terms of Service</a>
              <a href="#" className="text-slate-400 hover:text-slate-200 text-xs">Contact</a>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}