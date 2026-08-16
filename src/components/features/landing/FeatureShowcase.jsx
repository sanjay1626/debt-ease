import { ShieldCheck } from "lucide-react";
import { useInView } from "../../../hooks/useInView";

function SafeToPayMockup() {
  const rows = [
    { label: "Amazon paycheck", value: "$1,240.00", tone: "text-brand-navy" },
    { label: "Rent (due before payday)", value: "$780.00", tone: "text-amber-600" },
    { label: "Groceries (prorated)", value: "$142.00", tone: "text-amber-600" },
    { label: "Card minimum due", value: "$95.00", tone: "text-amber-600" },
  ];
  return (
    <div className="rounded-2xl border border-brand-navy/10 bg-white shadow-xl p-5 max-w-sm w-full">
      <div className="text-[10px] font-black uppercase tracking-widest text-brand-gray mb-3">What this is based on</div>
      <div className="space-y-2 mb-4">
        {rows.map((r) => (
          <div key={r.label} className="flex items-center justify-between text-xs font-mono">
            <span className="text-brand-gray">{r.label}</span>
            <span className={`font-bold ${r.tone}`}>{r.value}</span>
          </div>
        ))}
      </div>
      <div className="rounded-xl bg-brand-teal/8 border border-brand-teal/20 p-3 flex items-center justify-between">
        <span className="text-xs font-black uppercase tracking-widest text-brand-gray">Safe to pay</span>
        <span className="text-xl font-black font-mono text-brand-teal">$223.00</span>
      </div>
    </div>
  );
}

function StrategyMockup() {
  const rows = [
    { name: "Avalanche", detail: "38mo · $2,140 interest", tag: "Recommended", active: true },
    { name: "Snowball", detail: "41mo · $2,610 interest", tag: null, active: false },
    { name: "Breathing Room", detail: "40mo · $2,390 interest", tag: null, active: false },
  ];
  return (
    <div className="rounded-2xl border border-brand-navy/10 bg-white shadow-xl p-5 max-w-sm w-full">
      <div className="text-[10px] font-black uppercase tracking-widest text-brand-gray mb-3">Strategy comparison</div>
      <div className="space-y-2">
        {rows.map((r) => (
          <div
            key={r.name}
            className={`rounded-xl border p-3 flex items-center justify-between ${
              r.active ? "border-brand-blue/30 bg-brand-blue/5" : "border-brand-navy/8 bg-brand-light"
            }`}
          >
            <div>
              <div className={`text-xs font-bold ${r.active ? "text-brand-blue" : "text-brand-navy"}`}>{r.name}</div>
              <div className="text-[11px] font-mono text-brand-gray mt-0.5">{r.detail}</div>
            </div>
            {r.tag && (
              <span className="text-[9px] font-black uppercase tracking-widest text-white bg-brand-blue rounded-full px-2 py-1">
                {r.tag}
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function FeatureBlock({ eyebrow, title, body, points, mockup, reversed, index }) {
  const [ref, inView] = useInView();
  return (
    <div
      ref={ref}
      className={`flex flex-col ${reversed ? "lg:flex-row-reverse" : "lg:flex-row"} items-center gap-10 lg:gap-16 py-14 transition-all duration-700 ${
        inView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
      }`}
      style={{ transitionDelay: `${index * 100}ms` }}
    >
      <div className="flex-1 max-w-lg">
        <span className="text-[11px] font-bold uppercase tracking-widest text-brand-blue mb-2 block">{eyebrow}</span>
        <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-brand-navy mb-3 leading-tight">{title}</h3>
        <p className="text-sm text-brand-gray leading-relaxed mb-4">{body}</p>
        <ul className="space-y-2">
          {points.map((p) => (
            <li key={p} className="flex items-start gap-2 text-sm text-brand-navy/85">
              <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-brand-teal shrink-0" />
              {p}
            </li>
          ))}
        </ul>
      </div>
      <div className="flex-1 flex justify-center">{mockup}</div>
    </div>
  );
}

export function FeatureShowcase() {
  return (
    <section id="features" className="mx-auto max-w-6xl px-4">
      <div className="text-center pt-6">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-brand-blue mb-2">
          <ShieldCheck className="w-3.5 h-3.5" /> What makes it different
        </span>
        <h2 className="font-display text-3xl font-extrabold text-brand-navy">Built to never lie to you about your money.</h2>
      </div>

      <div className="divide-y divide-brand-navy/8">
        <FeatureBlock
          index={0}
          eyebrow="The Safe-to-Pay Engine"
          title="Know your number before payday, not after."
          body="Every payday, DebtEase reserves what's due for essentials, rent, and debt minimums first — then tells you exactly what's left to put toward debt. If your paycheck date has gone stale, it says so instead of quietly showing you a number it can't stand behind."
          points={[
            "Protects essentials and minimums automatically",
            "Never fabricates a number when the data is unreliable",
            "Works even with irregular or low income",
          ]}
          mockup={<SafeToPayMockup />}
        />
        <FeatureBlock
          index={1}
          eyebrow="The Strategy Engine"
          reversed
          title="A real plan — Avalanche, Snowball, or Breathing Room."
          body="Three payoff strategies, compared honestly on your actual numbers, with a plain-language recommendation and the reasoning behind it — not a black box. A debt that can never be paid off at its minimum gets flagged, never a fake payoff date."
          points={[
            "Transparent, disclosed thresholds — not an AI black box",
            "Shows interest saved and months faster, side by side",
            "Tells you exactly which debt to attack this month",
          ]}
          mockup={<StrategyMockup />}
        />
      </div>
    </section>
  );
}
