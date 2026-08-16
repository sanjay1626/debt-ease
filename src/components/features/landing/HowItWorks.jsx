import { Wallet, Gauge, TrendingUp } from "lucide-react";
import { useInView } from "../../../hooks/useInView";

const STEPS = [
  {
    n: "01",
    icon: Wallet,
    title: "Add your debts & income",
    body: "Credit cards, loans, paychecks, rent — the real numbers, entered once. Takes about two minutes.",
  },
  {
    n: "02",
    icon: Gauge,
    title: "See your Safe-to-Pay number",
    body: "DebtEase works out what's left after essentials, minimums, and your safety floor — before you touch a cent of it.",
  },
  {
    n: "03",
    icon: TrendingUp,
    title: "Follow a real payoff plan",
    body: "Avalanche, Snowball, or Breathing Room — compared honestly, with a recommendation and the reasoning behind it.",
  },
];

function Step({ step, index, inView }) {
  const Icon = step.icon;
  const reversed = index % 2 === 1;
  return (
    <div
      className={`flex flex-col md:flex-row ${reversed ? "md:flex-row-reverse" : ""} items-center gap-6 md:gap-10 transition-all duration-700 ${
        inView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
      }`}
      style={{ transitionDelay: `${index * 120}ms` }}
    >
      <div className="shrink-0 relative z-10">
        <div className="w-16 h-16 rounded-2xl bg-white border border-brand-navy/10 shadow-md flex items-center justify-center">
          <Icon className="w-6 h-6 text-brand-blue" />
        </div>
        <div className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-brand-navy text-white text-[10px] font-black flex items-center justify-center">
          {step.n}
        </div>
      </div>
      <div className={`text-center md:text-left ${reversed ? "md:text-right" : ""} max-w-sm`}>
        <h3 className="text-lg font-black text-brand-navy mb-1.5 font-display">{step.title}</h3>
        <p className="text-sm text-brand-gray leading-relaxed">{step.body}</p>
      </div>
    </div>
  );
}

export function HowItWorks() {
  const [ref, inView] = useInView();

  return (
    <section id="how-it-works" className="mx-auto max-w-4xl px-4 py-20">
      <div className="text-center mb-14">
        <span className="inline-block text-[11px] font-bold uppercase tracking-widest text-brand-blue mb-2">How it works</span>
        <h2 className="font-display text-3xl font-extrabold text-brand-navy">Three steps. No spreadsheet required.</h2>
      </div>

      <div ref={ref} className="relative space-y-14">
        <div className="hidden md:block absolute left-1/2 top-8 bottom-8 w-px border-l-2 border-dashed border-brand-navy/15 -translate-x-1/2" aria-hidden="true" />
        {STEPS.map((step, i) => (
          <Step key={step.n} step={step} index={i} inView={inView} />
        ))}
      </div>
    </section>
  );
}
