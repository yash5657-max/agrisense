import { useEffect, useRef, useState } from 'react';
import { Coffee, Leaf, Flame, Award } from 'lucide-react';

interface Props {
  className?: string;
}

export function StatsStrip({ className = '' }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setVisible(true);
      },
      { threshold: 0.3 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  const stats = [
    { icon: Coffee, value: '11', label: 'Partner farms' },
    { icon: Leaf, value: '2.4x', label: 'Commodity price paid' },
    { icon: Flame, value: '48h', label: 'Roast to ship' },
    { icon: Award, value: '6x', label: 'Good Food awards' },
  ];

  return (
    <div ref={ref} className={`grid grid-cols-2 gap-6 md:grid-cols-4 ${className}`}>
      {stats.map(({ icon: Icon, value, label }, i) => (
        <div
          key={label}
          className={`flex flex-col items-center gap-1 rounded-2xl border border-white/10 bg-white/5 px-4 py-8 text-center backdrop-blur transition-all duration-700 ${
            visible ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'
          }`}
          style={{ transitionDelay: `${i * 120}ms` }}
        >
          <Icon className="mb-2 h-6 w-6 text-amber-400" strokeWidth={1.5} />
          <span className="text-3xl font-semibold text-cream">{value}</span>
          <span className="text-sm text-cream/60">{label}</span>
        </div>
      ))}
    </div>
  );
}
