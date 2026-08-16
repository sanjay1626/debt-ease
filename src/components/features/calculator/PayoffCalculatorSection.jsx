import { useEffect, useMemo, useRef, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { Target, CalendarDays, TrendingDown, Wallet, Plus, Trash2, ChevronDown, ChevronUp, Info } from "lucide-react";
import { simulate, requiredBudgetForPayoffMonths, deepCopyCards, sum } from "../../../engine/payoffEngine";
import { fmt, previewRows } from "../../../utils/format";
import { addMonthsToToday } from "../../../utils/date";
import { StatusPill } from "../../ui/StatusPill";
import { StatCard } from "../../ui/StatCard";
import { InputField, inputCls } from "../../ui/InputField";
import { SectionHeader } from "../../ui/SectionHeader";
import { Tooltip2 } from "../../ui/Tooltip2";
import { EmptyState } from "../../ui/EmptyState";
import { ChartTooltipContent } from "../../ui/ChartTooltipContent";

/**
 * The public, unauthenticated payoff calculator/demo. Everything here is
 * in-memory only (nothing is persisted) — this is the "try before you sign
 * up" experience described in the product spec. Same engine/state logic as
 * before the brand relaunch; only the visual layer (colors, shared atoms)
 * changed to the light brand palette so it can sit inside LandingPage.
 */
export function PayoffCalculatorSection() {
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

  const debounceRef = useRef(null);

  const cardNames = useMemo(() => cards.map((c) => c.name), [cards]);
  const minSum = useMemo(() => sum(cards, (c) => c.min), [cards]);
  const budgetCoversMins = budget + 0.01 >= minSum;
  const totalDebt = useMemo(() => sum(cards, (c) => c.balance), [cards]);

  // Derived target card: falls back to the first card whenever the selected
  // name no longer exists (card removed) or nothing has been picked yet.
  // Kept as a derived value (not synced via effect) to avoid an extra render pass.
  const effectiveTargetCard = useMemo(() => {
    if (cards.length === 0) return "";
    if (targetCard && cards.some((c) => c.name === targetCard)) return targetCard;
    return cards[0].name;
  }, [cards, targetCard]);

  // Auto-budget SUGGESTION only (doesn't overwrite user input)
  const autoBudgetInfo = useMemo(() => {
    if (!payoffMonths || cards.length === 0 || !effectiveTargetCard) return null;
    const months = Number(payoffMonths);
    const req = requiredBudgetForPayoffMonths(cards, months, "targetedExtra", effectiveTargetCard);
    const simCheck = simulate(deepCopyCards(cards), req, months, "targetedExtra", effectiveTargetCard);
    const hit = simCheck.endingBalance <= 0.01;
    return { months, req, hit };
  }, [payoffMonths, cards, effectiveTargetCard]);

  // Debounced simulation
  const runComparison = useCallback(() => {
    if (cards.length === 0) { setSimA(null); setSimB(null); return; }
    const a = simulate(deepCopyCards(cards), budget, maxMonths, "minOnly", "");
    const b = simulate(deepCopyCards(cards), budget, maxMonths, "targetedExtra", effectiveTargetCard);
    setSimA(a);
    setSimB(b);
  }, [cards, budget, maxMonths, effectiveTargetCard]);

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

  return (
    <div className="space-y-5">

      {/* Save-your-data CTA */}
      <div className="rounded-2xl border border-brand-blue/20 bg-brand-blue/5 px-5 py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          {cards.length > 0 && (
            <StatusPill ok={budgetCoversMins}>
              {budgetCoversMins ? "Budget OK" : "Below mins"}
            </StatusPill>
          )}
          <div>
            <div className="text-sm font-bold text-brand-navy">This calculator runs entirely in your browser.</div>
            <div className="text-xs text-brand-gray mt-1">Nothing is saved unless you create a free account — then DebtEase also gives you a personalized Safe-to-Pay recommendation.</div>
          </div>
        </div>
        <Link
          to="/signup"
          className="shrink-0 rounded-xl px-4 py-2 text-xs font-black uppercase tracking-widest text-white hover:opacity-90 transition-all"
          style={{ background: "linear-gradient(135deg, #102A43, #2F80ED)" }}
        >
          Sign in to save
        </Link>
      </div>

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
        <div className="min-w-0 lg:col-span-2 space-y-4">

          {/* Budget config */}
          <div className="rounded-2xl border border-brand-navy/10 bg-white shadow-sm p-5">
            <SectionHeader title="Budget" subtitle="Monthly payoff configuration" />

            <div className="space-y-4">
              <InputField label="Monthly Budget">
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-gray text-sm font-bold">$</span>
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
                    <option value="">No goal</option>
                    {[12, 24, 36, 48, 60].map((m) => (
                      <option key={m} value={m}>{m} mo</option>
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
                    <Info className="w-3 h-3 text-brand-gray cursor-help" />
                  </Tooltip2>
                </span>
              }>
                <select
                  className={inputCls}
                  value={effectiveTargetCard}
                  onChange={(e) => setTargetCard(e.target.value)}
                  disabled={cards.length === 0}
                >
                  {cards.length === 0
                    ? <option>Add cards first</option>
                    : cards.map((c) => (
                        <option key={c.name} value={c.name}>
                          {c.name} — {c.apr.toFixed(2)}% APR
                        </option>
                      ))
                  }
                </select>
              </InputField>

              {/* Budget status bar */}
              {minSum > 0 && (
                <div className="rounded-xl border border-brand-navy/10 bg-brand-light p-3 space-y-2">
                  <div className="flex justify-between text-xs font-mono text-brand-gray">
                    <span>Min payments: {fmt(minSum)}</span>
                    <span className={budget >= minSum ? "text-brand-teal" : "text-amber-600"}>
                      Slack: {fmt(Math.max(0, budget - minSum))}
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-brand-navy/8 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${Math.min(100, (budget / (minSum * 2)) * 100)}%`,
                        background: budget >= minSum ? "linear-gradient(90deg, #14B8A6, #2DD4BF)" : "linear-gradient(90deg, #f59e0b, #fbbf24)"
                      }}
                    />
                  </div>
                </div>
              )}

              {/* Auto-budget suggestion */}
              {autoBudgetInfo && (
                <div className="rounded-xl border border-brand-blue/20 bg-brand-blue/5 p-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-xs font-bold text-brand-blue uppercase tracking-widest mb-1">Auto-Budget</div>
                      <div className="text-lg font-black font-mono text-brand-navy">{fmt(autoBudgetInfo.req)}</div>
                      <div className="text-xs text-brand-gray mt-0.5">Needed for {autoBudgetInfo.months}mo payoff</div>
                    </div>
                    <button
                      onClick={applyAutoBudget}
                      className="mt-1 rounded-lg border border-brand-blue/30 bg-brand-blue/10 px-3 py-1.5 text-xs font-bold text-brand-blue hover:bg-brand-blue/20 transition-all whitespace-nowrap"
                    >
                      Apply ↑
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Add card form */}
          <div className="rounded-2xl border border-brand-navy/10 bg-white shadow-sm p-5">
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
                style={{ background: "linear-gradient(135deg, #102A43, #2F80ED)" }}
              >
                <Plus className="w-3.5 h-3.5" />
                Add Card
              </button>
            </div>
          </div>

          {/* Cards list */}
          <div className="rounded-2xl border border-brand-navy/10 bg-white shadow-sm p-5">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-sm font-black uppercase tracking-widest text-brand-navy">Your Cards</h2>
                <p className="text-xs text-brand-gray mt-0.5">{cards.length} card{cards.length !== 1 ? "s" : ""} · {fmt(totalDebt)} total</p>
              </div>
              {cards.length > 0 && (
                <button onClick={clearCards} className="text-xs text-brand-gray hover:text-rose-600 transition-colors font-mono flex items-center gap-1">
                  <Trash2 className="w-3 h-3" /> Clear
                </button>
              )}
            </div>

            {cards.length === 0 ? (
              <EmptyState
                icon="💳"
                title="No cards added yet"
                description="Add your credit cards to start simulating your payoff strategy and see how much you can save."
                actionLabel="Load Sample Data"
                onAction={loadSample}
              />
            ) : (
              <div className="space-y-2">
                {cards.map((c) => {
                  const isPrimary = c.name === effectiveTargetCard;
                  return (
                    <div
                      key={c.name}
                      className={`rounded-xl border p-3 transition-all ${isPrimary ? "border-brand-blue/30 bg-brand-blue/5" : "border-brand-navy/8 bg-brand-light"}`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          {isPrimary && <span className="w-1.5 h-1.5 rounded-full bg-brand-blue" />}
                          <span className="text-sm font-bold text-brand-navy">{c.name}</span>
                          {isPrimary && <span className="text-xs text-brand-blue font-mono">TARGET</span>}
                        </div>
                        <button
                          onClick={() => setCards((prev) => prev.filter((x) => x.name !== c.name))}
                          className="text-brand-gray hover:text-rose-600 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="grid grid-cols-3 gap-1 text-xs font-mono">
                        <div>
                          <div className="text-brand-gray">Balance</div>
                          <div className="text-amber-600 font-bold">{fmt(c.balance)}</div>
                        </div>
                        <div>
                          <div className="text-brand-gray">APR</div>
                          <div className="text-rose-600 font-bold">{c.apr.toFixed(2)}%</div>
                        </div>
                        <div>
                          <div className="text-brand-gray">Min/mo</div>
                          <div className="text-slate-600 font-bold">{fmt(c.min)}</div>
                        </div>
                      </div>
                    </div>
                  );
                })}

                <button
                  onClick={loadSample}
                  className="w-full text-xs text-brand-gray hover:text-brand-navy transition-colors font-mono py-1"
                >
                  or load sample data →
                </button>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT PANEL: Results */}
        <div className="min-w-0 lg:col-span-3 space-y-4">

          {cards.length === 0 ? (
            <div className="rounded-2xl border border-brand-navy/10 bg-white shadow-sm p-8 h-full flex flex-col items-center justify-center text-center">
              <div className="text-4xl mb-4">📊</div>
              <div className="text-base font-bold text-brand-navy mb-2">Results will appear here</div>
              <div className="text-xs text-brand-gray max-w-xs leading-relaxed">Add your credit cards on the left to see payoff scenarios, charts, and month-by-month breakdowns.</div>
            </div>
          ) : (
            <>
              {/* Scenario toggle + explanation */}
              <div className="rounded-2xl border border-brand-navy/10 bg-white shadow-sm p-5">
                <div className="flex items-center justify-between flex-wrap gap-3 mb-4">
                  <div>
                    <h2 className="text-sm font-black uppercase tracking-widest text-brand-navy">Scenario Comparison</h2>
                    <p className="text-xs text-brand-gray mt-0.5">Chart shows both A & B — toggle to highlight one</p>
                  </div>
                  <div className="flex items-center rounded-xl border border-brand-navy/10 bg-brand-light p-1 gap-1">
                    {["A", "B"].map((s) => (
                      <button
                        key={s}
                        onClick={() => setActiveScenario(s)}
                        className={`px-4 py-1.5 rounded-lg text-xs font-black uppercase tracking-widest transition-all ${
                          activeScenario === s
                            ? s === "A"
                              ? "bg-slate-700 text-white shadow-sm"
                              : "text-white shadow-sm"
                            : "text-brand-gray hover:text-brand-navy"
                        }`}
                        style={activeScenario === s && s === "B" ? { background: "linear-gradient(135deg, #102A43, #2F80ED)" } : {}}
                      >
                        Scenario {s}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Scenario explanations */}
                <div className="grid grid-cols-2 gap-3 mb-5">
                  <div className={`rounded-xl border p-3 transition-all ${activeScenario === "A" ? "border-slate-300 bg-slate-50" : "border-brand-navy/5 bg-white opacity-50"}`}>
                    <div className="text-xs font-black text-slate-600 uppercase tracking-widest mb-1">Scenario A</div>
                    <div className="text-xs text-brand-gray leading-relaxed">Minimum payments only on all cards. No extra allocation.</div>
                    {simA && <div className="mt-2 text-xs font-mono text-slate-600">{simA.months}mo · {fmt(simA.totalInterest)} interest</div>}
                  </div>
                  <div className={`rounded-xl border p-3 transition-all ${activeScenario === "B" ? "border-brand-blue/30 bg-brand-blue/8" : "border-brand-navy/5 bg-white opacity-50"}`}>
                    <div className="text-xs font-black text-brand-blue uppercase tracking-widest mb-1">Scenario B ★</div>
                    <div className="text-xs text-brand-gray leading-relaxed">Extra budget attacks the target card first, then avalanche by APR.</div>
                    {simB && <div className="mt-2 text-xs font-mono text-brand-blue">{simB.months}mo · {fmt(simB.totalInterest)} interest</div>}
                  </div>
                </div>

                {/* Chart */}
                <div className="rounded-xl border border-brand-navy/8 bg-brand-light p-4">
                  <div className="h-56">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={chartData} margin={{ top: 5, right: 5, left: 0, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="2 4" stroke="rgba(16,42,67,0.08)" />
                        <XAxis
                          dataKey="month"
                          tick={{ fill: "#486581", fontSize: 10, fontFamily: "monospace" }}
                          tickLine={false}
                          axisLine={{ stroke: "rgba(16,42,67,0.12)" }}
                          tickMargin={8}
                        />
                        <YAxis
                          tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
                          tick={{ fill: "#486581", fontSize: 10, fontFamily: "monospace" }}
                          tickLine={false}
                          axisLine={false}
                          width={45}
                        />
                        <Tooltip content={<ChartTooltipContent />} />
                        <Line
                          type="monotone"
                          dataKey="balanceA"
                          stroke="#94A3B8"
                          strokeWidth={activeScenario === "A" ? 2.5 : 1.5}
                          dot={false}
                          strokeOpacity={activeScenario === "A" ? 1 : 0.4}
                          name="Scenario A"
                        />
                        <Line
                          type="monotone"
                          dataKey="balanceB"
                          stroke="#2F80ED"
                          strokeWidth={activeScenario === "B" ? 2.5 : 1.5}
                          dot={false}
                          strokeOpacity={activeScenario === "B" ? 1 : 0.4}
                          name="Scenario B"
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="flex items-center gap-4 mt-3 justify-end">
                    <div className="flex items-center gap-1.5 text-xs text-brand-gray font-mono">
                      <div className="w-4 h-0.5 bg-slate-400 rounded" />
                      A: Min only
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-brand-blue font-mono">
                      <div className="w-4 h-0.5 bg-brand-blue rounded" />
                      B: Targeted
                    </div>
                  </div>
                </div>
              </div>

              {/* Payment plan table */}
              <div className="rounded-2xl border border-brand-navy/10 bg-white shadow-sm p-5">
                <div className="flex items-center justify-between flex-wrap gap-3 mb-4">
                  <div>
                    <h2 className="text-sm font-black uppercase tracking-widest text-brand-navy">Payment Plan</h2>
                    <p className="text-xs text-brand-gray mt-0.5">
                      Showing {activeScenario === "A" ? "Scenario A (min only)" : "Scenario B (targeted)"}
                    </p>
                  </div>
                </div>

                <div className="overflow-x-auto rounded-xl border border-brand-navy/8">
                  <table className="min-w-full text-xs font-mono">
                    <thead>
                      <tr className="border-b border-brand-navy/8 bg-brand-light">
                        <th className="py-2.5 px-3 text-left text-brand-gray font-bold uppercase tracking-wider">Mo</th>
                        <th className="py-2.5 px-3 text-right text-brand-gray font-bold uppercase tracking-wider">Paid</th>
                        <th className="py-2.5 px-3 text-right text-brand-gray font-bold uppercase tracking-wider">Balance</th>
                        <th className="py-2.5 px-3 text-center text-brand-gray font-bold uppercase tracking-wider">OK</th>
                        {cardNames.map((n) => (
                          <th key={n} className="py-2.5 px-3 text-right text-brand-gray font-bold uppercase tracking-wider">
                            {n}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {previewRows(activeSim?.planRows || []).length === 0 ? (
                        <tr>
                          <td colSpan={4 + cardNames.length} className="py-8 text-center text-brand-gray">
                            No simulation data yet
                          </td>
                        </tr>
                      ) : (
                        previewRows(activeSim?.planRows || []).map((r, idx) => {
                          if (r.__mid) {
                            return (
                              <tr key={`mid-${idx}`}>
                                <td colSpan={4 + cardNames.length} className="py-2 text-center text-brand-gray text-lg tracking-widest">···</td>
                              </tr>
                            );
                          }
                          return (
                            <tr key={`${r.month}-${idx}`} className="border-b border-brand-navy/5 last:border-b-0 hover:bg-slate-50 transition-colors">
                              <td className="py-2.5 px-3 text-slate-600">{r.month}</td>
                              <td className="py-2.5 px-3 text-right text-slate-600">{fmt(r.totalPaid)}</td>
                              <td className="py-2.5 px-3 text-right text-amber-600 font-bold">{fmt(r.totalBalance)}</td>
                              <td className="py-2.5 px-3 text-center">{r.feasible ? <span className="text-brand-teal">✓</span> : <span className="text-amber-600">!</span>}</td>
                              {cardNames.map((n) => (
                                <td key={n} className="py-2.5 px-3 text-right text-slate-500">{fmt(r.perCard?.[n] || 0)}</td>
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
                    className="flex items-center gap-1.5 text-xs text-brand-gray hover:text-brand-navy transition-colors font-mono"
                  >
                    {showFullLedger ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    {showFullLedger ? "Collapse" : `View full ledger (${activeSim?.planRows?.length || 0} rows)`}
                  </button>

                  {showFullLedger && (
                    <div className="mt-3 overflow-x-auto rounded-xl border border-brand-navy/8 max-h-80 overflow-y-auto">
                      <table className="min-w-full text-xs font-mono">
                        <thead className="sticky top-0 bg-white z-10">
                          <tr className="border-b border-brand-navy/8">
                            <th className="py-2.5 px-3 text-left text-brand-gray font-bold">Mo</th>
                            <th className="py-2.5 px-3 text-right text-brand-gray font-bold">Paid</th>
                            <th className="py-2.5 px-3 text-right text-brand-gray font-bold">Balance</th>
                            <th className="py-2.5 px-3 text-center text-brand-gray font-bold">OK</th>
                            {cardNames.map((n) => (
                              <th key={n} className="py-2.5 px-3 text-right text-brand-gray font-bold">{n}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {(activeSim?.planRows || []).map((r, idx) => (
                            <tr key={`${r.month}-${idx}`} className="border-b border-brand-navy/5 last:border-b-0 hover:bg-slate-50">
                              <td className="py-2 px-3 text-brand-gray">{r.month}</td>
                              <td className="py-2 px-3 text-right text-slate-600">{fmt(r.totalPaid)}</td>
                              <td className="py-2 px-3 text-right text-amber-600">{fmt(r.totalBalance)}</td>
                              <td className="py-2 px-3 text-center">{r.feasible ? <span className="text-brand-teal">✓</span> : <span className="text-amber-600">!</span>}</td>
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

      <div className="text-xs text-brand-gray/70 font-mono pb-2">
        Payoff dates are estimates. Interest compounds monthly. This tool is for planning purposes only.
      </div>
    </div>
  );
}
