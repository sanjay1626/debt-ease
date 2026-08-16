import { ShieldCheck, Rocket, Leaf, ChartNoAxesColumnIncreasing,TrendingUp } from "lucide-react";

const FEELS = [
  { icon: ShieldCheck, title: "Trusted", body: "Secure, reliable and data private", color: "#2F80ED" },
  { icon: ChartNoAxesColumnIncreasing, title: "Data Driven Insights", body: "Intelligent insights that make sense", color: "#14B8A6" },
  { icon: TrendingUp, title: "Progress", body: "Every decision moves you forward", color: "#14B8A6" },
  { icon: Leaf, title: "Breathe Easy", body: "Financial calm, Real Freedom", color: "#14B8A6" },
];

export function BrandFeelBand() {
  return (
    <section className="border-y border-brand-navy/8 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-10">
        <span className="block text-[10px] font-bold uppercase tracking-widest text-brand-gray mb-6">Brand Feel</span>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-6 gap-y-6 md:gap-x-0 md:flex md:divide-x md:divide-brand-navy/8">
          {FEELS.map((f) => {
            const Icon = f.icon;
            return (
              <div key={f.title} className="flex flex-col items-start gap-2 md:flex-1 md:px-6 md:first:pl-0 md:last:pr-0">
                <Icon className="w-5 h-5" style={{ color: f.color }} strokeWidth={1.75} />
                <div className="text-xs font-black uppercase tracking-widest text-brand-navy">{f.title}</div>
                <p className="text-xs text-brand-gray leading-snug">{f.body}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
